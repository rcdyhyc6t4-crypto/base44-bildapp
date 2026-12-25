// Fehlende Toys und dritte Personen aus einem Prompt anlegen.
import { Buffer } from "node:buffer";
import { viewOf } from "@/lib/contactRules";
import { callVenice } from "@/lib/venice.server";
import { imageSizeOf } from "@/lib/veniceEdit.server";
import { anatomyCheck } from "@/lib/veniceVision.server";
import { TOYS } from "@/lib/sceneCatalog";

const slug = (value) => String(value ?? "").toLowerCase()
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const upload = async (base44, bytes, name, type) => {
  const file = new File([bytes], name, { type: type ?? "image/png" });
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
  return file_uri;
};

// Ein Spielzeug, das weder im Katalog noch in der Bibliothek liegt, wird als Produktbild angelegt.
// known: die schon geladenen Spielzeugbilder, damit nicht jeder Prompt neu gefiltert wird.
export async function ensureToy(base44, rawName, known = null) {
  const name = String(rawName ?? "").trim();
  if (!name) return null;
  if (TOYS.some((toy) => toy.label.toLowerCase().includes(name.toLowerCase()))) {
    return { name, created: false, catalog: true };
  }
  const existing = known ?? (await base44.entities.ImageAsset.filter({ kind: "toy" }, { limit: 200 })).items ?? [];
  const hit = existing.find((asset) => String(asset.name ?? "").toLowerCase().includes(name.toLowerCase()));
  if (hit) return { id: hit.id, asset: hit, name: hit.name, created: false };

  const prompt = `Product photo of ${name}, one single object, centred, studio light, plain white background, sharp focus, photorealistic, no person, no hands, no text, no watermark.`;
  const made = await callVenice({ tool: "create", prompt, model: "seedream-v5-5", aspect: "1:1", resolution: "2K", references: [] });
  if (made.error) return { name, error: made.error };

  const fileUri = await upload(base44, made.bytes, `spielzeug-${slug(name) || "neu"}.png`, made.mediaType);
  const asset = await base44.entities.ImageAsset.create({
    file_url: fileUri,
    thumbnail_url: fileUri,
    ...imageSizeOf(made.bytes),
    kind: "toy",
    name,
    coverage: ["detail"],
    prompt,
    model: "seedream-v5-5",
    resolution: "2K",
    created_at: new Date().toISOString(),
  });
  return { id: asset.id, asset, name: asset.name, created: true };
}

// Ein Spielzeug braucht das Bild aus der Ansicht, in der es im Prompt steht.
// Vorhanden ist immer nur eine Ansicht: die anderen entstehen beim ersten Bedarf.
export async function ensureToyView(base44, rawName, rawView) {
  const name = String(rawName ?? "").trim();
  const view = viewOf(rawView);
  if (!name) return null;
  const label = `${name} · ${view.label}`;
  const existing = (await base44.entities.ImageAsset.filter({ kind: "toy" }, { limit: 200 })).items ?? [];
  const hit = existing.find((asset) => String(asset.name ?? "").toLowerCase() === label.toLowerCase());
  if (hit) return { id: hit.id, asset: hit, view: view.id, created: false };

  // Das vorhandene Produktbild dient als Vorlage, damit Form, Farbe und Material bleiben.
  const base = existing.find((asset) => String(asset.name ?? "").toLowerCase().startsWith(name.toLowerCase()));
  const reference = base
    ? await base44.integrations.Core.CreateFileSignedUrl({ file_uri: base.file_url, expires_in: 600 }).then(({ signed_url }) => signed_url).catch(() => null)
    : null;

  const prompt = [
    `Product photo of ${name}, one single object, ${view.en}, studio light, plain white background, sharp focus, photorealistic, no person, no hands, no text, no watermark.`,
    reference ? "Keep the object exactly as in the reference image: same shape, same colour, same material." : "",
  ].filter(Boolean).join(" ");
  const made = await callVenice({ tool: "create", prompt, model: "seedream-v5-5", aspect: "1:1", resolution: "2K", references: reference ? [reference] : [] });
  if (made.error) return { name, error: made.error };

  const fileUri = await upload(base44, made.bytes, `spielzeug-${slug(name) || "neu"}-${view.id}.png`, made.mediaType);
  const asset = await base44.entities.ImageAsset.create({
    file_url: fileUri,
    thumbnail_url: fileUri,
    ...imageSizeOf(made.bytes),
    kind: "toy",
    name: label,
    coverage: ["detail"],
    prompt,
    model: "seedream-v5-5",
    resolution: "2K",
    created_at: new Date().toISOString(),
  });
  return { id: asset.id, asset, view: view.id, created: true };
}

// Referenz-Vorgaben: ganz im Bild, nackt, Anatomie korrekt, Gesicht gesperrt.
const REFERENCE_LOOK = "Even soft light, plain light grey background, sharp focus, natural skin texture, photorealistic, no text, no watermark.";
const REFERENCE_KEEP = "One person only. Same face, same hair length, colour and hairline, same body shape throughout the picture. Do not beautify, do not slim.";
const REFERENCE_ANATOMY = "Anatomy correct and complete: exactly one head, exactly two arms, exactly two legs, two hands with five fingers each, two feet with five toes each, no extra or missing limbs, no extra fingers, no duplicated body parts.";

const CHECKS = ["exactly_one_person", "two_arms", "two_legs", "two_hands", "five_fingers_per_hand", "two_feet", "one_head_per_person", "natural_joint_direction", "no_extra_limbs", "no_duplicate_body_parts"];

// Eine dritte Person wird als Referenz erzeugt und als Set gespeichert.
export async function createPerson(base44, { name, description = "", kind = "her" }) {
  const clean = String(name ?? "").trim().slice(0, 60) || "Person";
  const nude = kind === "him"
    ? "Completely nude, no clothing at all, no underwear."
    : "Completely nude, no clothing at all, bare breasts and bare vulva visible, completely shaved and smooth.";
  const prompt = [
    "full body reference photo, standing straight, front view, head to toe inside the frame, arms relaxed at the sides.",
    String(description ?? "").trim().slice(0, 300),
    REFERENCE_KEEP,
    REFERENCE_ANATOMY,
    nude,
    REFERENCE_LOOK,
  ].filter(Boolean).join(" ");

  const made = await callVenice({ tool: "create", prompt, model: "seedream-v5-5", aspect: "9:16", resolution: "2K", references: [] });
  if (made.error) return { error: made.error };

  const dataUrl = `data:${made.mediaType ?? "image/png"};base64,${Buffer.from(made.bytes).toString("base64")}`;
  const check = await anatomyCheck({ resultImage: dataUrl, assertions: CHECKS }).catch(() => null);
  const answered = (check?.findings ?? []).filter((finding) => finding.result === "ok" || finding.result === "fail");
  const failed = answered.filter((finding) => finding.result === "fail");
  const anatomy = !answered.length ? "none" : failed.length ? "fail" : "ok";

  const fileUri = await upload(base44, made.bytes, `person-${slug(clean) || "neu"}.png`, made.mediaType);
  const asset = await base44.entities.ImageAsset.create({
    file_url: fileUri,
    thumbnail_url: fileUri,
    ...imageSizeOf(made.bytes),
    kind: "result",
    coverage: ["full"],
    name: `${clean} · Ganzkörper 1`,
    anatomy,
    anatomy_notes: failed.map((finding) => `${finding.assertion}${finding.note ? `: ${finding.note}` : ""}`),
    prompt,
    model: "seedream-v5-5",
    resolution: "2K",
    created_at: new Date().toISOString(),
  });

  const set = await base44.entities.IdentitySet.create({
    name: clean, kind: kind === "him" ? "him" : "her", asset_ids: [asset.id], is_default: false,
  });
  return { asset, set, anatomy };
}