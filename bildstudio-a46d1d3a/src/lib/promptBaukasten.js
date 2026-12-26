// src/lib/promptBaukasten.js
// Logik des Baukastens: Plan, Prompt, Negativ.
// Der Prompt wird aus Bausteinen zusammengesetzt, nie umformuliert.
// Reihenfolge: Personen, Pose, Tiefe, Winkel, Anatomie, Handlung, Look, Fokus, Extras.
// Was zur Pose nicht passt, wird gar nicht erst angeboten.

import { ART_ORDER, BLOECKE, STELLUNGEN } from "@/lib/promptBloecke";

export { ART_ORDER, STELLUNGEN };

export const ART = BLOECKE;

export const GRENZE = 1000;
export const NEG_MAX = 600;

// Negativ, das für alle Spielarten gilt.
export const NEGREF =
  "deformed hands, extra fingers, fused fingers, six fingers, warped face, different face, plastic skin, orange skin, waxy skin, over-smoothed skin, airbrushed, studio light, 3d render, cgi, cartoon, illustration, drawing, text, watermark, logo, blurry, low resolution, cropped limb";

export const QUELLEN = [
  { id: "him", label: "POV, er hält das Handy" },
  { id: "her", label: "Sie hält das Handy" },
  { id: "third", label: "Ein Dritter" },
];

// Kameras je Quelle. achse ordnet sie den Posenachsen zu, winkel beschreibt die Stellung
// zum Kontaktpunkt. Der Winkel ist der einzige Ort, an dem die Perspektive steht.
export const CAMS = {
  pov: {
    label: "POV, Blick von oben",
    quellen: ["him"],
    achse: "pov",
    winkel:
      "Camera at eye level of the person holding it, looking down along the bodies, the contact point running away from the lens and foreshortened, hips at the frame edge.",
  },
  front: {
    label: "Von vorn, Gesicht im Bild",
    quellen: ["her", "third"],
    achse: "front",
    winkel:
      "Camera in front of the bodies at hip height, faces toward the lens, the contact point low in the frame and partly hidden by the hips.",
  },
  side: {
    label: "Seitlich, Kontakt im Profil",
    quellen: ["third"],
    achse: "side",
    winkel:
      "Camera in profile to the bodies at hip height, the contact point seen from the side, the free length of the object visible, nothing foreshortened.",
  },
  behind: {
    label: "Von hinten, über die Hüfte",
    quellen: ["third"],
    achse: "behind",
    winkel:
      "Camera behind the standing or kneeling person, looking over the hip along the back, the contact point running away from the lens and foreshortened.",
  },
  macro: {
    label: "Makro, ganz nah",
    quellen: ["her", "third"],
    achse: "macro",
    winkel:
      "Camera very close on the contact point, frame filled by the two bodies, shallow angle, no face in frame.",
  },
};

export const REFS = ["nur sie", "sie und er", "nur er"];

export const FOCUS = [
  { id: "contact", label: "Kontaktpunkt" },
  { id: "face", label: "Gesicht" },
  { id: "body", label: "Körper" },
  { id: "both", label: "Kontakt und Gesicht" },
];

export const LOOKS = [
  { id: "phone", label: "Handy, vorhandenes Licht" },
  { id: "flash", label: "Handy mit Blitz" },
  { id: "window", label: "Fensterlicht, weich" },
  { id: "lamp", label: "Stehlampe, warm" },
  { id: "bath", label: "Badezimmerlicht" },
];

export const LEER = {
  art: "vag",
  werkzeug: "penis",
  quelle: "third",
  cam: "side",
  pose: "",
  tiefe: "",
  aktion: "",
  refs: 1,
  focus: "contact",
  look: "phone",
  extras: "",
};

// Erste Tiefenstufe des gewählten Werkzeugs.
export function startTiefe(artId, werkzeugId) {
  const art = ART[artId];
  if (!art) return "";
  const werkzeug = art.werkzeuge.find((entry) => entry.id === werkzeugId) ?? art.werkzeuge[0];
  return werkzeug?.depthDefault ?? werkzeug?.depths?.[0]?.[1] ?? "";
}

// Erstes Werkzeug der Spielart.
export function startWerkzeug(artId) {
  return ART[artId]?.werkzeuge?.[0]?.id ?? "";
}

// Erste Pose der Spielart.
export function startPose(artId) {
  return ART[artId]?.poses?.[0]?.id ?? "";
}

// Alle Handlungen, die zu Werkzeug, Stellung, Achsen und Personenzahl passen.
export function aktionenFuer(art, werkzeug, pose, refs) {
  const beide = refs !== 0;
  return (art?.actions ?? []).filter((aktion) => {
    if (aktion.braucht === "beide" && !beide) return false;
    if (aktion.werkzeuge && !aktion.werkzeuge.includes(werkzeug?.id)) return false;
    if (aktion.stellungen && !aktion.stellungen.includes(pose?.gruppe)) return false;
    if (aktion.cam && !aktion.cam.some((achse) => (pose?.axes ?? []).includes(achse))) return false;
    return true;
  });
}

export function leereWahl(artId) {
  const werkzeug = startWerkzeug(artId);
  return { ...LEER, art: artId, werkzeug, pose: startPose(artId), tiefe: startTiefe(artId, werkzeug) };
}

// Prüft eine Wahl und liefert alles, was der Prompt braucht.
export function plan(state) {
  const art = ART[state.art] ?? ART.vag;
  const werkzeug = art.werkzeuge.find((entry) => entry.id === state.werkzeug) ?? art.werkzeuge[0];
  const pose = art.poses.find((entry) => entry.id === state.pose) ?? art.poses[0];
  const refsWahl = art.personen === "her" ? 0 : (state.refs ?? 1);
  const aktionen = aktionenFuer(art, werkzeug, pose, refsWahl);
  const aktion = aktionen.find((entry) => entry.id === state.aktion) ?? aktionen[0] ?? null;
  const stufe = werkzeug.depths.find((entry) => entry[1] === state.tiefe) ?? werkzeug.depths[0] ?? null;

  // Belegte Hände nehmen POV, eine Handlung mit engem Winkel schneidet die Kameras mit.
  let achsen = pose.axes ?? ["side", "macro"];
  if (aktion?.hands) achsen = achsen.filter((achse) => achse !== "pov");
  if (aktion?.cam) achsen = achsen.filter((achse) => aktion.cam.includes(achse));

  const cams = Object.entries(CAMS)
    .filter(([, cam]) => achsen.includes(cam.achse))
    .filter(([, cam]) => cam.quellen.includes(state.quelle))
    .map(([id, cam]) => ({ id, ...cam }));
  const cam = cams.find((entry) => entry.id === state.cam) ?? cams[0] ?? null;

  const refs = art.personen === "her" ? [{ id: 0, label: "nur sie" }] : REFS.map((label, index) => ({ id: index, label }));

  const personen = art.personen === "her" || refsWahl === 0 ? "A woman alone." : "A man and a woman.";

  // Posen nach Stellung gruppiert, in fester Reihenfolge.
  const gruppen = STELLUNGEN
    .map((gruppe) => ({ gruppe, poses: art.poses.filter((entry) => entry.gruppe === gruppe) }))
    .filter((eintrag) => eintrag.poses.length > 0);

  return { art, werkzeug, pose, aktion, aktionen, stufe, cams, cam, refs, gruppen, refsWahl, personen };
}

// Übersicht: welche Pose welchen Winkel erlaubt, und was eine Handlung davon nimmt.
export function uebersicht(state) {
  return plan(state).gruppen.map((gruppe) => ({
    gruppe: gruppe.gruppe,
    poses: gruppe.poses.map((pose) => {
      const frei = pose.axes ?? [];
      const mitHand = frei.filter((achse) => achse !== "pov");
      return { id: pose.id, kurz: pose.text.split(",")[0], frei, mitHand };
    }),
  }));
}

const SATZ = (text) => (/[.!?]$/.test(text) ? text : `${text}.`);

export function buildPrompt(state) {
  const p = plan(state);
  const teile = [p.personen, SATZ(p.pose.text)];

  if (p.stufe) teile.push(SATZ(p.stufe[2].replace("{L}", p.pose.contact)));
  if (p.cam) teile.push(SATZ(p.cam.winkel));

  const anat = p.stufe ? p.werkzeug.anat[p.stufe[1]] : p.werkzeug.anat[p.werkzeug.depthDefault];
  if (anat) teile.push(anat);

  if (p.aktion) teile.push(SATZ(p.aktion.text));

  const look = LOOKS.find((entry) => entry.id === state.look);
  if (look) teile.push(`Light: ${look.label.toLowerCase()}, amateur phone photo, slight noise, no studio light.`);

  if (state.focus === "face") teile.push("Focus on her face, contact point softer.");
  else if (state.focus === "body") teile.push("Focus on the bodies, face softer.");
  else if (state.focus === "both") teile.push("Focus on contact point and face, both sharp.");

  if (state.extras?.trim()) teile.push(SATZ(state.extras.trim()));

  return teile.join("\n\n");
}

export function buildNegative(state) {
  const p = plan(state);
  const teile = [p.werkzeug.neg];
  if (p.pose.neg) teile.push(p.pose.neg);
  teile.push(NEGREF);
  if (p.art.personen === "her") teile.unshift("second person, second person's hand, penis inside her");
  if (state.cam === "macro") teile.push("full body, wide shot");
  if (state.focus === "face") teile.push("cropped face, head out of frame");

  let text = teile.filter(Boolean).join(", ");
  if (text.length > NEG_MAX) text = text.slice(0, NEG_MAX).replace(/,\s*[^,]*$/, "");
  return text;
}

// Kurzfassung für die Anzeige, ohne Anatomie.
export function kurz(state) {
  const p = plan(state);
  return [p.personen, p.pose.text, p.stufe?.[2], p.aktion?.text].filter(Boolean).join(" · ");
}
