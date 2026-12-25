// Hilfsfunktionen der Bildgenerierung: Masken, Speicher, Fehlertexte.
import { cutOutPerson } from "@/lib/server-fns";

// W3: der Modus steht als Titel und Badge im Kopfbereich.
export const MODE_TITLES = {
  mode_scene: "Bildgenerierung",
  mode_background: "Hintergrund ändern",
  mode_recreate: "Vorlage nachstellen",
};

// N6/N15: freistellen, dann alles außer der Person als Maskenfläche.
export async function cutOutMask(asset) {
  const cut = await cutOutPerson({ data: { assetId: asset.id } });
  if (cut.error) return null;
  const image = new Image();
  image.src = cut.image;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = "destination-out";
  ctx.drawImage(image, 0, 0);
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

// R120: zwei Anatomie-FAILs machen die Szene dauerhaft risikoreich.
const FAILS_KEY = "scene-fails";
export const readFails = () => {
  try { return JSON.parse(localStorage.getItem(FAILS_KEY)) ?? {}; } catch { return {}; }
};
export const countFail = (sceneId) => {
  if (!sceneId) return 0;
  const all = readFails();
  all[sceneId] = (all[sceneId] ?? 0) + 1;
  try { localStorage.setItem(FAILS_KEY, JSON.stringify(all)); } catch { /* Speicher gesperrt */ }
  return all[sceneId];
};

// Das Basisbild bleibt über das Neuladen hinweg gesetzt.
const BASE_KEY = "scene-base-id";
export const readBaseId = () => {
  try { return localStorage.getItem(BASE_KEY) ?? ""; } catch { return ""; }
};
export const writeBaseId = (id) => {
  try { if (id) localStorage.setItem(BASE_KEY, id); else localStorage.removeItem(BASE_KEY); } catch { /* Speicher gesperrt */ }
};

// Antwortet die Plattform mit einer Seite statt mit Daten, ist die Anfrage abgebrochen.
const INTERRUPTED = "Die Anfrage wurde unterbrochen, bevor ein Bild zurückkam. Bitte nochmal senden; dauert es wieder so lange, ein schnelleres Modell wählen (Seedream 5.5).";
const looksLikeHtml = (text) => /^\s*<(?:!doctype|html)/i.test(text) || /<html[\s>]/i.test(text);

// Ein geworfener Fehler wird benannt, sonst sucht man ihn im Dunkeln.
export const thrownError = (thrown, step) => {
  const status = thrown?.status ?? thrown?.response?.status ?? 0;
  const raw = thrown?.data?.error || thrown?.data?.message || thrown?.message || thrown;
  const message = typeof raw === "string" ? raw : JSON.stringify(raw);
  if (looksLikeHtml(String(message))) return { status, error: `${step}: ${INTERRUPTED}`, retryable: true, interrupted: true };
  return { status, error: `${step}: ${String(message).slice(0, 300)}`, retryable: status === 0 || status >= 500 };
};

export const errorText = (error) => {
  if (error.status === 402) return "Dein Venice-Guthaben ist leer. Bitte im Venice-Dashboard aufladen.";
  if (error.status === 429) return "Gerade zu viele Anfragen. Bitte kurz warten und nochmal versuchen.";
  if (error.status === 413) return "Zu viele Referenzen. Bitte Umfeld, Spielzeug oder Pose weglassen.";
  if (error.status === 409) return error.error;
  if (error.status === 422) return error.error || "Das Bild wurde abgelehnt. Bitte Prompt oder Referenzen ändern.";
  if (error.status >= 500) return "Der Bilddienst hat einen Fehler gemeldet. Bitte nochmal versuchen.";
  return error.error;
};

// Block 6: alles, was ein zweiter Anlauf heilen kann.
export const retryable = (error) => Boolean(error?.retryable) || error?.status === 429 || (error?.status ?? 0) >= 500;

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));