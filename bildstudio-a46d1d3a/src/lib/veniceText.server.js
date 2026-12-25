// Textprüfung über Venice statt über die Base44-Integration: das spart Base44-Credits.
import { secrets } from "base44:runtime";
import { veniceModels, venicePost } from "@/lib/veniceApi.server";

// Ein Cache je Funktionsinstanz; ein eigenes Modell gewinnt gegen die Rangliste.
let cachedText = null;

// Ein Denkmodell verbrennt das Token-Budget, bevor es antwortet: erst die anderen.
const preferred = (id) => (/uncensored/i.test(id) ? 0 : /qwen|mistral|llama|gemma/i.test(id) ? 1 : 2);

async function textModels() {
  const override = secrets.get("TEXT_MODEL")?.trim();
  if (override) return { ids: [override] };
  if (cachedText) return { ids: cachedText };
  const { models, error } = await veniceModels("text");
  if (error) return { error };
  const ids = (models ?? [])
    .map((entry) => ({ id: entry.id, thinking: entry.model_spec?.capabilities?.supportsReasoning === true ? 1 : 0 }))
    .sort((a, b) => (a.thinking - b.thinking) || (preferred(a.id) - preferred(b.id)))
    .map((entry) => entry.id)
    .slice(0, 3);
  if (!ids.length) return { error: "Venice meldet gerade kein Textmodell." };
  cachedText = ids;
  return { ids };
}

const clean = (value) => String(value ?? "").replace(/```[a-z]*/gi, "").trim();

// Modelle schmücken JSON gern mit Text: das erste vollständige Objekt zählt.
const parseJson = (text) => {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    const hit = text.match(/\{[\s\S]*\}/);
    if (!hit) return null;
    try {
      return JSON.parse(hit[0]);
    } catch {
      return null;
    }
  }
};

// Eine Antwort nach Schema, als Objekt. { data } oder { error }.
export async function veniceJson({ system, prompt, schema }) {
  const { ids, error } = await textModels();
  if (error) return { error };
  const instruction = `${prompt}\n\nAntworte ausschließlich mit einem JSON-Objekt nach diesem Schema:\n${JSON.stringify(schema)}`;
  let last = null;
  for (const id of ids) {
    const result = await venicePost("/chat/completions", {
      model: id,
      temperature: 0.3,
      max_tokens: 2000,
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: system }, { role: "user", content: instruction }],
    });
    if (!result.response) {
      last = result.error;
      continue;
    }
    const body = await result.response.json().catch(() => null);
    const raw = body?.choices?.[0]?.message?.content;
    const data = parseJson(clean(Array.isArray(raw) ? raw.map((part) => part?.text ?? "").join(" ") : raw));
    if (data) return { data, model: id };
    last = "Das Modell hat kein JSON geliefert.";
  }
  return { error: last ?? "Venice hat nicht geantwortet." };
}