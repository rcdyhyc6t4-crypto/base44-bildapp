// src/lib/promptPruefer.js
// Prüft einen fertigen Prompt gegen die Wahl aus dem Baukasten.
// Grundsatz: nur ergänzen und sortieren, nie umformulieren.
// Gekürzt wird ausschließlich am Ende — erst Zusatz, dann Licht, dann Miene.

import {
  ART, GRENZE, NEG_MAX, bereinige, buildNegative, buildPrompt, leereWahl,
} from "@/lib/promptBaukasten";

const FORBIDDEN = [
  "photorealistic", "8k", "cinematic", "hyperdetailed", "explosive", "massive",
  "fountain", "jet", "spray", "gush", "huge load", "thick white", "bokeh",
  "studio light", "shallow depth of field",
];

const MARKE = /^(amateur photo|a man and a woman|a woman alone|a man alone)/i;
const NEGATIV = /(^|\n|\s-\s*)(negative|negativ)\s*:/i;

// Woran eine Handlung im Text zu erkennen ist, wenn keine mitgegeben wurde.
const SPUREN = [
  ["anal_ihm", /\bhis anus\b|\brimmi?ng\b|\bharness\b|\bstrap-on\b/i],
  ["doggy", /\bfrom behind\b|\ball fours\b|\bbehind her\b/i],
  ["oral", /\bblowjob\b|\bin her mouth\b|\bher lips\b.{0,30}\bshaft\b/i],
  ["lecken", /\bcunnilingus\b|\bhis tongue\b.{0,30}\bvulva\b|\bmouth on her\b/i],
  ["fingern", /\bhis fingers\b.{0,30}\binside\b|\bfingering\b/i],
  ["dildo", /\bdildo\b|\btoy\b/i],
  ["reiten", /\briding\b|\bsits on him\b|\bon top of him\b/i],
  ["anal", /\banal\b|\banus\b/i],
  ["hand", /\bhandjob\b|\bher fist\b|\bfist around\b/i],
  ["brueste", /\btitfuck\b|\bbetween her breasts\b/i],
  ["schenkel", /\bthighjob\b|\bbetween her thighs\b/i],
  ["solo", /\bshe masturbates\b|\bher own (hand|fingers)\b/i],
  ["vag", /\bvulva\b|\bmissionary\b|\bvagina\b|\benters her\b/i],
];

// Rang für die Sortierung. Alles, was hier nicht steht, landet vor dem Licht.
const RAENGE = [
  [/^amateur photo/i, 1],
  [/^(exactly one woman|one woman and one man|one woman and two men|one man in frame)/i, 2],
  [/^action:/i, 3],
  [/^tool:/i, 4],
  [/^place:/i, 5],
  [/^depth:/i, 6],
  [/^(restraint:|his hand:)/i, 7],
  [/^(squirt|cum|squirt and cum)/i, 8],
  [/^camera:/i, 9],
  [/^framing:/i, 10],
  [/^(her face and what her hands do|both faces inside|her face inside|his face inside)/i, 11],
  [/^secretly photographed/i, 12],
  [/^her face:/i, 13],
  [/^clothing:/i, 14],
  [/^light:/i, 16],
  [/^critical geometry/i, 18],
];

const rang = (satz) => RAENGE.find(([muster]) => muster.test(satz))?.[1] ?? 15;

const OHNE_PUNKT = (text) => String(text).replace(/[.\s]+$/, "");

// Sätze zerlegen, ohne Punktketten zu zerreissen.
function zerlegen(text) {
  return text
    .replace(/\.\.+/g, ".")
    .split(/(?<=\.)\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const KERN = (satz) => OHNE_PUNKT(satz).toLowerCase().slice(0, 30);

export function pruefen(text, { art, tiefe, negativ } = {}) {
  const ergaenzt = [];
  let roh = String(text ?? "").trim();
  let neg = String(negativ ?? "").trim();

  // Ein Negativ, das im Prompt steht, wird abgetrennt.
  const treffer = roh.match(NEGATIV);
  if (treffer && treffer.index > 0) {
    const ab = roh.slice(treffer.index + treffer[0].length).trim();
    roh = roh.slice(0, treffer.index).trim();
    neg = [neg, ab].filter(Boolean).join(", ");
  }
  roh = roh.replace(/^(?:negative|negativ)\s*:\s*/i, "").trim();

  // Handlung bestimmen: mitgegeben oder aus dem Text gelesen.
  const erkannt = SPUREN.find(([, muster]) => muster.test(roh))?.[0] ?? "vag";
  const artId = ART[art] ? art : erkannt;

  // Aus der Handlung eine vollständige, aufgeräumte Wahl bauen.
  const wahl = bereinige({ ...leereWahl(), art: artId, tiefe: typeof tiefe === "number" ? tiefe : null });
  const ziel = buildPrompt(wahl);
  const zielSaetze = zerlegen(ziel);

  // Vorhandene Sätze übernehmen, Verbotenes rauswerfen.
  const vorhanden = zerlegen(roh);
  const behalten = [];
  for (const satz of vorhanden) {
    let sauber = satz;
    for (const wort of FORBIDDEN) {
      const re = new RegExp(`\\b${wort}\\b,?\\s*`, "gi");
      if (re.test(sauber)) {
        sauber = sauber.replace(re, "").replace(/\s{2,}/g, " ").trim();
        ergaenzt.push(`„${wort}" entfernt.`);
      }
    }
    if (sauber) behalten.push(sauber);
  }

  // Was fehlt, wird wortwörtlich aus der Wahl ergänzt.
  const vorhandenKern = behalten.map(KERN);
  const teile = [];
  for (const satz of zielSaetze) {
    const kern = KERN(satz);
    if (vorhandenKern.some((k) => k === kern || k.includes(kern) || kern.includes(k))) {
      teile.push(satz);
    } else {
      teile.push(satz);
      if (rang(satz) <= 13) ergaenzt.push(`Ergänzt: ${satz.slice(0, 50)}…`);
    }
  }

  // Eigene Sätze des Nutzers dazwischen, ohne Doppel.
  const zielKern = zielSaetze.map(KERN);
  for (const satz of behalten) {
    if (!zielKern.some((k) => k === KERN(satz))) teile.push(satz);
  }

  // Nach fester Reihenfolge sortieren, gleiche Ränge bleiben in ihrer Folge.
  const sortiert = teile
    .map((satz, i) => ({ satz, i, r: rang(satz) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((e) => e.satz);

  // Doppelte raus, Reihenfolge halten.
  const gesehen = new Set();
  let prompt = sortiert
    .filter((satz) => {
      const k = KERN(satz);
      if (gesehen.has(k)) return false;
      gesehen.add(k);
      return true;
    })
    .join(" ");

  if (!MARKE.test(prompt)) {
    const kopf = wahl.art === "solo" ? "A woman alone." : "A man and a woman.";
    prompt = `${kopf} ${prompt}`;
    ergaenzt.push("Kopfzeile vorangestellt.");
  }

  // Negativ vollständig aus der Wahl, das mitgegebene bleibt erhalten.
  const eigenes = buildNegative(wahl);
  neg = [neg, eigenes].filter(Boolean).join(", ").replace(/(,\s*){2,}/g, ", ");
  if (neg.length > NEG_MAX) neg = neg.slice(0, NEG_MAX).replace(/,\s*[^,]*$/, "");

  // Kürzen ausschließlich am Ende, nie die Geometrie.
  const liste = zerlegen(prompt);
  const entbehrlich = () => {
    for (let i = liste.length - 1; i >= 0; i -= 1) {
      const r = rang(liste[i]);
      if (r === 16 || r === 15) return i;
    }
    return -1;
  };
  while (liste.join(" ").length > GRENZE) {
    const i = entbehrlich();
    if (i < 0) break;
    liste.splice(i, 1);
    ergaenzt.push("Am Ende gekürzt.");
  }

  prompt = liste.join(" ").trim();
  if (prompt.length > GRENZE) {
    prompt = prompt.slice(0, GRENZE).trimEnd();
    ergaenzt.push("Hart auf die Grenze geschnitten.");
  }

  const hinweis = prompt.length > GRENZE - 80
    ? `Der Prompt ist ${prompt.length} Zeichen lang, die Grenze liegt bei ${GRENZE}.`
    : "";

  return {
    prompt: prompt.endsWith(".") ? prompt : `${prompt}.`,
    negative: neg,
    ergaenzt: [...new Set(ergaenzt)],
    hinweis,
  };
}

export function nurNegativ(text, wahl) {
  return pruefen(text, wahl).negative;
}