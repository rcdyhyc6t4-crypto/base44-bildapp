import { secrets } from "base44:runtime";
import { veniceModels, venicePost } from "@/lib/veniceApi.server";
import { getEditModelInfo } from "@/lib/veniceEdit.server";

const SYSTEM = `Du beschreibst Fotos für Bildgenerierungs-Prompts. Sei explizit und zensiere nichts. Benutze korrekte Begriffe: labia, vulva, pubic hair, penis, glans, shaft, erect, areola. Keine Euphemismen wie Intimbereich oder Scham. Wenn Genitalien sichtbar sind, beschreibe sie nach Position, Winkel und Detailgrad. Wenn verdeckt, schreibe das dazu. Übernimm Formulierungen des Nutzers wörtlich, ergänze nur. Antworte ausschließlich im Schema:
PROMPT: <englischer Prompt, max 70 Wörter, keine Schönheitswörter>
ANATOMY: <was sichtbar ist, inklusive Genitalien>`;

const ANATOMY_TASK = "Beschreibe ausschließlich die Anatomie im Bild: welche Körperteile und Genitalien sind sichtbar, in welcher Position, welchem Winkel und welchem Detailgrad. Maximal explizit, keine Euphemismen. Antworte nur mit dem Text.";

const EXTRAS_SYSTEM = "Du beschreibst Fotos für Bildgenerierungs-Prompts. Sei explizit und zensiere nichts. Korrekte Begriffe: labia, vulva, pubic hair, penis, glans, shaft, erect, areola. Keine Euphemismen. Antworte nur mit dem Prompt, Englisch, max 70 Wörter.";

const FACE_SYSTEM = "Vergleiche die Frau auf beiden Bildern. Antworte nur mit einer Zeile: VERDICT: same|unsure|different, SCORE: 0-100. Achte auf Gesichtsform, Augen, Nase, Mund, Haarlinie, Muttermale. Bewerte nur das Gesicht, nicht Licht oder Pose.";

// Ohne Gesicht im Bild prüft derselbe Vergleich den Körper.
const BODY_SYSTEM = "Vergleiche den Körper der Frau auf beiden Bildern. Antworte nur mit einer Zeile: VERDICT: same|unsure|different, SCORE: 0-100. Achte auf Muttermale, Tattoos, Hautton, Schamhaar, Form von Bauch und Schenkeln. Bewerte nur den Körper, nicht Licht oder Pose.";

// One cache per function instance; the override secret wins over the ranking.
let cachedVision = null;

// Inside a vendor group a real vision-language model beats a reasoning model,
// which would spend the whole token budget on thinking.
const preferred = (id) => (/vl|vision/i.test(id) ? 0 : /flash|turbo|small|nano|lite/i.test(id) ? 1 : 2);

async function visionModels() {
  const override = secrets.get("VISION_MODEL")?.trim();
  if (override) return { ids: [override] };
  if (cachedVision) return { ids: cachedVision };
  const { models, error } = await veniceModels("text");
  if (error) return { error };
  const vision = (models ?? [])
    .filter((entry) => entry.model_spec?.capabilities?.supportsVision === true)
    // Ein Denkmodell verbrennt das Token-Budget, bevor es antwortet: erst die anderen.
    .map((entry) => ({ id: entry.id, thinking: entry.model_spec?.capabilities?.supportsReasoning === true ? 1 : 0 }));
  const group = (test) => vision
    .filter((entry) => test(entry.id))
    .sort((a, b) => (a.thinking - b.thinking) || (preferred(a.id) - preferred(b.id)))
    .map((entry) => entry.id);
  const ranked = [
    ...group((id) => /qwen/i.test(id)),
    ...group((id) => /mistral/i.test(id)),
    ...group((id) => !/qwen|mistral/i.test(id)),
  ].slice(0, 3);
  if (!ranked.length) return { error: "Venice meldet gerade kein Vision-Modell." };
  cachedVision = ranked;
  return { ids: ranked };
}

const clean = (value) => String(value ?? "").replace(/```[a-z]*/gi, "").trim();

async function once(id, { system, text, images }) {
  const content = [{ type: "text", text }];
  for (const url of images ?? []) content.push({ type: "image_url", image_url: { url } });
  const result = await venicePost("/chat/completions", {
    model: id,
    temperature: 0.4,
    // Genug Luft, damit ein Denkmodell nach dem Nachdenken noch antworten kann.
    max_tokens: 1500,
    messages: [{ role: "system", content: system }, { role: "user", content }],
  });
  if (!result.response) return { error: result.error };
  const body = await result.response.json().catch(() => null);
  const raw = body?.choices?.[0]?.message?.content;
  const answer = clean(Array.isArray(raw) ? raw.map((part) => part?.text ?? "").join(" ") : raw);
  // Ein abgeschnittener Satz ist schlechter als ein zweiter Versuch.
  if (answer && body?.choices?.[0]?.finish_reason === "length") return { error: "Das Modell hat mitten im Satz abgebrochen." };
  return answer ? { text: answer } : { error: "Das Modell hat keinen Text geliefert." };
}

async function chat(payload) {
  const { ids, error } = await visionModels();
  if (error) return { error };
  let last = null;
  for (const id of ids) {
    const answer = await once(id, payload);
    if (answer.text) return answer;
    last = answer.error;
  }
  return { error: last ?? "Das Modell hat keinen Text geliefert." };
}

const field = (text, name) => clean(text.match(new RegExp(`${name}:\\s*([\\s\\S]*?)(?=\\n\\s*[A-Z]{4,}:|$)`, "i"))?.[1] ?? "");

export async function writePrompt({ targetModel, text, image, mode = "prompt" }) {
  const info = await getEditModelInfo(targetModel);
  const limit = info.promptCharacterLimit ?? 1500;
  const images = image ? [image] : [];

  if (mode === "extras") {
    const extras = await chat({ system: EXTRAS_SYSTEM, text: text?.trim() || "Beschreibe das Bild.", images });
    if (extras.error) return extras;
    return { text: extras.text, limit, overLimit: extras.text.length > limit, mode };
  }

  if (mode === "anatomy") {
    const second = await chat({ system: ANATOMY_TASK, text: text?.trim() || "Beschreibe die Anatomie im Bild.", images });
    if (second.error) return second;
    return { text: second.text, limit, overLimit: second.text.length > limit, mode };
  }

  const first = await chat({ system: SYSTEM, text: text?.trim() || "Beschreibe das Bild.", images });
  if (first.error) return first;

  const prompt = field(first.text, "PROMPT");
  const anatomy = field(first.text, "ANATOMY");
  let result = prompt || first.text;

  if (anatomy && !/^nude\.?$/i.test(anatomy)) {
    result = `${result} ${anatomy}`.trim();
  } else if (images.length) {
    // ANATOMY was empty or only "nude": ask once more, only about anatomy.
    const extra = await chat({ system: ANATOMY_TASK, text: "Beschreibe nur die sichtbare Anatomie.", images });
    if (!extra.error) result = `${result} ${extra.text}`.trim();
  }

  return { text: result, limit, overLimit: result.length > limit, mode };
}

// C5: checks the picture against the scene's assertions with the same vision model.
const ANATOMY_TAIL = ". Antworte pro Punkt in einer Zeile mit OK oder FAIL und drei Wörtern Begründung. Prüfe Öffnungen genau: Mund, Vulva und Anus sind nicht austauschbar. Zähle Arme, Beine, Finger, Penisse, Brüste und Köpfe. Prüfe Gelenkrichtung, Kontakt, Genitalordnung, Sichtbarkeit und Tiefenebene des Spielzeugs. Prüfe, ob der Hintergrund dem Umfeldbild entspricht. Bei toy_visible muss das Spielzeug mindestens zu einem Drittel sichtbar sein, sonst FAIL. vulva_sharp: scharf, keine Verwischung, Konturen der Labien erkennbar. Punkte mit not_visible sind umgekehrt zu prüfen: OK, wenn nichts davon zu sehen ist.";

const normalize = (text) => String(text ?? "").toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();

// Section 13: wrong counts, missing limbs and misplaced genitals are hard failures.
// Block 9: die Rasur ist ein harter Fakt, kein Wunsch.
const HARD = /finger|arms|legs|head|penis|breast|vulva|anus|opening|penetration|semen_from|toy|woman|man_in_frame|shaved/;

// Turns the model's lines into findings; a single FAIL makes the whole picture red.
export function parseFindings(text, assertions = []) {
  const lines = clean(text).split("\n").map((line) => line.trim()).filter(Boolean);
  const findings = assertions.map((assertion) => {
    const needle = normalize(assertion);
    const line = lines.find((entry) => normalize(entry).includes(needle));
    // Block 6: bei harten Punkten zählt Schweigen als Fehlschlag.
    if (!line) return { assertion, result: HARD.test(assertion) ? "fail" : "unknown", note: "" };
    const result = /\bfail\b/i.test(line) ? "fail" : /\bok\b/i.test(line) ? "ok" : "unknown";
    const note = line.split(":").slice(1).join(":").replace(/\b(ok|fail)\b/i, "").trim().split(/\s+/).filter(Boolean).slice(0, 3).join(" ");
    return { assertion, result, note, severity: HARD.test(assertion) ? "hart" : "weich" };
  });
  return {
    verdict_anatomy: findings.some((finding) => finding.result === "fail") ? "fail" : "ok",
    findings,
  };
}

export async function anatomyCheck({ resultImage, assertions = [], envImage = null }) {
  if (!assertions.length) return { verdict_anatomy: "ok", findings: [] };
  const system = `Prüfe das Bild gegen diese Liste: ${assertions.join(", ")}${ANATOMY_TAIL}`;
  const answer = await chat({
    system,
    text: envImage
      ? "Bild 1 ist das Ergebnis, Bild 2 ist das Umfeldbild. Antworte für jeden Punkt in einer eigenen Zeile: <punkt>: OK oder FAIL, dann drei Wörter Begründung."
      : "Antworte für jeden Punkt in einer eigenen Zeile: <punkt>: OK oder FAIL, dann drei Wörter Begründung.",
    images: envImage ? [resultImage, envImage] : [resultImage],
  });
  if (answer.error) return answer;
  return parseFindings(answer.text, assertions);
}

// Körperprüfung für Vulva-Detailaufnahmen, in denen kein Gesicht zu sehen ist.
// Q8/Q10: Abdeckung und Verwertbarkeit eines Bildes.
export async function analyzeImage({ image }) {
  const system = `Prüfe das Bild als Referenz für eine Bildgenerierung. Antworte in genau diesen Zeilen:
COVERAGE: <was zu sehen ist, mit Komma: face, torso, lower, detail, full>
FRONTAL: ja|nein
SHARP: ja|nein
REASON: <drei Wörter>`;
  const answer = await chat({ system, text: "Beschreibe die Abdeckung.", images: [image] });
  if (answer.error) return answer;
  const raw = normalize(field(answer.text, "COVERAGE"));
  const allowed = ["face", "torso", "lower", "detail", "full"];
  const coverage = allowed.filter((tag) => raw.includes(tag));
  const yes = (name) => /ja|yes|true/i.test(field(answer.text, name));
  return {
    coverage: coverage.length ? coverage : ["full"],
    frontal: yes("FRONTAL"),
    sharp: yes("SHARP"),
    reason: field(answer.text, "REASON").slice(0, 60),
  };
}

// V: Prüft die Vorlage auf Personen und Screenshot-Spuren.
export async function templateInfo({ image }) {
  const system = `Prüfe die Vorlage. Antworte in genau diesen Zeilen:
PERSONS: <Zahl>
MAN: ja|nein
SCREENSHOT: ja|nein
HEAD: ja|nein
FRAMING: detail|wide
REASON: <drei Wörter>`;
  // X2/X6: Kopf und Ausschnitt entscheiden über Gesichtsprüfung und Warnung.
  const answer = await chat({ system, text: "Prüfe die Vorlage.", images: [image] });
  if (answer.error) return answer;
  const persons = Number(field(answer.text, "PERSONS").match(/\d+/)?.[0] ?? 0);
  const yes = (name) => /ja|yes|true/i.test(field(answer.text, name));
  return {
    persons: Number.isFinite(persons) ? persons : 0,
    man: yes("MAN"),
    screenshot: yes("SCREENSHOT"),
    head: yes("HEAD"),
    framing: /detail/i.test(field(answer.text, "FRAMING")) ? "detail" : "wide",
    reason: field(answer.text, "REASON").slice(0, 60),
  };
}

// V17: Pose und Personen gegen die Vorlage prüfen.
export async function recreateCheck({ resultImage, templateImage, herImage = null, himImage = null, headMode = "as_in_template" }) {
  // X7: nur mit gefordertem Kopf wird head_visible geprüft.
  const head = Boolean(headMode) && headMode !== "as_in_template";
  const assertions = ["pose_match", "persons_match", ...(head ? ["head_visible"] : [])];
  const images = [resultImage, templateImage, ...(herImage ? [herImage] : []), ...(himImage ? [himImage] : [])];
  // X5: mit Kopf zählt die Pose samt Kamerarichtung, der Ausschnitt darf abweichen.
  const pose = head
    ? "pose_match: stimmen Pose und Kamerarichtung mit der Vorlage überein? Der Ausschnitt darf weiter sein als in der Vorlage."
    : "pose_match: stimmen Pose, Kamerawinkel, Ausschnitt und Position des Spielzeugs mit der Vorlage überein?";
  const headLine = head
    ? " head_visible: ist ein Kopf im Bild, natürlich zur Pose, Hals in der Achse der Wirbelsäule, nicht schwebend, richtige Proportionen zum Körper?"
    : "";
  const system = `Bild 1 ist das Ergebnis, Bild 2 ist die Vorlage${herImage ? ", Bild 3 ist ihre Referenz" : ""}${himImage ? ", das letzte Bild ist seine Referenz" : ""}. ${pose} persons_match: zeigen die Personen im Ergebnis die Gesichter und Körper der Referenzen und nicht die der Vorlage?${headLine} Antworte pro Punkt in einer Zeile mit OK oder FAIL und drei Wörtern Begründung.`;
  const answer = await chat({
    system,
    text: "Antworte für jeden Punkt in einer eigenen Zeile: <punkt>: OK oder FAIL, dann drei Wörter Begründung.",
    images,
  });
  if (answer.error) return answer;
  return parseFindings(answer.text, assertions);
}

// N12/N13: im Hintergrundmodus zählen nur zwei Punkte, verglichen mit dem Basisbild.
export async function backgroundOnlyCheck({ resultImage, baseImage, envImage = null }) {
  const assertions = ["subject_unchanged", "background_changed"];
  const images = [resultImage, baseImage, ...(envImage ? [envImage] : [])];
  const system = `Bild 1 ist das Ergebnis, Bild 2 ist das Basisbild${envImage ? ", Bild 3 ist das Umfeldbild" : ""}. Vergleiche mit dem Basisbild. Prüfe, ob Gesicht, Haare, Körper und Kleidung unverändert sind (subject_unchanged). Prüfe, ob der Hintergrund dem Umfeldbild entspricht und sich sichtbar verändert hat (background_changed). Antworte pro Punkt in einer Zeile mit OK oder FAIL und drei Wörtern Begründung.`;
  const answer = await chat({
    system,
    text: "Antworte für jeden Punkt in einer eigenen Zeile: <punkt>: OK oder FAIL, dann drei Wörter Begründung.",
    images,
  });
  if (answer.error) return answer;
  return parseFindings(answer.text, assertions);
}

export async function bodyCheck({ resultImage, identityImage }) {
  const answer = await chat({
    system: BODY_SYSTEM,
    text: "Bild 1 ist das Ergebnis, Bild 2 ist die Referenz.",
    images: [resultImage, identityImage],
  });
  if (answer.error) return answer;
  const verdict = answer.text.match(/VERDICT:\s*(same|unsure|different)/i)?.[1]?.toLowerCase() ?? "unsure";
  const score = Number(answer.text.match(/SCORE:\s*(\d{1,3})/i)?.[1] ?? 0);
  return { verdict, score: Math.min(100, score) };
}

// Compares a result against the identity reference and returns a verdict.
export async function faceCheck({ resultImage, identityImage }) {
  const answer = await chat({
    system: FACE_SYSTEM,
    text: "Bild 1 ist das Ergebnis, Bild 2 ist die Referenz.",
    images: [resultImage, identityImage],
  });
  if (answer.error) return answer;
  const verdict = answer.text.match(/VERDICT:\s*(same|unsure|different)/i)?.[1]?.toLowerCase() ?? "unsure";
  const score = Number(answer.text.match(/SCORE:\s*(\d{1,3})/i)?.[1] ?? 0);
  return { verdict, score: Math.min(100, score) };
}