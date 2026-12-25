import { Buffer } from "node:buffer";
import { veniceModels, venicePost } from "@/lib/veniceApi.server";
import { VENICE_EDIT_MODELS as EDIT_MODELS } from "@/lib/tools";

// Venice refuses a request body over 32 MiB.
const MAX_BODY = 32 * 1024 * 1024;
const FALLBACK = { maxInputImages: 3, promptCharacterLimit: 1500, aspectRatios: ["auto"], resolutions: [] };

// Reads the limits Venice publishes for a model, so the editor can bound its slots.
export async function getEditModelInfo(model) {
  if (!EDIT_MODELS[model]) return { status: 400, error: `Unbekanntes Modell: ${model}` };
  const { models } = await veniceModels("inpaint");
  const constraints = (models ?? []).find((entry) => entry.id === model)?.model_spec?.constraints ?? {};
  return {
    model,
    label: EDIT_MODELS[model],
    maxInputImages: constraints.maxInputImages ?? (constraints.combineImages === false ? 1 : FALLBACK.maxInputImages),
    promptCharacterLimit: constraints.promptCharacterLimit ?? FALLBACK.promptCharacterLimit,
    aspectRatios: constraints.aspectRatios ?? FALLBACK.aspectRatios,
    resolutions: constraints.resolutions ?? FALLBACK.resolutions,
  };
}

// Price per image in the chosen resolution plus the surcharge for every extra input image.
export async function estimateEditCost(model, imageCount, resolution = "1K") {
  const { models } = await veniceModels("inpaint");
  const pricing = (models ?? []).find((entry) => entry.id === model)?.model_spec?.pricing;
  const base = pricing?.resolutions?.[resolution]?.usd ?? pricing?.inpaint?.usd;
  if (typeof base !== "number") return null;
  const extra = pricing?.inputImages?.additional?.usd ?? 0;
  const included = pricing?.inputImages?.included ?? 1;
  return Number((base + Math.max(0, imageCount - included) * extra).toFixed(4));
}

// Ein gespeichertes Bild als kurzer Link: kein Base64 im Speicher, kleine Anfrage.
export async function loadAssetUrl(base44, assetId) {
  const asset = await base44.entities.ImageAsset.get(assetId);
  const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: asset.file_url, expires_in: 900 });
  return signed_url;
}

// Loads a saved asset as data URL for the Venice request.
export async function loadAssetImage(base44, assetId) {
  const asset = await base44.entities.ImageAsset.get(assetId);
  const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: asset.file_url, expires_in: 600 });
  const response = await fetch(signed_url);
  if (!response.ok) throw new Error("Bild konnte nicht geladen werden.");
  const bytes = Buffer.from(await response.arrayBuffer());
  const type = response.headers.get("content-type")?.split(";")[0] ?? "image/jpeg";
  return `data:${type};base64,${bytes.toString("base64")}`;
}

// Slot priority identity → base → env → toy → pose; the least important slot drops first.
export function orderSlots(slots, maxInputImages) {
  const list = slots.filter((slot) => slot[1]);
  const dropped = [];
  while (list.length > maxInputImages) {
    const [, role] = list.pop();
    dropped.push(role);
  }
  return { kept: list, dropped };
}

// Katalogbilder (Spielzeug) liegen öffentlich: sie reisen als Referenz mit.
export async function fetchImageAsDataUrl(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Bild konnte nicht geladen werden.");
  const bytes = Buffer.from(await response.arrayBuffer());
  const type = response.headers.get("content-type")?.split(";")[0] ?? "image/png";
  return `data:${type};base64,${bytes.toString("base64")}`;
}

// PNG header carries the size: the reference images need it for masks and previews.
export function imageSizeOf(bytes) {
  if (bytes && bytes.length > 24 && bytes[0] === 0x89 && bytes[1] === 0x50) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  return {};
}

// Sends prepared data URLs to Venice and returns the picture as data URL.
export async function runEdit({ model, prompt, images, aspect, resolution, resolutions }) {
  const params = {
    prompt,
    aspect_ratio: aspect || "auto",
    output_format: "png",
    safe_mode: false,
    enhance_prompt: false,
    disable_prompt_optimization_thinking: true,
    // Venice answers 400 when a model does not offer the resolution tier.
    ...(resolutions?.includes(resolution) && { resolution }),
  };
  const body = images.length === 1 ? { model, image: images[0], ...params } : { modelId: model, images, ...params };
  if (JSON.stringify(body).length > MAX_BODY) {
    return { status: 413, error: "Die Bilder sind zusammen zu groß. Bitte Referenzen reduzieren." };
  }

  const result = await venicePost(images.length === 1 ? "/image/edit" : "/image/multi-edit", body);
  if (!result.response) return result;

  const mediaType = result.response.headers.get("content-type")?.split(";")[0] ?? "image/png";
  // Antwortet Venice mit JSON statt Bytes, steht das Bild als URL darin.
  if (mediaType.includes("json")) {
    const body = await result.response.json().catch(() => null);
    const url = body?.images?.[0] ?? body?.url ?? body?.data?.[0]?.url ?? null;
    if (!url) return { status: 0, error: "Venice hat kein Bild geliefert." };
    const download = await fetch(url).catch(() => null);
    if (!download?.ok) return { status: 0, error: "Das Bild von Venice konnte nicht geladen werden." };
    const type = download.headers.get("content-type")?.split(";")[0] ?? "image/png";
    const bytes = Buffer.from(await download.arrayBuffer());
    return { mediaType: type, bytes, image: `data:${type};base64,${bytes.toString("base64")}` };
  }
  const bytes = Buffer.from(await result.response.arrayBuffer());
  if (!bytes.length) return { status: 0, error: "Venice hat ein leeres Bild geliefert." };
  return { mediaType, bytes, image: `data:${mediaType};base64,${bytes.toString("base64")}` };
}

// One image goes to /image/edit, base plus mask plus references to /image/multi-edit.
export async function editWithVenice({ model, prompt, base, mask, references, aspect, resolution }) {
  if (!EDIT_MODELS[model]) return { status: 400, error: `Unbekanntes Modell: ${model}` };
  const info = await getEditModelInfo(model);
  const images = [base, ...(mask ? [mask] : []), ...references];
  if (images.length > info.maxInputImages) {
    return { status: 413, error: `Dieses Modell nimmt höchstens ${info.maxInputImages} Bilder. Bitte Referenzbilder reduzieren.` };
  }
  return runEdit({ model, prompt, images, aspect, resolution, resolutions: info.resolutions });
}