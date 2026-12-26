// src/lib/promptPruefer.js
// Prüft einen fertigen Prompt gegen die Wahl aus dem Baukasten.
// Grundsatz: nur ergänzen und sortieren, nie umformulieren.
// Gekürzt wird ausschließlich am Ende — erst Look, dann Schärfe, dann Extras.

import { ART, GRENZE, NEG_MAX, NEGREF, plan } from "@/lib/promptBaukasten";

const OHNE_PUNKT = (text) => text.replace(/[.\s]+$/, "");

const MARKE = /^(a man and a woman|a woman alone|a man alone)/i;
const NEGATIV = /(^|\n|\s-\s*)(negative|negativ)\s*:/i;

const TEILEN = (roh) => roh.replace(/\s+-\s*(?:Negative|Negativ)\s*:\s*/gi, "\n\nNegative: ");

export function pruefen(text, { art, tiefe, negativ } = {}) {
  const ergaenzt = [];
  let prompt = TEILEN(String(text ?? "")).trim();
  let neg = String(negativ ?? "").trim();

  // Ein Negativ, das im Prompt steht, wird abgetrennt.
  const treffer = prompt.match(NEGATIV);
  if (treffer && treffer.index > 0) {
    const ab = prompt.slice(treffer.index + treffer[0].length).trim();
    prompt = prompt.slice(0, treffer.index).trim();
    neg = [neg, ab].filter(Boolean).join(", ");
  }
  prompt = prompt.replace(/^(?:negative|negativ)\s*:\s*/i, "").trim();

  const artId = ART[art] ? art : "vag";
  const state = plan({ art: artId });
  const werkzeug = state.werkzeug;

  // Fehlender Identitätsblock wird vorangestellt, aber nur einmal.
  if (!MARKE.test(prompt)) {
    const block = state.art.personen === "her" ? "A woman alone." : "A man and a woman.";
    prompt = `${block}\n\n${prompt}`;
    ergaenzt.push("Identitätsblock vorangestellt.");
  }

  // Fehlender Tiefensatz wird wortwörtlich aus der Stufe gesetzt.
  const stufe = werkzeug.depths.find((entry) => entry[1] === tiefe) ?? werkzeug.depths[0] ?? null;
  const kern = stufe ? OHNE_PUNKT(stufe[2].replace("{L}", "")).toLowerCase() : "";
  if (stufe && kern && !prompt.toLowerCase().includes(kern.slice(0, 24))) {
    prompt = `${prompt}\n\n${OHNE_PUNKT(stufe[2].replace("{L}", state.pose.contact))}.`;
    ergaenzt.push(`Tiefenstufe „${stufe[0]}" ergänzt.`);
  }

  // Fehlender Anatomie-Block wird hinter den Tiefensatz gesetzt.
  const anat = stufe ? werkzeug.anat[stufe[1]] : werkzeug.anat[werkzeug.depthDefault];
  if (anat && !prompt.includes(OHNE_PUNKT(anat).slice(0, 40))) {
    prompt = `${prompt}\n\n${anat}`;
    ergaenzt.push("Anatomie-Block ergänzt.");
  }

  // Negativ: Werkzeug, Stellung und Grundblock, immer.
  neg = [neg, werkzeug.neg, state.pose.neg, NEGREF].filter(Boolean).join(", ");
  if (neg.length > NEG_MAX) neg = neg.slice(0, NEG_MAX).replace(/,\s*[^,]*$/, "");

  // Kürzen nur am Ende.
  const absaetze = prompt.split(/\n\n/).filter(Boolean);
  const stufen = ["light:", "focus", "amateur phone photo"];
  while (prompt.length > GRENZE && absaetze.length > 3) {
    const index = absaetze.findIndex((absatz) => stufen.some((wort) => absatz.toLowerCase().startsWith(wort)));
    absaetze.splice(index >= 0 ? index : absaetze.length - 1, 1);
    prompt = absaetze.join("\n\n");
    ergaenzt.push("Am Ende gekürzt.");
  }

  const hinweis = prompt.length > GRENZE
    ? `Der Prompt ist ${prompt.length} Zeichen lang, die Grenze liegt bei ${GRENZE}.`
    : "";

  return { prompt: prompt.trim(), negative: neg, ergaenzt: [...new Set(ergaenzt)], hinweis };
}
