import { secrets } from "base44:runtime";

const API = "https://api.venice.ai/api/v1";

// The key lives only on the server; it never reaches the browser.
export const veniceKey = () => secrets.get("VENICE_API_KEY")?.trim();

export async function veniceModels(type) {
  const key = veniceKey();
  if (!key) return { error: "Es fehlt noch der Venice-API-Schlüssel." };
  const response = await fetch(`${API}/models?type=${type}`, {
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  if (!response?.ok) return { error: "Die Modellliste von Venice ist gerade nicht erreichbar." };
  const body = await response.json().catch(() => null);
  return { models: body?.data ?? [] };
}

export async function veniceGet(path) {
  const key = veniceKey();
  if (!key) return { status: 401, error: "Es fehlt noch der Venice-API-Schlüssel." };
  let response;
  try {
    response = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(20000) });
  } catch {
    return { status: 0, error: "Venice hat nicht geantwortet." };
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) return { status: response.status, error: String(body?.error ?? `Fehler ${response.status}`).slice(0, 300) };
  return { body };
}

// Posts JSON and passes status, body text and retry hints straight through on failure.
export async function venicePost(path, body) {
  const key = veniceKey();
  if (!key) return { status: 401, error: "Es fehlt noch der Venice-API-Schlüssel." };
  let response;
  try {
    response = await fetch(`${API}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(180000),
      body: JSON.stringify(body),
    });
  } catch {
    return { status: 0, error: "Venice hat nicht geantwortet. Bitte nochmal versuchen.", retryable: true };
  }
  if (response.ok) return { response };
  const text = await response.text().catch(() => "");
  let parsed = null;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = null;
  }
  return {
    status: response.status,
    error: String(parsed?.error ?? parsed?.message ?? text).slice(0, 500) || `Fehler ${response.status}`,
    retryable: parsed?.retryable === true,
    creditsRefunded: typeof parsed?.credits_refunded === "boolean" ? parsed.credits_refunded : null,
  };
}