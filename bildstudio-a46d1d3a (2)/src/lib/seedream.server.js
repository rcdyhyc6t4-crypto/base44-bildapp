import { Buffer } from "node:buffer";
import { secrets } from "base44:runtime";

export const apiKey = () => secrets.get("OPENROUTER_API_KEY")?.trim();

const MESSAGES = {
  401: "Der API-Schlüssel stimmt nicht. Bitte in Base44 unter Secrets prüfen.",
  402: "Dein Guthaben bei OpenRouter ist leer. Bitte aufladen.",
  408: "Das hat zu lange gedauert. Bitte nochmal versuchen.",
  413: "Die Bilder sind zu groß. Bitte weniger Bilder nehmen.",
  429: "Gerade zu viele Anfragen. Bitte kurz warten und nochmal versuchen.",
};

// Calls Seedream 5.5 and returns { bytes, mediaType, cost } or { error } with a German message.
export async function callSeedream({ prompt, aspect, resolution, transparent, references }) {
  const key = apiKey();
  if (!key) return { error: "Es fehlt noch der API-Schlüssel." };
  let response;
  try {
    response = await fetch("https://openrouter.ai/api/v1/images", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(180000),
      body: JSON.stringify({
        model: "bytedance-seed/seedream-5-5",
        prompt, resolution, aspect_ratio: aspect,
        output_format: transparent ? "png" : "jpeg",
        ...(transparent && { background: "transparent" }),
        ...(references.length && { input_references: references.map((url) => ({ type: "image_url", image_url: { url } })) }),
      }),
    });
  } catch {
    return { error: "Seedream hat nicht geantwortet. Bitte nochmal versuchen." };
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = String(body?.error?.message ?? "").slice(0, 200);
    return { error: MESSAGES[response.status] ?? `Seedream konnte das Bild nicht machen${detail ? `: ${detail}` : "."}` };
  }
  const image = body?.data?.[0];
  if (!image?.b64_json) return { error: "Seedream hat kein Bild geliefert. Bitte den Text etwas ändern." };
  return {
    bytes: Buffer.from(image.b64_json, "base64"),
    mediaType: image.media_type ?? (transparent ? "image/png" : "image/jpeg"),
    cost: body.usage?.cost ?? null,
  };
}
