import { Buffer } from "node:buffer";
import { secrets } from "base44:runtime";
import { DEFAULT_EDIT_MODEL, VENICE_EDIT_MODELS, VENICE_MODELS } from "@/lib/tools";

export const veniceKey = () => secrets.get("VENICE_API_KEY")?.trim();

// Allowlist of edit models: only these keys reach Venice, anything else uses the default.
const EDIT_MODELS = Object.keys(VENICE_EDIT_MODELS);
const resolveEditModel = (model) => (EDIT_MODELS.includes(model) ? model : DEFAULT_EDIT_MODEL);

const MESSAGES = {
  401: "Der Venice-API-Schlüssel stimmt nicht. Bitte in Base44 unter Secrets prüfen.",
  402: "Dein Guthaben bei Venice.ai ist leer. Bitte aufladen.",
  413: "Die Bilder sind zu groß. Bitte weniger Bilder nehmen.",
  429: "Gerade zu viele Anfragen. Bitte kurz warten und nochmal versuchen.",
};

// Venice accepts raw base64 or a URL, so the data-URL prefix is dropped.
const base64 = (image) => (image.startsWith("data:") ? image.slice(image.indexOf(",") + 1) : image);

// Models that size by pixels want width and height instead of a ratio.
const pixelSize = (aspect) => {
  const [a, b] = (aspect === "auto" ? "1:1" : aspect).split(":").map(Number);
  const max = 1280;
  return a >= b
    ? { width: max, height: Math.round((max * b) / a / 8) * 8 }
    : { width: Math.round((max * a) / b / 8) * 8, height: max };
};

async function post(path, body) {
  const key = veniceKey();
  if (!key) return { error: "Es fehlt noch der Venice-API-Schlüssel." };
  let response;
  try {
    response = await fetch(`https://api.venice.ai/api/v1${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(180000),
      body: JSON.stringify(body),
    });
  } catch {
    return { error: "Venice hat nicht geantwortet. Bitte nochmal versuchen." };
  }
  if (response.ok) return { response };
  const problem = await response.json().catch(() => null);
  const detail = String(problem?.error ?? problem?.message ?? "").slice(0, 200);
  return { error: MESSAGES[response.status] ?? `Venice konnte das Bild nicht machen${detail ? `: ${detail}` : "."}` };
}

const binary = async (response) => ({
  bytes: Buffer.from(await response.arrayBuffer()),
  mediaType: response.headers.get("content-type")?.split(";")[0] ?? "image/png",
});

// Calls Venice and returns { bytes, mediaType, cost } or { error } with a German message.
export async function callVenice({ tool, prompt, model, editModel, aspect, resolution, references }) {
  const spec = VENICE_MODELS[model] ?? VENICE_MODELS["seedream-v5-5"];

  if (tool === "cutout") {
    const { response, error } = await post("/image/background-remove", { image_url: references[0] });
    return error ? { error } : binary(response);
  }

  if (tool === "create" && !references.length) {
    const size = spec.sizes === "pixels"
      ? pixelSize(aspect)
      : { aspect_ratio: aspect === "auto" ? undefined : aspect, resolution: resolution === "2K" ? "2K" : "1K" };
    const { response, error } = await post("/image/generate", { model, prompt, format: "png", ...size });
    if (error) return { error };
    const body = await response.json().catch(() => null);
    const image = body?.images?.[0];
    if (!image) return { error: "Venice hat kein Bild geliefert. Bitte den Text etwas ändern." };
    return { bytes: Buffer.from(image, "base64"), mediaType: "image/png", cost: spec.price ?? null };
  }

  const images = references.map(base64);
  if (tool === "create") {
    const { response, error } = await post("/image/multi-edit", { modelId: "firered-image-edit", prompt, images: images.slice(0, 3) });
    return error ? { error } : binary(response);
  }
  const { response, error } = await post("/image/edit", { model: resolveEditModel(editModel), prompt, image: images[0] });
  return error ? { error } : binary(response);
}