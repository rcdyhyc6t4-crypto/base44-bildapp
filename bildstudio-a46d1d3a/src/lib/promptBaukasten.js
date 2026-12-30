// Zusammenbau von Prompt und Negativ
import {
  GRENZE, NEG_MAX, schneide, schneideListe,
  ORTE, HALTUNGEN, AKTE, haltungSatz, gesichtLage, quellenFuer,
  TIEFE_ANKER, TIEFE_TEXT, einfuhrSatz, fingerSatz, haendeText,
  TOYS, toySatz, CAMS, KAMERA_TEXT, FORMAT, formatFuer,
  gesichtSichtbar, gesichtPflicht, zeigbar, istEdge, moeglich, kameraNach,
  NEGEINZEL, NEGKOPF, NEGKUSS, NEGEINFUHR, NEGFINGER, NEGPENIS, NEGACHSE, NEGARM, NEGTOY, NEGDILDO,
  MOTIV_FEST,
} from "./promptBloecke.js";

export * from "./promptBloecke.js";

// wahl: { ort, haltung, akt, tiefe, loch, cam, quelle, hand, anzahl, toy, sieSet, erBild }

export const leereWahl = () => ({
  ort: null, haltung: null, akt: null, tiefe: 1, loch: "v", cam: "ich_koerper",
  quelle: 1, hand: "r", anzahl: 2, toy: null,
  sieSet: null, erBild: null,
});

export const refIds = (wahl) => {
  const ids = [];
  const sie = wahl?.sieSet?.ref_ids || [];
  for (const id of sie) if (id) ids.push(id);
  if (wahl?.erBild) ids.push(wahl.erBild);
  return [...new Set(ids)].filter(Boolean);
};

const sieKurz = (wahl) => (wahl?.sieSet?.label || "sie").trim();

export const refsText = (wahl) => {
  const teile = [
    "bodies and skin only from the reference images picked for this run, not from other photos",
    "one woman and one man inside the frame",
    "that same one man, nobody else stands behind her",
    "both shaved smooth, shaft, scrotum, pubis and vulva hairless",
  ];
  if (wahl?.akt === "solo") teile.push("only her body visible, he is only the camera");
  return teile.join(", ");
};

export const personenText = (wahl) => {
  const teile = [`die Frau ist ${sieKurz(wahl)}`, "beide nackt", "Haut mit Poren und kleinen Stellen"];
  if (wahl?.akt === "solo") teile.push("er nicht im Bild");
  return teile.join(", ");
};

const kontaktSatz = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (!a) return "";
  const teile = [a.text];
  if (wahl.akt === "penis_v" || wahl.akt === "penis_a" || wahl.akt === "anreiben") {
    teile.push(einfuhrSatz(wahl.akt === "anreiben" ? 0 : wahl.tiefe, wahl.loch));
  } else if (wahl.akt === "blasen") {
    teile.push(einfuhrSatz(1, "m"));
  } else if (wahl.akt === "toy_v" || wahl.akt === "toy_a") {
    teile.push(toySatz(wahl.toy));
    if (wahl.tiefe) teile.push(TIEFE_ANKER[wahl.tiefe] || "");
  } else if (wahl.akt.startsWith("fingern") || wahl.akt.startsWith("er_fingert")) {
    teile.push(fingerSatz({ wer: wahl.akt.startsWith("er_") ? "er" : "sie", hand: wahl.hand, loch: wahl.loch, anzahl: wahl.anzahl }));
  }
  return teile.filter(Boolean).join(", ");
};

export const buildPrompt = (wahl) => {
  const ort = ORTE.find((o) => o.id === wahl?.ort);
  const haltung = HALTUNGEN.find((h) => h.id === wahl?.haltung);
  const akt = AKTE.find((a) => a.id === wahl?.akt);
  const teile = [];

  teile.push(KAMERA_TEXT[wahl?.cam] || KAMERA_TEXT.ich_koerper);
  teile.push(FORMAT[formatFuer(wahl?.cam)]);
  if (ort) teile.push(ort.text);
  if (akt) teile.push(kontaktSatz(wahl));
  if (haltung) {
    teile.push(haltungSatz(haltung.id));
    if (haltung.einKoerper) teile.push(haltung.einKoerper);
    if (haltung.steht) teile.push("er steht aufrecht draussen, nur sein Becken und seine Haende reichen hinein, niemand liegt auf ihr");
  }

  const fingerAktiv = !!wahl?.akt && (wahl.akt.startsWith("fingern") || wahl.akt.startsWith("er_fingert"));
  teile.push(haendeText({ fingerAktiv, quelle: wahl?.quelle, erHand: wahl?.akt?.startsWith("er_fingert") ? "fingert" : null }));

  teile.push(refsText(wahl));
  teile.push(personenText(wahl));
  teile.push(MOTIV_FEST.join(", "));
  teile.push("secretly photographed, off-centre framing, slightly crooked");
  teile.push(`Gesicht: ${gesichtLage(wahl)}`);

  return schneide(teile.filter(Boolean).join(", "), GRENZE);
};

export const buildNeg = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const liste = [...NEGEINZEL];

  if (wahl?.akt === "neunundsechzig") liste.push(...NEGKOPF);
  if (a?.tiefe && wahl?.akt !== "anreiben") liste.push(...NEGEINFUHR);
  if (a && (a.id.startsWith("fingern") || a.id.startsWith("er_fingert"))) liste.push(...NEGFINGER);
  if (["neunundsechzig", "blasen", "lecken", "sie_an_ihm"].includes(wahl?.akt)) liste.push(...NEGKUSS);
  if (wahl?.akt === "toy_v" || wahl?.akt === "toy_a") liste.push(...NEGTOY, ...NEGDILDO);
  if (wahl?.akt !== "solo") liste.push(...NEGPENIS);
  liste.push(...NEGACHSE, ...NEGARM);

  liste.push(`format ${formatFuer(wahl?.cam)}`);
  if (wahl?.haltung && gesichtPflicht(wahl.haltung)) liste.push("no cropped face");
  if (!gesichtSichtbar(wahl?.cam, wahl?.haltung)) liste.push("no face filling the frame");
  if (wahl?.quelle === 1) liste.push("no visible phone", "no hand of a third person");
  if (wahl?.quelle === 2) liste.push("no hand holding the camera");
  if (wahl?.quelle === 3) liste.push("no arm from outside the frame");

  return schneideListe(liste, NEG_MAX).join(", ");
};

export const vorschauText = (wahl) => {
  const ort = ORTE.find((o) => o.id === wahl?.ort);
  const haltung = HALTUNGEN.find((h) => h.id === wahl?.haltung);
  const cam = CAMS.find((c) => c.id === wahl?.cam);
  const akt = AKTE.find((a) => a.id === wahl?.akt);
  const zeilen = [];
  zeilen.push(`Kamera: ${cam ? `${cam.gruppe} – ${cam.label}` : "offen"}`);
  zeilen.push(`Ort: ${ort?.label || "offen"}`);
  zeilen.push(`Stellung: ${haltung?.label || "offen"}`);
  zeilen.push(`Handlung: ${akt?.label || "offen"}`);
  if (akt?.tiefe && wahl?.akt !== "anreiben") zeilen.push(`Tiefe: ${TIEFE_TEXT[wahl?.tiefe] || "halb"}`);
  if (wahl?.akt === "toy_v" || wahl?.akt === "toy_a") zeilen.push(`Toy: ${TOYS.find((t) => t.id === wahl?.toy)?.label || "offen"}`);
  if (akt && (akt.id.startsWith("fingern") || akt.id.startsWith("er_fingert"))) {
    zeilen.push(`Finger: ${wahl?.anzahl}, ${wahl?.hand === "l" ? "linke" : "rechte"} Hand`);
  }
  zeilen.push(`Format: ${formatFuer(wahl?.cam)}`);
  zeilen.push(`Gesicht: ${gesichtLage(wahl)}`);
  if (wahl?.cam && wahl?.akt && istEdge(wahl.akt, wahl.cam)) zeilen.push("Grenzfall: Kontakt liegt knapp im Bild");
  return zeilen.join("\n");
};

export const fehltListe = (wahl) => {
  const fehlt = [];
  if (!wahl?.ort) fehlt.push("Ort");
  if (!wahl?.haltung) fehlt.push("Stellung");
  if (!wahl?.akt) fehlt.push("Handlung");
  if (!wahl?.sieSet) fehlt.push("Satz der Frau");
  if (wahl?.akt === "toy_v" || wahl?.akt === "toy_a") {
    if (!wahl?.toy) fehlt.push("Toy");
  }
  if (wahl?.akt && wahl?.cam && !zeigbar(wahl.akt, wahl.cam)) fehlt.push("passende Kamera");
  return fehlt;
};

export const pruefe = (wahl) => {
  const fehlt = fehltListe(wahl);
  return { ok: fehlt.length === 0, fehlt };
};

export const nachziehen = (wahl) => {
  const neu = { ...wahl };
  if (neu.haltung && neu.akt && !moeglich(neu.akt, neu.ort, neu.haltung, neu.quelle)) {
    const h = HALTUNGEN.find((x) => x.id === neu.haltung);
    if (!h) neu.haltung = null;
  }
  if (neu.akt) neu.cam = kameraNach(neu.akt, neu.cam, CAMS);
  const q = quellenFuer(neu);
  if (!q.includes(neu.quelle)) neu.quelle = q[0];
  return neu;
};
