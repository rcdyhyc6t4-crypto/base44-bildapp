// Logische Fragen für "Etwas entfernen": erst was weg soll, dann womit die Lücke gefüllt wird.
export const SUBJECTS = [
  { id: "object", label: "Gegenstand", en: "object", fills: ["background", "surface", "skin"] },
  { id: "person", label: "Person", en: "person", fills: ["background"] },
  { id: "text", label: "Text oder Schrift", en: "text and lettering", fills: ["background", "surface", "fabric", "skin"] },
  { id: "stain", label: "Fleck", en: "stain", fills: ["skin", "fabric", "background"] },
  { id: "body", label: "Makel oder Körperteil", en: "small mark on the skin", fills: ["skin"] },
  { id: "other", label: "Etwas anderes", en: "detail", fills: ["background", "skin", "fabric", "surface"] },
];

export const FILLS = {
  background: { label: "Passend zum Hintergrund", en: "Fill the gap with the surrounding background, matching texture, color and light" },
  surface: { label: "Wand oder Boden", en: "Fill the gap with the surrounding wall or floor" },
  skin: { label: "Haut", en: "Fill the gap with natural skin, same tone and texture" },
  fabric: { label: "Stoff oder Kleidung", en: "Fill the gap with the surrounding fabric, same weave and folds" },
};

export const SCOPES = [
  { id: "exact", label: "Nur die markierte Stelle", en: "Change only the marked area" },
  { id: "wide", label: "Mit etwas Umfeld", en: "Blend the area into its surroundings so no edge stays visible" },
];

export const subjectOf = (id) => SUBJECTS.find((entry) => entry.id === id) ?? SUBJECTS[0];

// Wo der Gegenstand steckt: das entscheidet, wie die Stelle danach aussieht.
export const SPOTS = [
  { id: "none", label: "Nicht im Körper", en: "" },
  { id: "vagina", label: "In ihrer Vagina", en: " It sits inside her vagina, the opening closes naturally once it is gone.", inside: true },
  { id: "anus", label: "In ihrem Anus", en: " It sits inside her anus, the opening closes naturally once it is gone.", inside: true },
  { id: "mouth", label: "In ihrem Mund", en: " It sits in her mouth, her lips close naturally once it is gone.", inside: true },
  { id: "marked", label: "Stelle selbst markieren", en: "", inside: true },
];

export const spotOf = (id) => SPOTS.find((entry) => entry.id === id) ?? SPOTS[0];

// Ob eine Hand es hält: die Hand bleibt, nur der Gegenstand ist weg.
export const HOLDS = [
  { id: "free", label: "Liegt frei", en: "" },
  { id: "held", label: "Wird gehalten", en: " The hand that held it stays in the same place, now empty." },
];

export const holdOf = (id) => HOLDS.find((entry) => entry.id === id) ?? HOLDS[0];

// Wie tief es steckt: so viel verschwindet.
export const depthTextOf = (cm) => (Number(cm) > 0 ? ` It sits about ${Number(cm)} cm inside, that much disappears.` : "");

// Nur die Füllungen, die zu dem passen, was entfernt wird.
export const fillOptionsOf = (subjectId) => subjectOf(subjectId).fills
  .map((id) => ({ id, ...FILLS[id] }));

export function buildRemovePrompt({ subjectId, fillId, scopeId, detail, spotId, depth, held }) {
  const subject = subjectOf(subjectId);
  const fill = FILLS[fillId] ?? FILLS[subject.fills[0]];
  const scope = SCOPES.find((entry) => entry.id === scopeId) ?? SCOPES[0];
  const detailText = detail?.trim() ? ` What goes: ${detail.trim()}.` : "";
  // Wo es steckt, wie tief und ob eine Hand es hält: das gehört zum Entfernen.
  const spot = spotOf(spotId);
  const deep = spot.inside ? depthTextOf(depth) : "";
  const hand = held ? holdOf("held").en : "";
  return `Remove the ${subject.en} inside the marked area completely.${detailText}${spot.en}${deep}${hand} ${fill.en}. ${scope.en}. Keep everything else exactly as it is: same person, same face, same pose, same light, same colors, no new objects, no text, no watermark.`;
}