// Eine Szene beginnt, egal was davor steht: "1.", "**01", "Szene 2:", "## Scene 3 —".
const LEAD = /^[\s>#*_~•·–—-]*/;
const LABEL = /^(?:szene|scene|prompt|bild|motiv|variante|variation|shot|teil|nr|no)[.:]?\s*/i;
const NUMBER = /^\(?(\d{1,3})/;
// Was zwischen Zahl und Text steht, ist keine Beschreibung.
const REST = /^[\s*_#]*[.)\]:,|–—-]?[\s*_#]*/;

// Gibt den Text hinter der Szenennummer zurück, oder null wenn die Zeile keine neue Szene beginnt.
const markerOf = (line) => {
  let rest = line.replace(LEAD, "");
  const label = rest.match(LABEL);
  if (label) rest = rest.slice(label[0].length);
  const number = rest.match(NUMBER);
  if (!number) return null;
  let after = rest.slice(number[0].length);
  // "1.5 cm" ist eine Maßangabe, keine Szene.
  if (/^[.,]\d/.test(after)) return null;
  // "Szene 1 von 5": die Anzahl gehört nicht zum Text.
  after = after.replace(/^\s*(?:von|of|aus)\s+\d{1,3}\b/i, "");
  // Ohne Bezeichnung braucht es ein Trennzeichen: "2 Frauen" ist keine neue Szene.
  const separated = /^[\s*_#]*[.)\]:,|–—-]/.test(after) || /^[*_#]+\s*\S/.test(after);
  const bare = /^[\s*_#]*$/.test(after);
  if (!label && !separated && !bare) return null;
  return after.replace(REST, "").replace(/^[\s*_#]+|[\s*_#]+$/g, "");
};

const titleOf = (body, index) => {
  const first = body.split("\n")[0].replace(/\s+/g, " ").trim();
  if (!first) return `Prompt ${index + 1}`;
  return first.length > 60 ? `${first.slice(0, 57)}…` : first;
};

// Viele Prompts auf einmal: erkannt wird jede Szenennummer in jeder Schreibweise.
// Ohne Nummern trennt eine Leerzeile oder eine Linie aus --- die Prompts.
export function splitPrompts(raw) {
  const text = String(raw ?? "").replace(/\r\n/g, "\n").trim();
  if (!text) return [];

  const lines = text.split("\n");
  const numbered = lines.some((line) => markerOf(line) !== null);
  const bodies = [];

  if (!numbered) {
    bodies.push(...text.split(/\n\s*(?:-{3,}|={3,})\s*\n|\n\s*\n/));
  } else {
    let current = null;
    for (const line of lines) {
      const rest = markerOf(line);
      if (rest !== null) {
        if (current) bodies.push(current.join("\n"));
        current = rest ? [rest] : [];
      } else if (current) {
        current.push(line);
      } else {
        current = [line];
      }
    }
    if (current) bodies.push(current.join("\n"));
    // Eine kurze Zeile mit Doppelpunkt vor der ersten Szene ist eine Überschrift, kein Prompt.
    if (bodies.length > 1 && /^[^\n]{0,120}:$/.test(bodies[0].trim())) bodies.shift();
  }

  return bodies
    .map((body) => body.replace(/^[-*•]\s+/, "").trim())
    .filter(Boolean)
    .map((body, index) => ({ title: titleOf(body, index), text: body }));
}

// Dieselbe Trennung, aber nur die Texte.
export const splitPromptTexts = (raw) => splitPrompts(raw).map((item) => item.text);