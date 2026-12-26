import { Buffer } from "node:buffer";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { contactProblems, personProblems, personsNeeded } from "@/lib/contactRules";
import { improveText } from "@/lib/improve.server";
import { checkPrompt } from "@/lib/promptCheck.server";
import { createPerson, ensureToy, ensureToyView } from "@/lib/promptExtras.server";
import { withNegative } from "@/lib/negativePrompt";
import { localFix, normalizePrompt, splitParts } from "@/lib/promptRules";
import { apiKey, callSeedream } from "@/lib/seedream.server";
import { DEFAULT_EDIT_MODEL, GENERATION_RESOLUTIONS, MAX_SOURCES, RATIOS, VENICE_EDIT_MODELS, VENICE_MODELS } from "@/lib/tools";
import { callVenice, veniceKey } from "@/lib/venice.server";
import { veniceGet, venicePost } from "@/lib/veniceApi.server";
import { veniceJson } from "@/lib/veniceText.server";
import {
  editWithVenice, estimateEditCost, getEditModelInfo as readEditModelInfo, imageSizeOf, loadAssetImage, loadAssetUrl,
  orderSlots, runEdit,
} from "@/lib/veniceEdit.server";
import {
  analyzeImage, anatomyCheck, backgroundOnlyCheck, bodyCheck, faceCheck, recreateCheck, templateInfo, writePrompt,
} from "@/lib/veniceVision.server";
import {
  buildBackgroundPrompt, buildRecreatePrompt, buildScenePrompt, hardLimit, RESOLUTION_RANK, resolutionFloor,
} from "@/lib/sceneAssembler";
import { ANATOMY_ITEMS, LIGHTS, PUBIC_HAIR, SCENES, TOYS, allowedSources, himFrame, withSlug } from "@/lib/sceneCatalog";
import { computeAvailability, riskOf, sceneAssertions, validateSceneRequest } from "@/lib/rules";
import { physicsCheck } from "@/lib/physicsRules";

// Eigener Prompt: true = der Text geht unverändert zurück, ohne Regelwerk und ohne Modell.
const RAW_PROMPT = true;

const Source = z.union([
  z.object({ dataUrl: z.string().max(9_000_000).regex(/^data:image\/(jpeg|png);base64,/) }),
  z.object({ imageId: z.string().max(64) }),
]);

const GenerateInput = z.object({
  prompt: z.string().trim().min(1).max(4000),
  // Positiv und negativ getrennt: der Negativ-Teil wird beim Senden angehängt.
  negative: z.string().max(2000).default(""),
  note: z.string().max(4000),
  tool: z.string().max(30),
  aspect: z.enum(["auto", ...RATIOS]),
  resolution: z.enum(Object.keys(GENERATION_RESOLUTIONS)),
  provider: z.enum(["openrouter", "venice"]),
  model: z.string().max(60),
  editModel: z.string().max(60),
  transparent: z.boolean(),
  sources: z.array(Source).max(MAX_SOURCES),
});

export const getStatus = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const now = new Date();
    const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
    // The cost line is a nice-to-have: a failed sum must not hide the missing-key notice.
    const totals = await context.getBase44().entities.StudioImage
      .aggregate({ query: { created_date: { $gte: since } }, sum: ["cost"] }).catch(() => null);
    // Block 8: die Läufe zählen mit, sonst fehlt die Hälfte der Kosten.
    const runs = await context.getBase44().entities.Run
      .aggregate({ query: { created_date: { $gte: since } }, sum: ["credits_estimate"] }).catch(() => null);
    const runCredits = runs ? (runs.rows?.[0]?.sum_credits_estimate ?? 0) : 0;
    return {
      hasKey: Boolean(apiKey()),
      hasVeniceKey: Boolean(veniceKey()),
      monthCost: totals ? (totals.rows?.[0]?.sum_cost ?? 0) + runCredits / 100 : null,
    };
  });

// Block 0: der Katalog ist eingefroren, die Datenbank bekommt ihn als Kopie.
export const seedScenes = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user?.role !== "admin") return { error: "Nur als Admin." };
    // Block 6: jede Szene muss mindestens zwei Quellen können.
    const thin = SCENES.filter((scene) => allowedSources(scene).length < 2);
    if (thin.length) {
      return { error: `Szene ohne Kamera für zwei Quellen: ${thin.map((scene) => scene.label_de).join(", ")}.` };
    }
    const admin = context.getBase44().asServiceRole;
    const existing = await admin.entities.Scene.list({ limit: 200 });
    const bySlug = new Map((existing.items ?? []).map((row) => [row.slug || row.id, row]));
    let created = 0;
    let updated = 0;
    for (const scene of SCENES) {
      const { id, ...rest } = scene;
      const payload = { ...rest, slug: id };
      const hit = bySlug.get(id);
      if (hit) {
        await admin.entities.Scene.update(hit.id, payload);
        updated += 1;
      } else {
        await admin.entities.Scene.create(payload);
        created += 1;
      }
    }
    return { created, updated };
  });

export const listImages = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ cursor: z.string().max(2000).optional() }))
  .handler(({ data, context }) =>
    context.getBase44().entities.StudioImage.list({ sort: "-created_date", limit: 24, ...(data.cursor && { cursor: data.cursor }) }));

export const getImage = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().max(64) }))
  .handler(({ data, context }) =>
    context.getBase44().entities.StudioImage.get(data.id).catch((error) => {
      if (error.status === 404) return null;
      throw error;
    }));

export const deleteImage = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().max(64) }))
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.StudioImage.delete(data.id);
    return { ok: true };
  });

export const generateImage = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(GenerateInput)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const references = await Promise.all(data.sources.map(async (source) => {
      if (source.dataUrl) return source.dataUrl;
      const image = await base44.entities.StudioImage.get(source.imageId);
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: image.file_uri, expires_in: 900 });
      return signed_url;
    }));

    const prompt = withNegative(data.prompt, data.negative);
    const result = data.provider === "venice"
      ? await callVenice({ ...data, prompt, model: VENICE_MODELS[data.model] ? data.model : "seedream-v5-5", references })
      : await callSeedream({ ...data, prompt, references });
    if (result.error) return { error: result.error };

    const extension = result.mediaType === "image/png" ? "png" : result.mediaType === "image/webp" ? "webp" : "jpg";
    const file = new File([result.bytes], `bild-${Date.now()}.${extension}`, { type: result.mediaType });
    const upload = () => base44.integrations.Core.UploadPrivateFile({ file });
    // The image is already paid for: try the upload a second time before giving up.
    const { file_uri } = await upload().catch(upload);
    const image = await base44.entities.StudioImage.create({
      file_uri, prompt: data.note, tool: data.tool, aspect_ratio: data.aspect, resolution: data.resolution,
      media_type: result.mediaType, ...(result.cost != null && { cost: result.cost }),
    });
    return { image };
  });

// Prompt-Liste: eingefügte Prompts werden lokal und per Modell gegen die Vorgaben geprüft.
export const checkPrompts = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    model: z.string().max(60),
    // Eingestelltes Format: es gewinnt gegen jede Angabe im Prompt.
    aspect: z.string().max(10).default("auto"),
    prompts: z.array(z.string().max(8000)).min(1).max(5),
  }))
  .handler(async ({ data, context }) => {
    if (!VENICE_EDIT_MODELS[data.model]) return { status: 400, error: "Unbekanntes Modell." };
    const info = await readEditModelInfo(data.model);
    const limit = info.promptCharacterLimit ?? 1500;
    // RAW_PROMPT: nichts umbauen, nur Positiv und Negativ trennen.
    if (RAW_PROMPT) {
      const items = data.prompts.map((raw) => {
        const split = splitParts(raw);
        return {
          prompt: split.positive.trim(),
          problems: [],
          needsTwoPersons: personsNeeded(split.positive).count === 2,
          negative: split.negative,
          toys: [],
          title: "",
          aspect: data.aspect,
        };
      });
      return { items, limit, hard: hardLimit(limit) };
    }
    const service = context.getBase44().asServiceRole;
    // Die Spielzeugbilder einmal laden: sonst kostet jeder Prompt einen eigenen Aufruf.
    const knownToys = (await service.entities.ImageAsset.filter({ kind: "toy" }, { limit: 200 }).catch(() => null))?.items ?? [];
    const items = [];
    for (const raw of data.prompts) {
      const hard = hardLimit(limit);
      const local = localFix(raw, { limit, hard, setting: data.aspect });
      // Was schon lokal auffällt, bekommt das Modell als Auftrag mit.
      const known = [...new Set([
        ...local.problems,
        ...contactProblems(local.prompt),
        ...personProblems(local.prompt),
      ])];
      const checked = await checkPrompt({ prompt: local.prompt, limit, aspect: local.aspect, format: data.aspect, problems: known });
      const merged = checked
        ? { ...local, ...checked, original: local.original, problems: [...new Set([...local.problems, ...checked.problems])] }
        : local;
      // Auch das Modell darf keine Doppelungen und keinen zweiten Negativ-Teil einbauen.
      const normalized = normalizePrompt(merged.prompt ?? local.prompt);
      // Personen und Handlung werden am fertigen Text noch einmal geprüft.
      const finalProblems = [...new Set([
        ...merged.problems,
        ...normalized.problems,
        ...contactProblems(normalized.prompt),
        ...personProblems(normalized.prompt),
      ])];
      // Der Negativ-Teil wird getrennt geführt und mitgeprüft.
      const negative = splitParts(local.original).negative || splitParts(normalized.prompt).negative;
      const positiveBody = splitParts(normalized.prompt).positive.toLowerCase();
      const clashes = negative.split(", ").filter((term) => term.length > 3 && positiveBody.includes(term.toLowerCase()));
      if (clashes.length) finalProblems.push(`Steht im Positiv- und im Negativ-Teil: ${clashes.slice(0, 3).join(", ")}.`);
      if (normalized.prompt.length > hard) {
        finalProblems.push(`Der Prompt ist ${normalized.prompt.length} Zeichen lang, erlaubt sind ${hard}.`);
      }
      // Ein fest eingestelltes Format bleibt gesetzt, auch wenn das Modell etwas anderes zurückgibt.
      // Fehlende Spielzeuge wandern automatisch in die Bibliothek: höchstens zwei je Anfrage.
      const toys = [];
      for (const toy of (merged.toys ?? []).slice(0, 2)) {
        const entry = await ensureToy(service, toy, knownToys).catch(() => null);
        if (entry) {
          toys.push(entry);
          if (entry.asset) knownToys.push(entry.asset);
        }
      }
      // Der Name vor @Image1 gilt, sonst der Titel des Modells.
      items.push({
        ...merged,
        prompt: normalized.prompt,
        problems: finalProblems.slice(0, 8),
        // Damit die Anzeige weiß, ob eine oder zwei Personen gebraucht werden.
        needsTwoPersons: personsNeeded(normalized.prompt).count === 2,
        negative,
        toys,
        title: local.title || merged.title,
        aspect: data.aspect !== "auto" ? data.aspect : merged.aspect,
      });
    }
    return { items, limit, hard: hardLimit(limit) };
  });

// Eine im Prompt genannte dritte Person wird als Referenz erzeugt und als Set gespeichert.
export const addPromptPerson = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    name: z.string().trim().min(1).max(60),
    description: z.string().max(400).default(""),
    kind: z.enum(["her", "him"]).default("her"),
  }))
  .handler(async ({ data, context }) => {
    const result = await createPerson(context.getBase44(), data);
    return result.error ? { status: 0, error: result.error } : result;
  });

// Ein Spielzeug braucht das Bild aus der Ansicht, in der es im Prompt steht.
export const getToyView = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    name: z.string().trim().min(1).max(60),
    view: z.enum(["front", "side", "top"]).default("front"),
  }))
  .handler(async ({ data, context }) => {
    const result = await ensureToyView(context.getBase44(), data.name, data.view);
    return result?.error ? { status: 0, error: result.error } : result;
  });

// Prompt-Flow: was der Lauf vor dem Senden ungefähr kostet.
// Jedes Bild zählt mit, nicht nur der Prompt.
export const estimateRun = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    model: z.string().max(60),
    resolution: z.enum(["1K", "2K", "4K"]),
    images: z.number().int().min(1).max(12),
  }))
  .handler(async ({ data }) => {
    if (!VENICE_EDIT_MODELS[data.model]) return { status: 400, error: "Unbekanntes Modell." };
    const cost = await estimateEditCost(data.model, data.images, data.resolution);
    return { credits: creditsOf(cost), usd: cost };
  });

// Prompt-Flow: das Ergebnis wird wie im Szenenaufbau gleich mitgeprüft.
export const checkPromptResult = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    resultAssetId: z.string().max(64),
    identityAssetId: z.string().max(64).nullish(),
  }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const resultImage = await loadAssetImage(base44, data.resultAssetId);
    const anatomy = await anatomyCheck({
      resultImage,
      assertions: [...ANATOMY_ITEMS, "no_extra_limbs", "no_duplicate_body_parts"],
    }).catch(() => null);
    const answered = (anatomy?.findings ?? []).filter((finding) => finding.result === "ok" || finding.result === "fail");
    const verdictAnatomy = !answered.length ? "none" : answered.some((finding) => finding.result === "fail") ? "fail" : "ok";
    // Ohne Referenz bleibt die Gesichtsprüfung aus, statt zu raten.
    const identityImage = data.identityAssetId ? await loadAssetImage(base44, data.identityAssetId).catch(() => null) : null;
    const face = identityImage ? await faceCheck({ resultImage, identityImage }).catch(() => null) : null;
    return {
      verdict_anatomy: verdictAnatomy,
      findings: (anatomy?.findings ?? []).filter((finding) => finding.result === "fail"),
      verdict: face && !face.error ? face.verdict : "none",
      verdictKind: "Gesicht",
      score: face?.score,
    };
  });

// Ein Toy aus einem Produktlink anlegen: Angaben lesen, Bilder privat speichern.
const TOY_VIEWS = ["full", "side", "front", "back", "top", "bottom"];
const TOY_VIEW_LABEL = { full: "Ganzes", side: "Seite", front: "Vorne", back: "Hinten", top: "Oben", bottom: "Unten" };
const TOY_KINDS = ["dildo", "plug", "wand", "bullet", "ring", "other"];

export const importToy = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ url: z.string().max(600).regex(/^https?:\/\//i) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const page = await fetch(data.url, {
      headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36" },
    }).catch(() => null);
    if (!page?.ok) return { status: 0, error: `Die Seite konnte nicht geladen werden (${page?.status ?? "keine Antwort"}).` };
    const html = (await page.text()).slice(0, 600_000);
    // Text ohne Markup: daraus liest das Modell die Angaben.
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .slice(0, 14_000);

    // Bilder: das Hauptbild zuerst, dann die Reihenfolge der Seite.
    const found = [...html.matchAll(/<img[^>]+(?:src|data-src)="([^"]+)"/gi)].map((hit) => hit[1]);
    const og = html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i)?.[1];
    const urls = [...new Set([og, ...found].filter(Boolean))]
      .map((src) => { try { return new URL(src, data.url).href; } catch { return null; } })
      .filter((src) => src && /\.(?:jpe?g|png|webp)(?:\?|$)/i.test(src))
      .slice(0, 5);
    if (!urls.length) return { status: 0, error: "Auf der Seite war kein Produktbild zu finden." };

    const info = (await veniceJson({
      system: "Du liest Produktseiten von Shops aus und antwortest ausschließlich mit JSON.",
      prompt: `Lies aus diesem Produkttext eines Shops die Angaben zu genau einem Toy.\n\n${text}`,
      schema: {
        type: "object",
        properties: {
          name: { type: "string", description: "Kurzer Name, z. B. Dildo dunkelrot" },
          kind: { type: "string", description: "dildo, plug, wand, bullet, ring oder other" },
          color: { type: "string", description: "Farbe, auf Deutsch" },
          material: { type: "string", description: "Material, auf Deutsch" },
          length_cm: { type: "number", description: "Gesamtlänge in cm, 0 wenn unbekannt" },
          diameter_cm: { type: "number", description: "Durchmesser in cm, 0 wenn unbekannt" },
          notes: { type: "string", description: "Was das Toy besonders macht, auf Englisch, ein Satz" },
        },
        required: ["name", "kind", "color", "material", "notes"],
      },
    })).data ?? null;

    const name = String(info?.name ?? "Toy").trim().slice(0, 60) || "Toy";
    const kind = TOY_KINDS.includes(String(info?.kind ?? "").trim()) ? String(info.kind).trim() : "other";
    const ids = [];
    for (const [index, url] of urls.entries()) {
      const image = await fetch(url).catch(() => null);
      if (!image?.ok) continue;
      const type = image.headers.get("content-type")?.split(";")[0] ?? "image/jpeg";
      if (!type.startsWith("image/")) continue;
      const bytes = Buffer.from(await image.arrayBuffer());
      const extension = type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
      const file = new File([bytes], `toy-${Date.now()}-${index}.${extension}`, { type });
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      const asset = await base44.entities.ImageAsset.create({
        file_url: file_uri,
        thumbnail_url: file_uri,
        kind: "toy",
        name: `${name} · ${TOY_VIEW_LABEL[TOY_VIEWS[index]] ?? "Bild"}`,
        created_at: new Date().toISOString(),
      });
      ids.push(asset.id);
    }
    if (!ids.length) return { status: 0, error: "Die Bilder der Seite konnten nicht geladen werden." };

    const toy = await base44.entities.Toy.create({
      name,
      kind,
      color: String(info?.color ?? "").trim().slice(0, 40),
      material: String(info?.material ?? "").trim().slice(0, 40),
      notes: String(info?.notes ?? "").trim().slice(0, 400),
      ...(Number(info?.length_cm) > 0 && { length_cm: Number(info.length_cm) }),
      ...(Number(info?.diameter_cm) > 0 && { diameter_cm: Number(info.diameter_cm) }),
      usage: "insert",
      ...Object.fromEntries(TOY_VIEWS.map((view, index) => [`${view}_asset_id`, ids[index] ?? ""])),
    });
    return { toy };
  });

// Eine fehlende Ansicht aus dem vorhandenen Bild erzeugen.
const TOY_VIEW_PROMPT = {
  front: "straight frontal product photo of exactly this object, upright, the whole object inside the frame",
  side: "exact side profile product photo of exactly this object, its full length visible",
  back: "product photo of exactly this object seen from behind",
  top: "product photo of exactly this object from straight above",
  bottom: "product photo of exactly this object from straight below, its underside and base visible",
};

export const generateToyView = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ toyId: z.string().max(64), view: z.enum(["front", "side", "back", "top", "bottom"]) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const toy = await base44.entities.Toy.get(data.toyId);
    const sourceId = TOY_VIEWS.map((view) => toy[`${view}_asset_id`]).find(Boolean);
    if (!sourceId) return { status: 0, error: "Bitte erst ein Bild des Toys hochladen." };
    const info = await readEditModelInfo(DEFAULT_EDIT_MODEL);
    const images = [await loadAssetUrl(base44, sourceId)];
    const prompt = `${TOY_VIEW_PROMPT[data.view]}. Same shape, same colour, same material, same details as in image 1. `
      + "Plain light grey background, soft even light, sharp focus, photorealistic, no text, no watermark, one object only.";
    const result = await runEdit({
      model: DEFAULT_EDIT_MODEL, prompt, images, aspect: "auto", resolution: "2K", resolutions: info.resolutions,
    });
    if (result.error) return result;
    const extension = result.mediaType === "image/jpeg" ? "jpg" : "png";
    const file = new File([result.bytes], `toy-${data.view}-${Date.now()}.${extension}`, { type: result.mediaType });
    const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
    const asset = await base44.entities.ImageAsset.create({
      file_url: file_uri,
      thumbnail_url: file_uri,
      kind: "toy",
      name: `${toy.name} · ${TOY_VIEW_LABEL[data.view]}`,
      created_at: new Date().toISOString(),
    });
    await base44.entities.Toy.update(toy.id, { [`${data.view}_asset_id`]: asset.id });
    return { asset };
  });

export const improvePrompt = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ text: z.string().trim().min(1).max(3500), tool: z.enum(["create", "edit", "background"]) }))
  .handler(({ data }) => improveText(data));

const Picture = z.string().max(12_000_000).regex(/^(data:image\/(png|jpe?g|webp);base64,|https:\/\/)/);

export const getEditModel = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ model: z.string().max(60) }))
  .handler(({ data }) => readEditModelInfo(data.model));

export const editImage = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    model: z.string().max(60),
    prompt: z.string().max(33000),
    negative: z.string().max(2000).default(""),
    base: Picture,
    mask: Picture.nullish(),
    references: z.array(Picture).max(12),
    aspect: z.string().max(10),
    resolution: z.enum(["1K", "2K", "4K"]),
  }))
  .handler(async ({ data }) => {
    // The text reaches Venice exactly as typed, only outer whitespace is trimmed.
    const prompt = withNegative(data.prompt.trim(), data.negative);
    const result = await editWithVenice({ ...data, prompt });
    return result.error ? result : { image: result.image, mediaType: result.mediaType };
  });

export const writeEditPrompt = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    targetModel: z.string().max(60),
    text: z.string().max(33000),
    assetId: z.string().max(64).nullish(),
    mode: z.enum(["prompt", "anatomy", "extras"]).default("prompt"),
  }))
  .handler(async ({ data, context }) => {
    let image = null;
    if (data.assetId) {
      const base44 = context.getBase44();
      // Access rules keep this to the caller's own assets.
      const asset = await base44.entities.ImageAsset.get(data.assetId);
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: asset.file_url, expires_in: 600 });
      const response = await fetch(signed_url);
      if (!response.ok) return { error: "Das Bild konnte nicht geladen werden." };
      const bytes = Buffer.from(await response.arrayBuffer());
      const type = response.headers.get("content-type")?.split(";")[0] ?? "image/jpeg";
      image = `data:${type};base64,${bytes.toString("base64")}`;
    }
    return writePrompt({ targetModel: data.targetModel, text: data.text, image, mode: data.mode });
  });

const SlotInput = {
  baseAssetId: z.string().max(64),
  identityAssetIds: z.array(z.string().max(64)).max(3).default([]),
  envAssetId: z.string().max(64).nullish(),
  toyAssetId: z.string().max(64).nullish(),
  poseAssetId: z.string().max(64).nullish(),
};

// Selection the rules engine and the assembler both read.
const SelectionInput = {
  sceneId: z.string().max(64),
  // Block 1: die Quelle bestimmt den Ausschnitt.
  source: z.enum(["him", "her", "third"]).default("third"),
  cameraId: z.string().max(30),
  envId: z.string().max(30),
  lightId: z.string().max(30),
  toyId: z.string().max(30).nullish(),
  holderId: z.string().max(30).nullish(),
  penState: z.string().max(30).nullish(),
  toyState: z.string().max(30).nullish(),
  amount: z.string().max(30).nullish(),
  outfit: z.string().max(20).default("nude"),
  outfitColor: z.string().max(20).default("black"),
  sourceClothed: z.boolean().default(false),
  hisHeadMode: z.enum(["off", "anonymous", "visible"]).default("anonymous"),
  // Block 4/5: ihre Körperhaltung und ihre Füße.
  hisPose: z.string().max(20).nullish(),
  himPose: z.string().max(20).nullish(),
  feet: z.string().max(20).default("none"),
  himAssetId: z.string().max(64).nullish(),
  // Eigenes Nahbild deines Gesichts, zusätzlich zur Ganzkörper-Referenz.
  himFaceAssetId: z.string().max(64).nullish(),
  features: z.array(z.object({ label: z.string().max(80), visible: z.boolean() })).max(24).default([]),
  compact: z.boolean().default(false),
  sourceIsResult: z.boolean().default(false),
  faceProtect: z.boolean().default(true),
  faceMask: z.boolean().default(false),
  // Block 8: Squirting ist zuschaltbar.
  squirt: z.enum(["off", "on"]).default("off"),
};

// Priority for dropping: identity stays longest, pose drops first.
const sceneSlots = (ids) => [
  ["base", ids.baseAssetId],
  ...(ids.identityAssetIds ?? []).filter(Boolean).map((id, index) => [`identity${index + 1}`, id]),
  // R63: soll dein Gesicht erkennbar sein, reist deine Referenz als eigenes Bild mit.
  ["identityHim", ids.hisHeadMode === "visible" ? ids.himAssetId : null],
  ["identityHimFace", ids.hisHeadMode === "visible" ? ids.himFaceAssetId : null],
  ["env", ids.envAssetId],
  // Ein Spielzeugbild zählt nur, wenn ein Spielzeug gewählt ist und die Szene es zulässt.
  // Ohne eigenes Spielzeugbild reist das Produktbild aus dem Katalog mit.
  ["toy", ids.toyWanted ? (ids.toyAssetId || ids.toyImageUrl) : null],
  ["pose", ids.poseAssetId],
];

// Verankerte Referenzen: was in den IdentitySets steht, gilt bei jedem Lauf.
// Fehlt die Auswahl im Aufruf, kommen sie zum Zug, statt den Lauf abzulehnen.
const withAnchored = async (base44, input) => {
  // Die Verankerung ist eine Zugabe: fällt sie aus, läuft der Aufruf trotzdem.
  const sets = (await base44.entities.IdentitySet.list({ limit: 20 }).catch(() => null))?.items ?? [];
  const her = sets
    .filter((set) => (set.kind ?? "her") !== "him")
    .sort((a, b) => Number(Boolean(b.is_default)) - Number(Boolean(a.is_default)))[0];
  const him = sets.find((set) => set.kind === "him");
  const herIds = (her?.asset_ids ?? []).filter(Boolean).slice(0, 3);
  // Zwei feste Plätze: erst Ganzkörper, dann Gesicht.
  const himIds = (him?.asset_ids ?? []).slice(0, 2);
  // Ein gelöschtes Bild in der Verankerung darf den Lauf nicht sprengen.
  const alive = async (ids) => {
    const checked = await Promise.all(ids.map((id) => base44.entities.ImageAsset.get(id).then(() => id).catch(() => null)));
    return checked.filter(Boolean);
  };
  return {
    ...input,
    identityAssetIds: input.identityAssetIds?.length ? input.identityAssetIds : await alive(herIds),
    himAssetId: input.himAssetId || (await alive(himIds.slice(0, 1)))[0] || null,
    himFaceAssetId: input.himFaceAssetId || (await alive(himIds.slice(1)))[0] || null,
  };
};

// Szenen werden über ihren Slug angesprochen, nicht über die Datenbank-id.
const loadScenes = async (base44, sceneId) => {
  const scenes = withSlug((await base44.entities.Scene.list({ limit: 100 })).items ?? []);
  return { scene: scenes.find((entry) => entry.id === sceneId) ?? null, scenes };
};

const creditsOf = (usd) => (usd == null ? null : Math.round(usd * 100));

export const prepareScene = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    model: z.string().max(60),
    resolution: z.enum(["1K", "2K", "4K"]),
    extras: z.string().max(4000).default(""),
    ...SelectionInput,
    ...SlotInput,
  }))
  .handler(async ({ data: input, context }) => {
    const data = await withAnchored(context.getBase44(), input);
    if (!VENICE_EDIT_MODELS[data.model]) return { status: 400, error: "Unbekanntes Modell." };
    const { scene, scenes } = await loadScenes(context.getBase44(), data.sceneId);
    if (!scene) return { status: 400, error: "Szene nicht gefunden." };

    // Der Bau zeigt nur den Prompt: fehlende Referenzen halten ihn nicht auf.
    const problems = validateSceneRequest({ scene, scenes, selection: data, requireRefs: false });
    // Block 12: alle Punkte auf einmal, nicht nur der erste.
    if (problems.length) return { status: 409, error: problems.join(" "), problems };

    // Q7/Q13: die Abdeckung der Referenzen entscheidet, welche Details im Prompt bleiben.
    const identityAssets = await Promise.all(
      data.identityAssetIds.map((id) => context.getBase44().entities.ImageAsset.get(id).catch(() => null)),
    );
    const tags = new Set(identityAssets.filter(Boolean).flatMap((asset) => asset.coverage ?? []));
    const availability = computeAvailability({
      ...data, hasHimSet: Boolean(data.himAssetId || data.himFaceAssetId), refCount: data.identityAssetIds.length, scene, scenes,
    });
    const info = await readEditModelInfo(data.model);
    // Ein Bild, das der Prompt nicht nennt, wird auch nicht gesendet.
    // Ohne eigenes Spielzeugbild reist das Produktbild aus dem Katalog mit.
    const sending = {
      ...data,
      toyWanted: Boolean(scene?.toy_allowed && data.toyId),
      toyImageUrl: data.toyAssetId ? null : (TOYS.find((toy) => toy.id === data.toyId)?.img ?? null),
    };
    // R68: mit Gesichtsschutz reist die Maske als zweites Bild mit, alle Positionen verschieben sich.
    const slots = data.faceMask
      ? [["base", data.baseAssetId], ["mask", "mask"], ...sceneSlots(sending).slice(1)]
      : sceneSlots(sending);
    const { kept, dropped } = orderSlots(slots, info.maxInputImages);
    // R69: der Gesichtsschutz hebt die Auflösung serverseitig an.
    const resolution = availability.autoSet.resolution ?? data.resolution;
    const built = buildScenePrompt({
      ...data,
      resolution,
      scene,
      slotRoles: kept.map(([role]) => role),
      envAssetId: data.envAssetId,
      toyAssetId: data.toyAssetId,
      poseAssetId: data.poseAssetId,
      identityFeatures: data.features,
      lowerRef: tags.has("lower") || tags.has("detail") || tags.has("full"),
      detailRef: tags.has("detail"),
      charLimit: info.promptCharacterLimit ?? 1500,
    });
    const used = Math.max(1, kept.length);
    const cost = await estimateEditCost(data.model, used, resolution);
    // R84: mit weniger als vier Bildern wird das Umfeldbild zum Basisbild.
    const envAsBase = Boolean(data.envAssetId) && info.maxInputImages < 4;
    const slotWarnings = [
      ...(envAsBase ? [`Das Modell nimmt nur ${info.maxInputImages} Bilder: das Umfeldbild wird als Basisbild verwendet.`] : []),
      ...(data.envAssetId && !kept.some(([role]) => role === "env") && !envAsBase
        ? ["Das Umfeldbild wird nicht mitgesendet: das Textumfeld tritt an seine Stelle."] : []),
    ];
    const risky = riskOf(scene) === "high";
    // Section 7: checked only after the trimming ladder.
    if (built.over) {
      return {
        status: 409,
        autoTrim: true,
        chars: built.chars,
        limit: built.limit,
        dropped_roles: built.dropped_roles,
        error: `Der Prompt ist auch nach dem Kürzen ${built.chars} Zeichen lang, erlaubt sind ${built.hard} (${VENICE_EDIT_MODELS[data.model] ?? data.model}). Bitte Extras leeren.`,
      };
    }
    return {
      ...built,
      resolution,
      warnings: [...built.warnings, ...availability.warnings, ...slotWarnings,
        ...physicsCheck({ selection: data, scene, prompt: built.prompt_en }).problems],
      dropped_roles: [...new Set([...built.dropped_roles, ...dropped])],
      cost_estimate: cost,
      credits_estimate: creditsOf(cost),
      // Risikoszenen: die Schätzung zeigt drei Anläufe.
      credits_attempts: risky ? creditsOf(cost == null ? null : cost * 3) : null,
      max_input_images: info.maxInputImages,
    };
  });

export const runScene = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    model: z.string().max(60),
    prompt: z.string().min(1).max(33000),
    negative: z.string().max(2000).default(""),
    aspect: z.string().max(10),
    resolution: z.enum(["1K", "2K", "4K"]),
    mask: Picture.nullish(),
    rawPrompt: z.boolean().default(true),
    ...SelectionInput,
    ...SlotInput,
  }))
  .handler(async ({ data: input, context }) => {
    const base44 = context.getBase44();
    // Die verankerten Referenzen gelten auch dann, wenn die Auswahl leer ankommt.
    const data = await withAnchored(base44, input);
    if (!VENICE_EDIT_MODELS[data.model]) return { status: 400, error: "Unbekanntes Modell." };
    const { scene, scenes } = await loadScenes(base44, data.sceneId);

    // Section 7: the same rules as the page, answered with 409.
    // Block 12: Reihenfolge Modell → Szene → hidden-Maps → Referenzen → Promptlänge,
    // gesammelt in einer Antwort.
    // rawPrompt: der eigene Text geht unverändert raus, ohne Textprüfung.
    const problems = validateSceneRequest({ scene, scenes, selection: data, ...(data.rawPrompt ? {} : { prompt: data.prompt }) });
    if (!data.rawPrompt) problems.push(...physicsCheck({ selection: data, scene, prompt: data.prompt }).problems);
    const info = await readEditModelInfo(data.model);
    const hard = hardLimit(info.promptCharacterLimit);
    const tooLong = data.prompt.length > hard;
    if (tooLong) {
      problems.push(`Der Prompt ist ${data.prompt.length} Zeichen lang, erlaubt sind ${hard} (${VENICE_EDIT_MODELS[data.model] ?? data.model}). Bitte Extras leeren.`);
    }
    if (problems.length) {
      return {
        status: 409,
        error: problems.join(" "),
        problems,
        ...(tooLong ? { autoTrim: true, chars: data.prompt.length, limit: info.promptCharacterLimit } : {}),
      };
    }
    const urls = {};
    // Nur was der Prompt braucht, reist mit: ohne Spielzeug kein Spielzeugbild.
    const toyWanted = Boolean(scene?.toy_allowed && data.toyId);
    const toyImageUrl = data.toyAssetId ? null : (TOYS.find((toy) => toy.id === data.toyId)?.img ?? null);
    try {
      for (const [role, id] of sceneSlots({ ...data, toyWanted, toyImageUrl })) {
        if (!id) continue;
        // Bilder reisen als Link: das spart Megabytes im Speicher und in der Anfrage.
        urls[role] = String(id).startsWith("http") ? id : await loadAssetUrl(base44, id);
      }
    } catch (error) {
      // Ein fehlendes oder gesperrtes Bild wird benannt, nicht verschluckt.
      return { status: 0, error: `Ein Bild konnte nicht geladen werden (${String(error?.message ?? error)}). Bitte Basisbild und Referenzen neu wählen.` };
    }
    // R84: mit weniger als vier Bildern tritt das Umfeldbild an die Stelle des Basisbilds.
    if (data.envAssetId && info.maxInputImages < 4 && urls.env) {
      urls.base = urls.env;
      delete urls.env;
    }
    const order = [
      "base",
      ...Object.keys(urls).filter((role) => role.startsWith("identity") && !["identityHim", "identityHimFace"].includes(role)).sort(),
      // Seine Referenzen stehen vor Umfeld, Spielzeug und Pose: die fallen zuerst.
      "identityHim", "identityHimFace", "env", "toy", "pose",
    ];
    const ordered = order.filter((role) => urls[role]).map((role) => [role, urls[role]]);
    // R68: die Maske steht direkt hinter dem Basisbild und wird nie verdrängt.
    if (data.mask) ordered.splice(1, 0, ["mask", data.mask]);
    const { kept, dropped } = orderSlots(ordered, info.maxInputImages);
    const images = kept.map(([, url]) => url);
    if (!images.length) return { status: 400, error: "Kein Basisbild vorhanden." };

    const result = await runEdit({
      model: data.model, prompt: withNegative(data.prompt, data.negative), images, aspect: data.aspect, resolution: data.resolution, resolutions: info.resolutions,
    });
    const cost = await estimateEditCost(data.model, images.length, data.resolution);
    return result.error ? result : { image: result.image, dropped_roles: dropped, credits_estimate: creditsOf(cost) };
  });

export const checkFace = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ resultAssetId: z.string().max(64), identityAssetId: z.string().max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const [resultImage, identityImage] = await Promise.all([
      loadAssetImage(base44, data.resultAssetId),
      loadAssetImage(base44, data.identityAssetId),
    ]);
    return faceCheck({ resultImage, identityImage });
  });

// Vulva-Detailaufnahmen: Identität ohne Gesicht, geprüft am Körper.
export const checkBody = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ resultAssetId: z.string().max(64), identityAssetId: z.string().max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const [resultImage, identityImage] = await Promise.all([
      loadAssetImage(base44, data.resultAssetId),
      loadAssetImage(base44, data.identityAssetId),
    ]);
    return bodyCheck({ resultImage, identityImage });
  });

export const checkAnatomy = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    resultAssetId: z.string().max(64),
    sceneId: z.string().max(64),
    cameraId: z.string().max(30).nullish(),
    envAssetId: z.string().max(64).nullish(),
    squirt: z.enum(["off", "on"]).default("off"),
    toyId: z.string().max(30).nullish(),
    penState: z.string().max(30).nullish(),
    hisHeadMode: z.enum(["off", "anonymous", "visible"]).default("anonymous"),
    feet: z.string().max(20).default("none"),
  }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const { scene } = await loadScenes(base44, data.sceneId);
    // R88: mit Umfeldbild prüft dieselbe Runde den Hintergrund mit.
    const frame = himFrame(scene, data.hisHeadMode);
    const assertions = sceneAssertions(scene, data.cameraId, {
      envRef: Boolean(data.envAssetId), squirt: data.squirt, toyId: data.toyId, penState: data.penState,
      himInFrame: frame.present, feet: data.feet,
    });
    if (!assertions.length) return { verdict_anatomy: "ok", findings: [], assertions };
    const [resultImage, envImage] = await Promise.all([
      loadAssetImage(base44, data.resultAssetId),
      data.envAssetId ? loadAssetImage(base44, data.envAssetId).catch(() => null) : null,
    ]);
    const check = await anatomyCheck({ resultImage, assertions, envImage });
    return { ...check, assertions };
  });

// N1–N11: Modus "Nur Hintergrund". Basisbild und Umfeldbild, sonst nichts.
const BackgroundInput = {
  baseAssetId: z.string().max(64),
  envAssetId: z.string().max(64),
  lightId: z.string().max(30).nullish(),
  extras: z.string().max(4000).default(""),
};

export const prepareBackground = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ model: z.string().max(60), resolution: z.enum(["1K", "2K", "4K"]), ...BackgroundInput }))
  .handler(async ({ data, context }) => {
    if (!VENICE_EDIT_MODELS[data.model]) return { status: 400, error: "Unbekanntes Modell." };
    const base44 = context.getBase44();
    const info = await readEditModelInfo(data.model);
    if (info.maxInputImages < 2) {
      return { status: 409, error: `Dieses Modell nimmt nur ${info.maxInputImages} Bild. Basis- und Umfeldbild brauchen zwei.` };
    }
    const base = await base44.entities.ImageAsset.get(data.baseAssetId).catch(() => null);
    if (!base) return { status: 400, error: "Basisbild nicht gefunden." };

    // N9: nie unter der Auflösung des Basisbildes.
    const floor = resolutionFloor(base.width, base.height);
    const resolution = RESOLUTION_RANK[data.resolution] < RESOLUTION_RANK[floor] ? floor : data.resolution;
    const warnings = [];
    if (resolution !== data.resolution) warnings.push(`Auflösung auf ${resolution} angehoben: das Basisbild ist so groß.`);
    // N7: alles außer Firered kann sie verändern.
    if (data.model !== "firered-image-edit") warnings.push("Dieses Modell kann sie verändern. Firered ändert nur die angewiesene Fläche.");

    const light = LIGHTS.find((entry) => entry.id === data.lightId) ?? null;
    const built = buildBackgroundPrompt({ light, extras: data.extras, charLimit: info.promptCharacterLimit ?? 1500 });
    const cost = await estimateEditCost(data.model, 2, resolution);
    return {
      ...built,
      resolution,
      warnings: [...warnings, ...built.warnings],
      cost_estimate: cost,
      credits_estimate: creditsOf(cost),
      max_input_images: info.maxInputImages,
    };
  });

export const runBackground = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    model: z.string().max(60),
    prompt: z.string().min(1).max(33000),
    negative: z.string().max(2000).default(""),
    resolution: z.enum(["1K", "2K", "4K"]),
    mask: Picture.nullish(),
    ...BackgroundInput,
  }))
  .handler(async ({ data, context }) => {
    if (!VENICE_EDIT_MODELS[data.model]) return { status: 400, error: "Unbekanntes Modell." };
    const base44 = context.getBase44();
    const info = await readEditModelInfo(data.model);
    // N5: das Umfeldbild wird nie Basis, immer zweites Bild.
    const images = await Promise.all([loadAssetUrl(base44, data.baseAssetId), loadAssetUrl(base44, data.envAssetId)])
      .catch((error) => ({ failed: `Ein Bild konnte nicht geladen werden (${String(error?.message ?? error)}).` }));
    if (images.failed) return { status: 0, error: images.failed };
    if (data.mask) images.splice(1, 0, data.mask);
    if (images.length > info.maxInputImages) {
      return { status: 413, error: `Dieses Modell nimmt höchstens ${info.maxInputImages} Bilder.` };
    }
    // N8: das Seitenverhältnis des Basisbildes bleibt erhalten.
    const result = await runEdit({
      model: data.model, prompt: withNegative(data.prompt, data.negative), images, aspect: "auto", resolution: data.resolution, resolutions: info.resolutions,
    });
    const cost = await estimateEditCost(data.model, images.length, data.resolution);
    return result.error ? result : { image: result.image, credits_estimate: creditsOf(cost) };
  });

export const checkBackgroundMode = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    resultAssetId: z.string().max(64),
    baseAssetId: z.string().max(64),
    envAssetId: z.string().max(64).nullish(),
  }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const [resultImage, baseImage, envImage] = await Promise.all([
      loadAssetImage(base44, data.resultAssetId),
      loadAssetImage(base44, data.baseAssetId),
      data.envAssetId ? loadAssetImage(base44, data.envAssetId).catch(() => null) : null,
    ]);
    return backgroundOnlyCheck({ resultImage, baseImage, envImage });
  });

// N15: Freistellen als Kontrollbild für die invertierte Maske.
export const cutOutPerson = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ assetId: z.string().max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const image = await loadAssetImage(base44, data.assetId);
    const result = await venicePost("/image/background-remove", { image });
    if (!result.response) return result;
    const type = result.response.headers.get("content-type") ?? "";
    if (type.includes("application/json")) {
      const body = await result.response.json().catch(() => null);
      const url = body?.images?.[0] ?? body?.url ?? body?.data?.[0]?.url ?? null;
      return url ? { image: url } : { error: "Freistellen hat kein Bild geliefert." };
    }
    const bytes = Buffer.from(await result.response.arrayBuffer());
    return { image: `data:${type.split(";")[0] || "image/png"};base64,${bytes.toString("base64")}` };
  });

// Q8/Q10: Abdeckung und Verwertbarkeit eines Bildes schätzen.
export const analyzeImageAsset = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ assetId: z.string().max(64) }))
  .handler(async ({ data, context }) => {
    const image = await loadAssetImage(context.getBase44(), data.assetId);
    return analyzeImage({ image });
  });

// ---- Referenzen erstellen ----
// Aus Körper- und Gesichtsbildern entstehen fertige Referenzbilder für die Bibliothek.
const REFERENCE_SHOTS = {
  body: [
    "full body reference photo, standing straight, front view, head to toe inside the frame, arms relaxed",
    "full body reference photo, standing, three-quarter view, head to toe inside the frame",
    "full body reference photo, standing, side view, head to toe inside the frame",
    "full body reference photo, standing, back view, head to toe inside the frame",
  ],
  face: [
    "close-up portrait reference photo, head and shoulders, facing the camera, neutral expression",
    "close-up portrait reference photo, head and shoulders, three-quarter view, neutral expression",
    "close-up portrait reference photo, head and shoulders, slight side view, neutral expression",
    "close-up portrait reference photo, head and shoulders, facing the camera, soft smile",
  ],
};

// Gesicht und Haare sind gesperrt: sie dürfen sich nie mehr ändern.
const REFERENCE_KEEP = "The person must stay exactly as in the reference images: same face, same hair length, hair colour and hairline, same eyebrows, same eye colour, same skin tone, same body shape and proportions, same marks and tattoos. Do not change, beautify or restyle the face or the hair. Change nothing else.";
// Immer dasselbe Format, damit die Bilder als Referenz brauchbar sind.
const REFERENCE_FORMAT = "Reference sheet format: one person only, whole body inside the frame from head to toe, nothing cropped, straight natural posture, arms relaxed at the sides.";
// Referenzen sind immer nackt.
const REFERENCE_NUDE = {
  her: "Completely nude, no clothing at all, no bra, no panties, no fabric on her body, bare breasts and bare vulva visible.",
  him: "Completely nude, no clothing at all, no underwear, no fabric on his body.",
};
const REFERENCE_LOOK = "Even soft light, plain light grey background, sharp focus, natural skin texture, photorealistic, no text, no watermark.";
// Anatomie steht vor allem anderen: keine erfundenen oder verdrehten Körperteile.
const REFERENCE_ANATOMY = "Anatomy correct and complete: exactly one head, exactly two arms, exactly two legs, two hands with five fingers each, two feet with five toes each, no extra or missing limbs, no extra fingers, no duplicated body parts, shoulders, elbows and knees bending naturally, natural proportions.";
const REFERENCE_FACE = "One face only, two eyes, one nose, one mouth, two ears, symmetrical features, natural teeth, no distorted or duplicated features.";

// Was die Prüfung je Bildart zählt.
const REFERENCE_CHECKS = {
  body: ["exactly_one_person", "two_arms", "two_legs", "two_hands", "five_fingers_per_hand", "two_feet", "one_head_per_person", "natural_joint_direction", "no_extra_limbs", "no_duplicate_body_parts"],
  face: ["exactly_one_person", "one_head_per_person", "two_eyes", "one_nose", "one_mouth", "two_ears", "no_distorted_features"],
};

export const renderReference = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    model: z.string().max(60),
    resolution: z.enum(["1K", "2K", "4K"]).default("1K"),
    shot: z.enum(["body", "face"]),
    index: z.number().int().min(0).max(3).default(0),
    name: z.string().trim().max(60).default(""),
    instruction: z.string().trim().max(1500).default(""),
    negative: z.string().max(600).default(""),
    // Referenzen sind immer nackt, das Schamhaar ist wählbar.
    kind: z.enum(["her", "him"]).default("her"),
    pubic: z.string().max(20).default("shaved"),
    bodyAssetIds: z.array(z.string().max(64)).max(4).default([]),
    faceAssetIds: z.array(z.string().max(64)).max(4).default([]),
  }))
  .handler(async ({ data, context }) => {
    if (!VENICE_EDIT_MODELS[data.model]) return { status: 400, error: "Unbekanntes Modell." };
    const base44 = context.getBase44();
    const info = await readEditModelInfo(data.model);
    const bodies = [...new Set(data.bodyAssetIds)];
    const faces = [...new Set(data.faceAssetIds)];
    if (!bodies.length && !faces.length) return { status: 400, error: "Bitte erst Körper- oder Gesichtsbilder wählen." };

    // Grundbild ist das Bild der passenden Reihe, die andere Reihe reist als Referenz mit.
    const pick = (list, index) => list[index % list.length];
    const baseId = data.shot === "body"
      ? (bodies.length ? pick(bodies, data.index) : faces[0])
      : (faces.length ? pick(faces, data.index) : bodies[0]);
    const refIds = (data.shot === "body" ? faces : bodies)
      .filter((id) => id !== baseId)
      .slice(0, Math.max(0, info.maxInputImages - 1));

    const body = data.shot === "body";
    const pubic = PUBIC_HAIR.find((entry) => entry.id === data.pubic) ?? PUBIC_HAIR[0];
    // Anatomie, Format und die gesperrte Identität zuerst: was hinten abgeschnitten wird,
    // ist die Beschreibung des Nutzers.
    const prompt = withNegative([
      REFERENCE_SHOTS[data.shot][data.index % 4],
      body ? REFERENCE_FORMAT : "",
      body ? REFERENCE_ANATOMY : REFERENCE_FACE,
      REFERENCE_KEEP,
      body ? REFERENCE_NUDE[data.kind] : "",
      // Schamhaar gilt nur am ganzen Körper und nur bei ihr.
      body && data.kind === "her" ? `${pubic.en}. ${pubic.negative}.` : "",
      data.instruction.slice(0, 600),
      REFERENCE_LOOK,
    ].filter(Boolean).join(" ").slice(0, info.promptCharacterLimit ?? 1500), data.negative);
    const images = [await loadAssetUrl(base44, baseId)];
    for (const id of refIds) images.push(await loadAssetUrl(base44, id));

    const result = await runEdit({
      model: data.model, prompt, images, aspect: "auto", resolution: data.resolution, resolutions: info.resolutions,
    });
    if (result.error) return result;

    const extension = result.mediaType === "image/jpeg" ? "jpg" : "png";
    const file = new File([result.bytes], `referenz-${Date.now()}.${extension}`, { type: result.mediaType });
    const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
    // Anatomieprüfung: ein Bild mit erfundenen oder verdrehten Körperteilen ist keine Referenz.
    const assertions = data.shot === "body"
      ? [
        ...REFERENCE_CHECKS.body,
        // Nackt und die gewählte Schambehaarung sind Pflicht.
        "completely_nude_no_clothing",
        ...(data.kind === "her" ? [`pubic_hair_${data.pubic}`] : []),
      ]
      : REFERENCE_CHECKS.face;
    const check = await anatomyCheck({ resultImage: result.image, assertions }).catch(() => null);
    const answered = (check?.findings ?? []).filter((finding) => finding.result === "ok" || finding.result === "fail");
    const failed = answered.filter((finding) => finding.result === "fail");
    // Ohne Antwort ist nichts geprüft: das zählt nicht als bestanden.
    const anatomy = !check || check.error || !answered.length ? "none" : failed.length ? "fail" : "ok";

    const label = data.shot === "body" ? "Ganzkörper" : "Gesicht";
    const asset = await base44.entities.ImageAsset.create({
      file_url: file_uri,
      thumbnail_url: file_uri,
      ...imageSizeOf(result.bytes),
      kind: "result",
      coverage: data.shot === "body" ? ["full"] : ["face"],
      name: `${data.name || "Referenz"} · ${label} ${data.index + 1}`,
      anatomy,
      anatomy_notes: failed.map((finding) => `${finding.assertion}${finding.note ? `: ${finding.note}` : ""}`),
      prompt,
      model: data.model,
      resolution: data.resolution,
      created_at: new Date().toISOString(),
    });
    const cost = await estimateEditCost(data.model, images.length, data.resolution);
    return { asset, anatomy, credits_estimate: creditsOf(cost) };
  });

// Der fertige Satz bekommt einen Namen und gilt sofort als Standard dieser Person.
export const saveReferenceSet = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    name: z.string().trim().min(1).max(60),
    kind: z.enum(["her", "him"]).default("her"),
    assetIds: z.array(z.string().max(64)).min(1).max(8),
    isDefault: z.boolean().default(true),
  }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const set = await base44.entities.IdentitySet.create({
      name: data.name, kind: data.kind, asset_ids: data.assetIds, is_default: data.isDefault,
    });
    // Nur ein Standard je Person: die anderen verlieren ihre Markierung.
    if (data.isDefault) {
      const all = (await base44.entities.IdentitySet.list({ limit: 50 })).items ?? [];
      await Promise.all(all
        .filter((row) => row.id !== set.id && (row.kind ?? "her") === data.kind && row.is_default)
        .map((row) => base44.entities.IdentitySet.update(row.id, { is_default: false }).catch(() => {})));
    }
    return { set };
  });

// V: Modus "Vorlage nachstellen". Die Vorlage liefert alles, getauscht werden nur Personen und Raum.
const RecreateInput = {
  templateAssetId: z.string().max(64),
  herAssetId: z.string().max(64),
  himAssetId: z.string().max(64).nullish(),
  envAssetId: z.string().max(64),
  toyAssetId: z.string().max(64).nullish(),
  // X1: Kopfhaltung, nur in der Vorlagen-Nachstellung.
  headMode: z.string().max(20).default("as_in_template"),
  extras: z.string().max(4000).default(""),
};

export const prepareRecreate = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ model: z.string().max(60), resolution: z.enum(["1K", "2K", "4K"]), ...RecreateInput }))
  .handler(async ({ data, context }) => {
    if (!VENICE_EDIT_MODELS[data.model]) return { status: 400, error: "Unbekanntes Modell." };
    const base44 = context.getBase44();
    const info = await readEditModelInfo(data.model);
    // V10: Vorlage, sie, er und Raum brauchen vier Bilder.
    if (info.maxInputImages < 4) {
      return { status: 409, error: `Dieses Modell nimmt nur ${info.maxInputImages} Bilder. Vorlage, sie, er und Raum brauchen vier.` };
    }
    const template = await base44.entities.ImageAsset.get(data.templateAssetId).catch(() => null);
    if (!template) return { status: 400, error: "Vorlagenbild nicht gefunden." };

    // V2/V7: die Vorlage entscheidet, ob ein Mann dabei ist.
    const templateImage = await loadAssetImage(base44, data.templateAssetId);
    const seen = await templateInfo({ image: templateImage });
    if (seen.error) return seen;
    if (seen.man && !data.himAssetId) return { status: 409, error: "Die Vorlage zeigt einen Mann: seine Referenz fehlt." };

    const warnings = [];
    if (seen.screenshot) warnings.push("Die Vorlage sieht wie ein Screenshot aus: zuschneiden, sonst bleiben Leisten im Bild.");
    if (seen.persons > 2) warnings.push("Die Vorlage zeigt mehr als zwei Personen: übernommen werden nur zwei.");
    // V12: zu kleine Vorlagen vorher hochskalieren.
    if (Math.min(template.width ?? 0, template.height ?? 0) < 1024) warnings.push("Die Vorlage ist kleiner als 1024 px. Sie wird vorher hochskaliert.");
    if (data.model === "qwen-edit-uncensored") warnings.push("Qwen hält die Vorlage oft nicht: Gesichter driften.");
    // X3: ein Kopf im Bild braucht zwei Gesichtsreferenzen, sonst bleibt die Gesichtsprüfung aus.
    const wantsHead = data.headMode !== "as_in_template";
    if (wantsHead && !seen.man) warnings.push("Nur eine Gesichtsreferenz: eine zweite frontale Aufnahme macht das Gesicht im Bild stabiler.");

    const toyPos = data.toyAssetId ? (seen.man ? 5 : 4) : 0;
    const built = buildRecreatePrompt({
      hasMan: seen.man, toyPos, extras: data.extras,
      headMode: data.headMode, templateHasHead: seen.head,
      charLimit: info.promptCharacterLimit ?? 1500,
    });
    const used = seen.man ? 4 : 3;
    const cost = await estimateEditCost(data.model, used + (toyPos ? 1 : 0), data.resolution);
    return {
      ...built,
      has_man: seen.man,
      head_mode: data.headMode,
      template_has_head: seen.head,
      warnings: [...warnings, ...built.warnings],
      cost_estimate: cost,
      credits_estimate: creditsOf(cost),
      max_input_images: info.maxInputImages,
    };
  });

export const runRecreate = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    model: z.string().max(60),
    prompt: z.string().min(1).max(33000),
    negative: z.string().max(2000).default(""),
    resolution: z.enum(["1K", "2K", "4K"]),
    hasMan: z.boolean().default(true),
    ...RecreateInput,
  }))
  .handler(async ({ data, context }) => {
    if (!VENICE_EDIT_MODELS[data.model]) return { status: 400, error: "Unbekanntes Modell." };
    const base44 = context.getBase44();
    const info = await readEditModelInfo(data.model);
    // V2: Vorlage, sie, er, Raum — das Toy-Bild als letztes.
    const ids = [
      data.templateAssetId, data.herAssetId, ...(data.hasMan ? [data.himAssetId] : []),
      data.envAssetId, ...(data.toyAssetId ? [data.toyAssetId] : []),
    ].filter(Boolean);
    if (ids.length > info.maxInputImages) {
      return { status: 413, error: `Dieses Modell nimmt höchstens ${info.maxInputImages} Bilder.` };
    }
    const images = [];
    try {
      for (const id of ids) images.push(await loadAssetUrl(base44, id));
    } catch (error) {
      return { status: 0, error: `Ein Bild konnte nicht geladen werden (${String(error?.message ?? error)}).` };
    }
    const result = await runEdit({
      model: data.model, prompt: withNegative(data.prompt, data.negative), images, aspect: "auto", resolution: data.resolution, resolutions: info.resolutions,
    });
    const cost = await estimateEditCost(data.model, images.length, data.resolution);
    return result.error ? result : { image: result.image, credits_estimate: creditsOf(cost) };
  });

export const checkRecreate = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    resultAssetId: z.string().max(64),
    templateAssetId: z.string().max(64),
    herAssetId: z.string().max(64).nullish(),
    himAssetId: z.string().max(64).nullish(),
    headMode: z.string().max(20).default("as_in_template"),
  }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const [resultImage, templateImage, herImage, himImage] = await Promise.all([
      loadAssetImage(base44, data.resultAssetId),
      loadAssetImage(base44, data.templateAssetId),
      data.herAssetId ? loadAssetImage(base44, data.herAssetId).catch(() => null) : null,
      data.himAssetId ? loadAssetImage(base44, data.himAssetId).catch(() => null) : null,
    ]);
    // X5/X7: Kopfhaltung entscheidet über head_visible und die abgeschwächte Pose-Prüfung.
    return recreateCheck({ resultImage, templateImage, herImage, himImage, headMode: data.headMode });
  });

export const getBalance = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async () => {
    const { body, error } = await veniceGet("/billing/balance");
    if (error) return { available: false, reason: "Guthaben nicht lesbar." };
    const balance = Number(body?.balance ?? body?.credits ?? body?.usd ?? NaN);
    // Block 7: Credits sind die Anzeigeeinheit, 100 Credits sind ein Dollar.
    return Number.isFinite(balance)
      ? { available: true, usd: balance, credits: Math.round(balance * 100) }
      : { available: false, reason: "Guthaben nicht lesbar." };
  });