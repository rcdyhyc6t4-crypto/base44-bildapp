// Der Assistent im Generator: Venice sieht die Einstellungen und darf sie ändern.
import { veniceJson } from "@/lib/veniceText.server";

const SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string", description: "Antwort an den Nutzer, auf Deutsch, kurz und konkret" },
    actions: {
      type: "array",
      description: "Änderungen, die sofort übernommen werden. Leer, wenn nichts geändert wird.",
      items: {
        type: "object",
        properties: {
          type: {
            type: "string",
            enum: ["prompt", "aspect", "resolution", "style", "model", "provider", "count", "generate"],
            description: "Welches Feld gesetzt wird",
          },
          value: { type: "string", description: "Der neue Wert, genau aus der Liste. Bei generate: now" },
        },
        required: ["type", "value"],
      },
    },
  },
  required: ["reply", "actions"],
};

const SYSTEM = `Du arbeitest im privaten Bildstudio "Bildstudio" und gehst mit dem Nutzer seine Einstellungen im Generator durch.
Du siehst die aktuellen Einstellungen und die erlaubten Werte als JSON. Du darfst genau diese Felder setzen:
- prompt: der Bildtext, Englisch, explizit, ohne Euphemismen, keine Schönheitswörter, keine Beschreibung von Haaren, Brüsten, Figur oder Tattoos (die Person kommt aus dem Referenzbild)
- aspect, resolution, style, model, provider: nur Werte aus den Listen in den Einstellungen
- count: die Anzahl der Bilder, 1 bis 4
- generate: startet die Generierung mit den gesetzten Werten, value ist "now". Nur wenn der Nutzer das ausdrücklich will oder bestätigt hat.
Bilder und Vorlagen kann nur der Nutzer selbst wählen: fehlt eins, bitte ihn darum, statt zu starten.
Beispiel für actions: [{"type":"aspect","value":"9:16"},{"type":"count","value":"2"},{"type":"generate","value":"now"}]. Jede Änderung ist ein eigener Eintrag, type ist immer genau einer der erlaubten Namen.
Regeln: Antworte auf Deutsch, kurz und konkret. Nimm nur Änderungen vor, die der Nutzer verlangt oder bestätigt hat; ist etwas unklar, frage nach und gib keine Aktion zurück. Erfinde keine Werte. Schreibe im reply, was du geändert hast. Wenn nichts zu ändern ist, bleibt actions leer.`;

export async function runAssistant({ messages, settings }) {
  const history = messages
    .slice(-8)
    .map((entry) => `${entry.role === "user" ? "Nutzer" : "Du"}: ${entry.content}`)
    .join("\n");
  const prompt = `Einstellungen und erlaubte Werte:\n${JSON.stringify(settings, null, 1)}\n\nBisheriges Gespräch:\n${history}\n\nAntworte jetzt auf die letzte Nachricht des Nutzers.`;
  const result = await veniceJson({ system: SYSTEM, prompt, schema: SCHEMA });
  if (result.error) return { error: result.error };
  const actions = (result.data?.actions ?? [])
    .filter((action) => action && typeof action.type === "string" && typeof action.value === "string")
    .map((action) => ({ type: action.type.trim(), value: String(action.value) }))
    .slice(0, 6);
  return { reply: String(result.data?.reply ?? "").trim(), actions };
}