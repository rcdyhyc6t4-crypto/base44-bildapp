import { checkPrompts } from "@/lib/server-fns";

// Vergleicht zwei Fassungen ohne Rücksicht auf Groß- und Kleinschreibung oder Satzzeichen.
const norm = (text) => String(text ?? "")
  .toLowerCase()
  .replace(/\s+/g, " ")
  .replace(/[.,;:]+$/, "")
  .trim();

// Vor dem Absenden: der fertige Prompt geht durch die Prüfung und wird ersetzt.
// `facts` sind Sätze aus der Auswahl (z. B. die Einführung): sie müssen im Text stehen.
export async function checkBeforeSend({ model, prompt, aspect = "auto", maxChars = 0, facts = [] }) {
  const checked = await checkPrompts({ data: { model, aspect, prompts: [prompt] } }).catch(() => null);
  const hit = checked?.items?.[0];
  if (!hit?.prompt) {
    return { prompt, problems: ["Die Prüfung hat nicht geantwortet. Der Prompt ging ungeprüft raus."] };
  }
  const problems = [...(hit.problems ?? [])];
  let final = hit.prompt;

  // Was die Auswahl sagt, gilt: fehlt der Satz, kommt er wieder dazu.
  const missing = facts.filter((fact) => fact && !norm(final).includes(norm(fact)));
  if (missing.length) {
    const patched = `${final} ${missing.join(" ")}`.trim();
    if (maxChars && patched.length > maxChars) {
      return {
        prompt,
        problems: [...problems, "Die Prüfung hat die gewählte Einführung verändert: es bleibt beim gebauten Prompt."],
      };
    }
    final = patched;
    problems.push("Die gewählte Einführung wurde wieder in den Prompt gesetzt.");
  }

  if (maxChars && final.length > maxChars) {
    return {
      prompt,
      problems: [...problems, "Die Prüfung hätte den Prompt verlängert: er ging in der gebauten Fassung raus."],
    };
  }
  return { prompt: final, problems };
}