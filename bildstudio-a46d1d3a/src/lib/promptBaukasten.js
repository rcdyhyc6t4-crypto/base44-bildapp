// promptBaukasten.js
import {
  ART, ANSCHNITT, ANSCHNITT_NEG, ANSCHNITT_TEXT, AUFNAHME, BILD, CAMS, EN, ENG,
  FERN_CAMERAS, FESSELN, FLUESSIG, GESICHT, GRENZE, HAENDE, HANDFESSELN, KAMERA_MAP,
  KLEIDUNG, KOERPER, LEER, LOOKS, NEG_MAX, NEGACHSE, NEGDILDO, NEGFERN,
  NEGFLUID, NEGHEIMLICH, NEGPENIS, NEGPOV, NEGREF, OHNE_FERN, ORTE, POV_ACHSEN,
  QUELLEN, SELF_CAMERAS, SOURCE_CAMERAS, STUHL, TIE, VON_OBEN, WEIT_CAMS,
  WEIT_FERN, WINKEL, ART_ORDER,
} from "./promptBloecke";

export * from "./promptBloecke";

const LEER_ART = { label: "", werkzeuge: null, stellungen: [], tiefe: [], neg: [], ziel: "her opening" };

const ART_SAFE = new Proxy(ART, {
  get(ziel, key) {
    if (typeof key === "symbol") return undefined;
    return key in ziel ? ziel[key] : LEER_ART;
  },
});

export { ART_SAFE as ART };

// Von oben verdeckt nur der eigene Körper. Bei allem, was oben vor dem Gesicht
// passiert, liegt nichts davor, dort bleibt die erste Stufe wählbar.
const SPUERBAR = [
  "vag", "reiten", "doggy", "anal", "stehen_bett", "zwei_maenner",
  "anal_ihm", "anal_ihr",
];
const EINDRINGT = ["vag", "reiten", "doggy", "anal", "stehen_bett", "zwei_maenner"];
const MIT_PENIS = [
  "vag", "reiten", "doggy", "anal", "hand", "oral", "brueste", "schenkel",
  "stehen_bett", "zwei_maenner",
];
const MIT_TOY = ["dildo", "solo"];

// Was bei einer Aufnahme von oben das Motiv ist. Jede Gruppe hat ihre eigene
// Bildfassung, damit das Motiv im Bild bleibt und das Gesicht oben steht.
const MOTIV = {
  schaft: ["oral", "hand", "brueste", "schenkel"],
  zunge: ["lecken", "anal_ihr"],
  finger: ["fingern"],
  toy: ["dildo", "solo"],
};

function motivVon(art) {
  if (!art) return null;
  for (const [gruppe, liste] of Object.entries(MOTIV)) {
    if (liste.includes(art)) return gruppe;
  }
  return null;
}

// Diese neun Fehlerbilder stehen immer vorn im Negativ.
export const NEG_BASIS = [
  "wrong perspective",
  "eye-level shot",
  "side by side",
  "reversed roles",
  "merged limbs",
  "extra limbs",
  "floating",
  "occlusion failure",
  "next to instead of inside",
];

// Der Sperrtext hängt am Werkzeug, nicht an der Handlung.
const LOCK = {
  penis: "Von oben liegt sein Körper davor, die Eichel ist nicht zu sehen.",
  finger: "Von oben liegt die Hand im Weg, die Fingerkuppe ist nicht zu sehen.",
  dildo: "Von oben liegt der Körper davor, die Toy-Spitze ist nicht zu sehen.",
  zunge: "Von oben liegt der Kopf im Weg, die Zungenspitze ist nicht zu sehen.",
  hand: "Von oben liegt sein Bauch davor, die Faust ist nicht zu sehen.",
  brust: "Von oben liegt sein Bauch davor, der Schaft ist nicht zu sehen.",
  schenkel: "Von oben liegen ihre Schenkel davor, der Schaft ist nicht zu sehen.",
};

function en(wert) {
  if (!wert) return "";
  return EN[wert] ?? String(wert).toLowerCase();
}

export function leereWahl() {
  return { ...LEER, prompt: "", negativ: "" };
}

export function kurz(text, max = 90) {
  if (!text) return "";
  const s = String(text);
  return s.length > max ? s.slice(0, max - 1).trimEnd() + "…" : s;
}

function artVon(wahl) {
  if (!wahl) return null;
  if (typeof wahl === "string") return ART[wahl] ?? null;
  return wahl.art ? ART[wahl.art] ?? null : null;
}

function poseVon(wahl) {
  const art = artVon(wahl);
  if (!art) return null;
  const liste = wahl?.werkzeug ? art[wahl.werkzeug]?.stellungen : art.stellungen;
  if (!liste) return null;
  return liste.find((p) => p.id === wahl.stellung) ?? null;
}

function allePosen(art) {
  if (!art) return [];
  if (art.werkzeuge) return art.werkzeuge.flatMap((w) => art[w]?.stellungen ?? []);
  return art.stellungen ?? [];
}

// Hält jemand anderes das Handy, kann dein Kopf im Bild sein. Hältst du es
// selbst, nie.
function seinImBild(wahl) {
  return (wahl?.quelle ?? 0) !== 0;
}

// Gesichtspflicht sitzt an der Stellung, nicht an der Handlung. Makro zählt
// nicht, dort ist der Kontakt das Motiv.
function gesichtPflicht(wahl) {
  return Boolean(poseVon(wahl)?.gesicht) && wahl?.kamera !== "macro";
}

// Ist ein Mann im Bild? Dann gehören Körperbezug und Rasur in den Prompt.
function mannImBild(wahl) {
  const b = bildSatz(wahl);
  if (!b) return false;
  return b.sein || [1, 2, 3].includes(b.refs);
}

// Ist ihre Vulva im Bild? Dann gehört ihre Rasur dazu.
function vulvaImBild(wahl) {
  const b = bildSatz(wahl);
  if (!b) return false;
  return ["ganz", "kontakt"].includes(anschnittId(wahl)) && b.refs !== 3;
}

function koerperSatz(wahl) {
  const mann = mannImBild(wahl);
  const vulva = vulvaImBild(wahl);
  if (!mann && !vulva) return "";
  if (mann && vulva) {
    return "bodies and skin from the references, both shaved smooth, shaft, scrotum, pubis and vulva hairless";
  }
  if (mann) return "body and skin from the reference, both shaved smooth, shaft, scrotum and pubis hairless";
  return "body and skin from the reference, shaved smooth, vulva hairless";
}

function haendeBelegt(wahl) {
  if (wahl?.fesseln && wahl.fesseln !== "keine") return true;
  if (wahl?.haende && HANDFESSELN.includes(wahl.haende)) return true;
  return (poseVon(wahl)?.haende ?? 0) >= 2;
}

function tiefenListe(wahl) {
  const art = artVon(wahl);
  if (!art) return [];
  if (wahl?.werkzeug) return art[wahl.werkzeug]?.tiefe ?? [];
  return poseVon(wahl)?.tiefe ?? art.tiefe ?? [];
}

function zielVon(wahl) {
  const art = artVon(wahl);
  const pose = poseVon(wahl);
  if (!art) return "her opening";
  if (wahl?.werkzeug && art?.[wahl.werkzeug]?.ziel) return art[wahl.werkzeug].ziel;
  return pose?.ziel ?? art.ziel ?? "her opening";
}

function mitZiel(satz, wahl) {
  return String(satz ?? "").replace(/\{Z\}/g, zielVon(wahl));
}

function stufeIndex(wahl) {
  return wahl?.tiefe ?? startTiefe(wahl);
}

function bildSatz(wahl) {
  return BILD.find((b) => b.id === wahl?.bild) ?? null;
}

function gesichtSatz(wahl) {
  return GESICHT.find((g) => g.id === wahl?.gesicht) ?? null;
}

function anschnittId(wahl) {
  return wahl?.anschnitt ?? bildSatz(wahl)?.crop ?? "ganz";
}

function werkzeugArt(wahl) {
  const a = wahl?.art;
  if (["vag", "reiten", "doggy", "anal", "stehen_bett", "zwei_maenner"].includes(a)) return "penis";
  if (a === "hand") return "hand";
  if (a === "brueste") return "brust";
  if (a === "schenkel") return "schenkel";
  if (a === "lecken" || a === "anal_ihr") return "zunge";
  if (a === "fingern") return "finger";
  if (a === "dildo") return "dildo";
  if (a === "solo") return wahl?.werkzeug === "toy" ? "dildo" : "finger";
  if (a === "anal_ihm") {
    if (["toy", "strap"].includes(wahl?.werkzeug)) return "dildo";
    return wahl?.werkzeug === "zunge" ? "zunge" : "finger";
  }
  return "penis";
}

// ---------- Stufen ----------

export function aktionenFuer() {
  return ART_ORDER.filter((id) => ART[id]);
}

export function werkzeugeFuer(wahl) {
  return artVon(wahl)?.werkzeuge ?? null;
}

export function posesFuer(wahl) {
  const art = artVon(wahl);
  if (!art) return [];
  const liste = art.werkzeuge
    ? wahl.werkzeug
      ? art[wahl.werkzeug]?.stellungen ?? []
      : []
    : art.stellungen ?? [];
  if (!wahl.ort) return liste;
  return liste.filter((p) => (p.orte ?? []).includes(wahl.ort));
}

export function orteFuer(wahl) {
  const art = artVon(wahl);
  if (!art) return ORTE;
  const posen = art.werkzeuge
    ? wahl.werkzeug
      ? art[wahl.werkzeug]?.stellungen ?? []
      : allePosen(art)
    : art.stellungen ?? [];
  const moeglich = new Set(posen.flatMap((p) => p.orte ?? []));
  return ORTE.filter((o) => moeglich.has(o));
}

export function bildFuer(wahl) {
  const art = artVon(wahl);
  if (!art) return [];
  const pflicht = gesichtPflicht(wahl);
  const eigener = Boolean(wahl?.anschnitt);
  return BILD.filter((b) => {
    if (art.personen && !art.personen.includes(b.refs)) return false;
    if (b.sein && !seinImBild(wahl)) return false;
    if (pflicht && !b.ihr) return false;
    if (eigener) return true;
    if (wahl?.kamera === "macro" && b.crop !== "kontakt") return false;
    if (wahl?.kamera && WEIT_CAMS.includes(wahl.kamera) && b.crop === "kontakt") return false;
    return true;
  });
}

export function anschnittFuer(wahl) {
  const b = bildSatz(wahl);
  const pflicht = gesichtPflicht(wahl);
  const eng = ["kontakt", "gesicht"];
  return ANSCHNITT.filter((a) => {
    if (pflicht && !["ganz", "oberkoerper"].includes(a.id)) return false;
    if (a.id === "kontakt" && b && (b.crop === "kontakt" || b.ihr)) return false;
    if (a.id === "gesicht" && b && !b.ihr) return false;
    if (wahl?.kamera === "macro" && !eng.includes(a.id)) return false;
    return true;
  });
}

export function fesselnFuer(wahl) {
  return FESSELN.filter((f) => {
    if (f === "ans Bett") return Boolean(wahl?.ort) && TIE.includes(wahl.ort);
    if (f === "an den Stuhl") return Boolean(wahl?.ort) && STUHL.includes(wahl.ort);
    return true;
  });
}

export function winkelFuer() {
  return WINKEL;
}

export function koerperFuer() {
  return KOERPER;
}

export function gesichtFuer(wahl) {
  const b = bildSatz(wahl);
  if (!b || !b.ihr) return [];
  if (wahl?.kamera === "macro") return [];
  if (wahl?.aufnahme === "heimlich") {
    return GESICHT.filter((g) => g.id !== "kamera" && g.id !== "kamera_stoehnt");
  }
  return GESICHT;
}

export function haendeFuer(wahl) {
  if (wahl?.fesseln && wahl.fesseln !== "keine") return ["frei"];
  const belegt = poseVon(wahl)?.haende ?? 0;
  if (belegt >= 2) return ["frei"];
  return belegt >= 1 ? HAENDE.filter((h) => h !== "frei") : HAENDE;
}

export function quellenFuer(wahl) {
  if (wahl?.ort && OHNE_FERN.includes(wahl.ort)) return [0, 1];
  if (wahl?.ort && ENG.includes(wahl.ort)) return [0, 1];
  return [0, 1, 2];
}

function fernKameras(wahl) {
  const pose = poseVon(wahl);
  if (!pose) return [];
  const roh = [...new Set((pose.axes ?? []).map((a) => KAMERA_MAP[a]).filter((a) => a && FERN_CAMERAS.includes(a)))];
  if (roh.length) return roh;
  const weit = (pose.axes ?? []).some((a) => ["oben", "seitlich", "vorn", "hinten"].includes(a));
  return weit ? [...FERN_CAMERAS] : FERN_CAMERAS.filter((c) => !WEIT_FERN.includes(c));
}

export function kamerasFuer(wahl) {
  const pose = poseVon(wahl);
  if (!pose) return [];
  const q = quellenFuer(wahl).includes(wahl?.quelle ?? 0) ? wahl?.quelle ?? 0 : 0;
  const alle = wahl?.winkel === "alle";

  if (q === 2) {
    let fern = fernKameras(wahl);
    if (alle) fern = [...FERN_CAMERAS];
    if (wahl?.tiefe === 0 && SPUERBAR.includes(wahl?.art)) {
      fern = fern.filter((a) => !VON_OBEN.includes(a));
    }
    return fern;
  }

  const erlaubt = SOURCE_CAMERAS[q] ?? SELF_CAMERAS;
  const roh = (pose.axes ?? []).map((a) => KAMERA_MAP[a]).filter(Boolean);
  let list = [...new Set(roh)].filter((a) => erlaubt.includes(a));
  if (alle) list = [...list, ...erlaubt.filter((a) => !list.includes(a))];
  if (haendeBelegt(wahl)) list = list.filter((a) => !POV_ACHSEN.includes(a));
  if (wahl?.tiefe === 0 && SPUERBAR.includes(wahl?.art)) {
    list = list.filter((a) => !VON_OBEN.includes(a));
  }
  return list;
}

export function tiefeFuer(wahl) {
  const vonOben = VON_OBEN.includes(wahl?.kamera) && SPUERBAR.includes(wahl?.art);
  const text = LOCK[werkzeugArt(wahl)] ?? LOCK.penis;
  return tiefenListe(wahl).map((stufe, index) => ({
    index,
    label: stufe[0],
    gesperrt: vonOben && index === 0 ? text : null,
  }));
}

export function kleidungFuer() {
  return KLEIDUNG;
}

export function fluessigFuer(wahl) {
  const b = bildSatz(wahl);
  const crop = anschnittId(wahl);
  const vulva = Boolean(b) && (crop === "ganz" || crop === "kontakt") && b.refs !== 3;
  const penis = MIT_PENIS.includes(wahl?.art);
  if (!vulva && !penis) return ["kein"];
  if (!vulva) return FLUESSIG.filter((f) => !f.startsWith("Squirt") && f !== "beides, wenig");
  if (!penis) return FLUESSIG.filter((f) => !f.startsWith("Sperma") && f !== "beides, wenig");
  return FLUESSIG;
}

export function aufnahmeFuer(wahl) {
  return bildSatz(wahl)?.ihr ? AUFNAHME : ["normal", "heimlich"];
}

export function lookFuer(wahl) {
  let list = LOOKS;
  if (wahl?.fluessigkeit && wahl.fluessigkeit !== "kein") list = list.filter((l) => l !== "Blitz");
  if (wahl?.ort === "Dusche") list = list.filter((l) => l !== "Blitz");
  return list;
}

export function startTiefe(wahl) {
  const pose = poseVon(wahl);
  if (pose?.depthDefault !== undefined) return pose.depthDefault;
  return artVon(wahl)?.depthDefault ?? 0;
}

export function startOrt(wahl) {
  return orteFuer(wahl)[0] ?? null;
}

export function startBild(wahl) {
  return bildFuer(wahl)[0]?.id ?? null;
}

function tiefeSatz(wahl) {
  const liste = tiefenListe(wahl);
  if (!liste.length) return null;
  return liste[stufeIndex(wahl)] ?? null;
}

function anschnittText(wahl) {
  const crop = anschnittId(wahl);
  if (!crop || crop === "ganz") return "";
  const g = CAMS[wahl?.kamera]?.gruppe ?? "gleich";
  return ANSCHNITT_TEXT[crop]?.[g] ?? "";
}

function camText(wahl) {
  const cam = CAMS[wahl?.kamera];
  if (!cam) return "";
  if (wahl?.quelle === 2) return cam.fern ?? cam.winkel ?? "";
  const motiv = motivVon(wahl?.art);
  if (motiv && cam["mund_" + motiv]) return cam["mund_" + motiv];
  const solo = [0, 3, 4].includes(bildSatz(wahl)?.refs ?? -1);
  return solo ? cam.solo : cam.winkel;
}

// ---------- Aufräumen ----------

export function bereinige(wahl) {
  const w = { ...wahl };

  const akt = aktionenFuer();
  if (w.art && !akt.includes(w.art)) w.art = null;
  if (!w.art) {
    w.werkzeug = null;
    w.ort = null;
    w.stellung = null;
    w.tiefe = null;
  }

  const wz = werkzeugeFuer(w);
  if (w.werkzeug && (!wz || !wz.includes(w.werkzeug))) w.werkzeug = null;
  if (wz && !w.werkzeug) w.werkzeug = wz[0] ?? null;

  if (w.art) {
    const orte = orteFuer(w);
    if (!w.ort || !orte.includes(w.ort)) w.ort = orte[0] ?? null;
  } else {
    w.ort = null;
  }

  const posen = posesFuer(w);
  if (!w.stellung || !posen.some((p) => p.id === w.stellung)) w.stellung = posen[0]?.id ?? null;

  const tiefen = tiefenListe(w);
  if (w.tiefe !== null && w.tiefe !== undefined && (!tiefen.length || w.tiefe >= tiefen.length)) {
    w.tiefe = startTiefe(w);
  }

  const fesseln = fesselnFuer(w);
  if (w.fesseln && !fesseln.includes(w.fesseln)) w.fesseln = null;

  const haende = haendeFuer(w);
  if (w.haende && !haende.includes(w.haende)) w.haende = haende[0] ?? null;

  const q = quellenFuer(w);
  if (!q.includes(w.quelle)) w.quelle = 0;

  let cams = kamerasFuer(w);
  if (!cams.length) {
    for (const quelle of q) {
      if (quelle === w.quelle) continue;
      const liste = kamerasFuer({ ...w, quelle });
      if (liste.length) {
        w.quelle = quelle;
        cams = liste;
        break;
      }
    }
  }
  if (w.kamera && !cams.includes(w.kamera)) w.kamera = cams[0] ?? null;

  const bilder = bildFuer(w);
  if (w.bild && !bilder.some((b) => b.id === w.bild)) w.bild = null;
  if (!w.bild) w.bild = bilder[0]?.id ?? null;

  if (w.quelle === 2 && w.kamera !== "macro") {
    w.anschnitt = null;
    const weit = bildFuer(w).find((b) => b.crop === "ganz");
    if (weit) w.bild = weit.id;
  }

  const schnitte = anschnittFuer(w).map((a) => a.id);
  if (w.anschnitt && !schnitte.includes(w.anschnitt)) w.anschnitt = null;

  const aufnahmen = aufnahmeFuer(w);
  if (w.aufnahme && !aufnahmen.includes(w.aufnahme)) w.aufnahme = null;

  const gesichter = gesichtFuer(w).map((g) => g.id);
  if (w.gesicht && !gesichter.includes(w.gesicht)) w.gesicht = null;

  const fluessig = fluessigFuer(w);
  if (w.fluessigkeit && !fluessig.includes(w.fluessigkeit)) w.fluessigkeit = null;

  if (w.licht && !lookFuer(w).includes(w.licht)) w.licht = null;

  if (w.koerper && !KOERPER.includes(w.koerper)) w.koerper = null;

  if (w.winkel !== "alle") w.winkel = "passend";

  return w;
}

export function grund(feld, wert) {
  if (feld === "art") return "";
  if (feld === "werkzeug") return "Gehört nicht zu dieser Handlung.";
  if (feld === "tiefe") return LOCK[werkzeugArt({ art: wert })] ?? "Von oben liegt etwas davor.";
  if (feld === "bild") return "Aus dieser Handlung und diesem Winkel nicht zeigbar.";
  if (feld === "anschnitt") return "Dafür fehlt der Kontakt, ihr Gesicht oder die Gesichtspflicht.";
  if (feld === "ort") return "An diesem Ort geht die Handlung nicht.";
  if (feld === "stellung") return "Auf dieser Fläche nicht möglich.";
  if (feld === "haende") return "Bei Fesselung oder vollen Händen bleiben die Hände frei.";
  if (feld === "fesseln") return "An diesem Ort gibt es keinen Halt zum Fesseln.";
  if (feld === "quelle") return "Hier gibt es keine Ablage für die Kamera.";
  if (feld === "kamera") return "Für Haltung und Quelle gibt es den Winkel nicht.";
  if (feld === "winkel") return "";
  if (feld === "aufnahme" && wert === "erwischt") return "Dafür muss ihr Gesicht im Bild sein.";
  if (feld === "gesicht") return "Ihr Gesicht ist nicht im Bild.";
  if (feld === "fluessigkeit") return "Dafür fehlt die Stelle im Bild oder der Penis im Spiel.";
  if (feld === "licht" && wert === "Blitz") return "Nasses Licht spiegelt, in der Dusche blitzt niemand.";
  return "Passt gerade nicht.";
}

// ---------- Prompt ----------

export function plan(wahl) {
  const zeilen = [];
  const art = artVon(wahl);
  const pose = poseVon(wahl);
  const tiefe = tiefeSatz(wahl);
  const b = bildSatz(wahl);
  const g = gesichtSatz(wahl);
  const crop = anschnittId(wahl);
  if (art) zeilen.push({ label: "Was passiert", wert: art.label });
  if (wahl?.werkzeug && art?.werkzeuge) zeilen.push({ label: "Womit", wert: art[wahl.werkzeug]?.label ?? wahl.werkzeug });
  if (tiefe) zeilen.push({ label: "Wie tief", wert: tiefe[0] });
  if (b) zeilen.push({ label: "Was zeigt das Bild", wert: b.label });
  if (crop && crop !== b?.crop) zeilen.push({ label: "Ausschnitt", wert: crop });
  if (wahl?.ort) zeilen.push({ label: "Wo", wert: wahl.ort });
  if (pose) zeilen.push({ label: "Haltung", wert: pose.label });
  if (wahl?.haende) zeilen.push({ label: "Hände", wert: wahl.haende });
  if (wahl?.fesseln && wahl.fesseln !== "keine") zeilen.push({ label: "Fesselung", wert: wahl.fesseln });
  if (wahl?.quelle !== null && wahl?.quelle !== undefined) zeilen.push({ label: "Wie wird aufgenommen", wert: QUELLEN[wahl.quelle] });
  if (wahl?.kamera && CAMS[wahl.kamera]) zeilen.push({ label: "Kamerawinkel", wert: CAMS[wahl.kamera].label });
  if (wahl?.winkel === "alle") zeilen.push({ label: "Winkelfilter", wert: "alle Winkel der Quelle" });
  if (wahl?.aufnahme) zeilen.push({ label: "Aufnahme", wert: wahl.aufnahme });
  if (g) zeilen.push({ label: "Ihr Gesicht", wert: g.label });
  if (wahl?.kleidung) zeilen.push({ label: "Kleidung", wert: wahl.kleidung });
  if (wahl?.fluessigkeit) zeilen.push({ label: "Flüssigkeit", wert: wahl.fluessigkeit });
  if (wahl?.licht) zeilen.push({ label: "Licht", wert: wahl.licht });
  if (wahl?.koerper) zeilen.push({ label: "Körperbau und Haut", wert: wahl.koerper });
  if (wahl?.zusatz) zeilen.push({ label: "Zusatz", wert: wahl.zusatz });
  return zeilen;
}

export function uebersicht(wahl) {
  return plan(wahl).map((z) => z.wert).join(" · ");
}

function refsText(wahl) {
  const b = bildSatz(wahl);
  if (!b) return "";
  const eng = anschnittId(wahl) !== "ganz";
  const fern = wahl?.quelle === 2;
  const duo = Boolean(artVon(wahl)?.braucht?.includes("er"));
  switch (b.refs) {
    case 0:
      return "exactly one woman in frame, nobody else visible";
    case 1:
      if (eng) return "one woman and one man, tightly framed";
      return fern
        ? "one woman and one man, both fully visible head to feet"
        : "one woman and one man inside the frame";
    case 2:
      if (eng) return "one woman and two men, tightly framed";
      return fern
        ? "one woman and two men, all three fully visible head to feet"
        : "one woman and two men inside the frame";
    case 3:
      return "one man in frame, his head out of frame";
    case 4:
      return duo
        ? "one woman in frame, of him only the pelvis and thighs at the frame border"
        : "exactly one woman in frame, nobody else visible";
    default:
      return "";
  }
}

function schneide(text, max) {
  if (text.length <= max) return text;
  const roh = text.slice(0, max);
  const i = roh.lastIndexOf(" ");
  const basis = i > max * 0.6 ? roh.slice(0, i) : roh;
  return basis.replace(/[\s,.;:]+$/, "");
}

function schneideListe(text, max) {
  if (text.length <= max) return text;
  const roh = text.slice(0, max);
  const i = roh.lastIndexOf(", ");
  return (i > max * 0.5 ? roh.slice(0, i) : schneide(roh, max)).replace(/[\s,]+$/, "");
}

function schliesse(text) {
  const t = text.trim();
  if (!t) return "";
  return /[.!?]$/.test(t) ? t : t.replace(/[\s,;:]+$/, "") + ".";
}

// Anker für die Aufnahme von oben. Motiv bleibt im Bild, Gesicht steht oben.
function oberSatz(wahl, motiv) {
  const gesicht = "her face large in the upper half and tipped back, her eyes up into the lens, her mouth open, her knees up beside the frame edge";
  switch (motiv) {
    case "schaft":
      return [
        "his shaft stays fully in frame and is held by his own free hand around the base, the glans and the contact with her are the sharpest thing in the picture",
        gesicht,
        wahl?.art === "oral"
          ? "the glans touching her tongue, her tongue out between her teeth"
          : "her fist closed around the shaft, the glans clear above her fist",
      ];
    case "zunge":
      return [
        "his tongue touches her vulva itself, not the air and not her thigh, his own hand holds her labia apart, his head stays partly in frame along the bottom edge",
        gesicht,
      ];
    case "finger":
      return [
        "his fingers stay fully in frame and work at her, his own other hand holds her labia apart, the contact is the sharpest thing in the picture",
        gesicht,
      ];
    case "toy":
      return [
        "the toy stays fully in frame, the rounded tip at her, the base and his fist at the bottom edge, his own other hand holds her labia apart, the contact is the sharpest thing in the picture",
        gesicht,
      ];
    default:
      return [];
  }
}

export function buildPrompt(wahl) {
  const fest = [];
  const weich = [];
  const fern = wahl?.quelle === 2;
  const motiv = motivVon(wahl?.art);
  const oben = Boolean(motiv) && Boolean(wahl?.kamera) && POV_ACHSEN.includes(wahl.kamera);

  const cam = camText(wahl);
  fest.push(fern
    ? `amateur photo, shot on a phone from a distance, nobody holding it, camera ${cam}`
    : `amateur phone photo, shot handheld, camera ${cam}`);

  const art = artVon(wahl);
  const pose = poseVon(wahl);
  if (pose) fest.push(pose.text);
  else if (art) fest.push("no fixed position, the whole body stays in frame");

  const tiefe = tiefeSatz(wahl);
  if (tiefe) fest.push(`contact: ${mitZiel(tiefe[2], wahl)}`);

  if (wahl?.art === "anal_ihm" && wahl?.werkzeug === "zunge") {
    fest.push("her tongue touches the anus itself, not the scrotum and not the skin around it, his scrotum hangs clear in front");
  }

  if (wahl?.art === "anal_ihr") {
    fest.push("his tongue touches the anus itself, not the perineum and not the vulva below, her cheeks held apart by his hands, his chin against her, no gap between his mouth and her anus");
  }

  if (oben) {
    for (const satz of oberSatz(wahl, motiv)) fest.push(satz);
  }

  fest.push("clear light edge and contact shadow where skin meets skin, limbs stay separate");

  const refs = refsText(wahl);
  if (refs) fest.push(refs);

  const koerper = koerperSatz(wahl);
  if (koerper) fest.push(koerper);
  if (wahl?.koerper) fest.push(`body: ${en(wahl.koerper)}`);

  if (art) fest.push(`action: ${en(art.label)}`);
  if (wahl?.werkzeug && art?.werkzeuge) {
    fest.push(`tool: ${en(art[wahl.werkzeug]?.label ?? wahl.werkzeug)}`);
  }
  if (wahl?.ort) fest.push(`place: ${en(wahl.ort)}`);

  const fesselWert = wahl?.haende && HANDFESSELN.includes(wahl.haende) ? wahl.haende : null;
  if (wahl?.fesseln && wahl.fesseln !== "keine") fest.push(`restraint: ${en(wahl.fesseln)}`);
  else if (fesselWert) fest.push(`restraint: ${en(fesselWert)}`);
  else if (wahl?.haende && wahl.haende !== "frei") fest.push(`his hand: ${en(wahl.haende)}`);

  if (wahl?.fluessigkeit && wahl.fluessigkeit !== "kein") {
    fest.push(`${en(wahl.fluessigkeit)}, short strands only`);
  }

  const framing = anschnittText(wahl);
  if (framing) fest.push(`framing: ${framing}`);

  const b = bildSatz(wahl);
  const hinten = wahl?.art === "anal_ihm" && wahl?.kamera !== "macro";
  if (b) {
    if (gesichtPflicht(wahl)) {
      fest.push("her face and what her hands do both inside the frame, nothing between them and the lens");
    }
    if (hinten) {
      fest.push("her head, her hands and the contact are the subject in the middle of the frame, his backside runs away towards the top edge, his legs only frame the edges");
    }
    if (b.sein) fest.push("both faces inside the frame");
    else if (b.ihr && b.refs !== 0) fest.push("her face inside the frame, his head out of frame");
    else if (b.refs === 3) fest.push("his body only, his head out of frame");
  }

  if (wahl?.aufnahme === "heimlich") {
    fest.push("secretly photographed, off-centre framing, slightly tilted, mild noise");
  }
  if (wahl?.aufnahme === "erwischt") {
    fest.push("secretly photographed, caught in the moment, she just noticed the phone");
  }

  const g = gesichtSatz(wahl);
  if (g) fest.push(`her face: ${g.text}`);

  if (wahl?.kleidung) fest.push(`clothing: ${en(wahl.kleidung)}`);

  if (wahl?.licht) weich.push(`light: ${en(wahl.licht)}`);
  if (wahl?.zusatz) weich.push(wahl.zusatz.trim());
  if (wahl?.prompt) weich.push(wahl.prompt.trim());

  const baue = (weiche) => [...fest, ...weiche].filter(Boolean).join(". ").replace(/\.\./g, ".");

  let text = baue(weich);
  const rest = [...weich];
  while (text.length >= GRENZE && rest.length) {
    rest.pop();
    text = baue(rest);
  }
  if (text.length >= GRENZE) text = schneide(text, GRENZE - 1);

  return schliesse(text);
}

// Negative passend zum Motiv. Was oben im Bild bleiben muss, wird verboten
// wegzufallen.
function oberNeg(motiv) {
  const basis = [
    "no her face turned away",
    "no her head below the frame centre",
    "no belly filling the frame",
    "no closed mouth",
  ];
  switch (motiv) {
    case "schaft":
      return ["no shaft out of frame", "no hand hiding the glans", ...basis];
    case "zunge":
      return [
        "no tongue in the air",
        "no tongue on her thigh",
        "no his head out of frame",
        "no vulva hidden behind his head",
        ...basis,
      ];
    case "finger":
      return ["no hand out of frame", "no fingers hidden behind his head", ...basis];
    case "toy":
      return ["no toy out of frame", "no tip outside her body", ...basis];
    default:
      return basis;
  }
}

export function buildNegative(wahl) {
  const art = artVon(wahl);
  const pose = poseVon(wahl);
  const tiefe = tiefeSatz(wahl);
  const b = bildSatz(wahl);
  const g = gesichtSatz(wahl);
  const crop = anschnittId(wahl);
  const motiv = motivVon(wahl?.art);
  const oben = Boolean(motiv) && Boolean(wahl?.kamera) && POV_ACHSEN.includes(wahl.kamera);
  const teile = [...NEG_BASIS, ...NEGREF];

  if (wahl?.negativ) teile.push(wahl.negativ.trim());

  if (mannImBild(wahl)) {
    teile.push("no pubic hair", "no hair on shaft or scrotum", "no generic body");
  }
  if (vulvaImBild(wahl)) teile.push("no hair on the vulva");

  if (art?.neg) teile.push(...art.neg);
  if (wahl?.werkzeug && art?.[wahl.werkzeug]?.neg) teile.push(...art[wahl.werkzeug].neg);
  if (pose?.neg) teile.push(...pose.neg);
  if (tiefe?.[4]) teile.push(tiefe[4]);
  if (b?.neg) teile.push(...b.neg);
  if (crop && ANSCHNITT_NEG[crop]) teile.push(...ANSCHNITT_NEG[crop]);
  if (g?.neg) teile.push(...g.neg);

  if (tiefe) teile.push(...NEGACHSE);
  if (
    MIT_TOY.includes(wahl?.art)
    || (wahl?.art === "anal_ihm" && ["toy", "strap"].includes(wahl?.werkzeug))
  ) {
    teile.push(...NEGDILDO);
  }

  if (tiefe && stufeIndex(wahl) > 0 && EINDRINGT.includes(wahl?.art)) {
    teile.push(...NEGPENIS);
  }

  if (wahl?.quelle === 2) teile.push(...NEGFERN);
  else if (wahl?.kamera && POV_ACHSEN.includes(wahl.kamera)) teile.push(...NEGPOV);

  if (!seinImBild(wahl) && b?.sein) teile.push("no his own head in frame");

  if (wahl?.art === "anal_ihm" && wahl?.kamera !== "macro") {
    teile.push("no backside filling the whole frame", "no extreme foreshortening of the whole lower body");
  }

  if (oben) teile.push(...oberNeg(motiv));

  if (wahl?.kamera && CAMS[wahl.kamera]?.neg) teile.push(...CAMS[wahl.kamera].neg);

  if (wahl?.fluessigkeit && wahl.fluessigkeit !== "kein") teile.push(...NEGFLUID);

  if (wahl?.aufnahme === "heimlich") {
    teile.push(...NEGHEIMLICH.filter((n) => !(g?.id?.startsWith("kamera") && n.includes("eye contact"))));
  }

  let text = [...new Set(teile.filter(Boolean))].join(", ");
  if (text.length > NEG_MAX) text = schneideListe(text, NEG_MAX);
  return text;
}

export function compiliere(wahl) {
  return `POS: ${buildPrompt(wahl)}\nNEG: ${buildNegative(wahl)}`;
}