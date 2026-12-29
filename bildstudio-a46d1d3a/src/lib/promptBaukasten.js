// promptBaukasten.js
import {
  ART, ANSCHNITT, ANSCHNITT_NEG, ANSCHNITT_TEXT, AUFNAHME, BILD, CAMS, EN, ENG,
  FERN_CAMERAS, FESSELN, FLUESSIG, GESICHT, GESICHT_SCHULTER, GESICHT_VORN, GRENZE,
  HAENDE, HANDFESSELN, KAMERA_MAP, KLEIDUNG, KOERPER, LEER, LOOKS, NEG_MAX, NEGACHSE,
  NEGARM, NEGDILDO, NEGEINZEL, NEGFERN, NEGFLUID, NEGGESICHT, NEGHEIMLICH, NEGPENIS,
  NEGPOV, NEGREF, NEGTOY, OHNE_FERN, ORTE, POV_ACHSEN, QUELLEN, SELF_CAMERAS,
  SOURCE_CAMERAS, STUHL, TIE, TOYS, VON_OBEN, WEIT_CAMS, WEIT_FERN, WINKEL, ART_ORDER,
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

const MIT_PENIS = [
  "vag", "reiten", "doggy", "anal", "stehen_bett", "tragen", "trocken", "hand", "oral",
  "brueste", "schenkel", "doppelt", "sechzig_neun", "fuss", "zwei_maenner", "anal_ihm",
];
const MIT_TOY = ["dildo", "doppelt", "solo", "show"];
const SPUERBAR = [
  "kuss", "nippel", "trocken", "vag", "reiten", "doggy", "anal", "stehen_bett", "tragen",
  "oral", "lecken", "sechzig_neun", "fingern", "hand", "fuss", "brueste", "schenkel",
  "dildo", "doppelt", "solo", "show", "anal_ihm", "zwei_maenner",
];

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

export const FORMAT = {
  macro: { aspect: "4:3", text: "4:3 detail frame", neg: ["no square frame", "no landscape frame"] },
  pov_nah: { aspect: "4:3", text: "4:3 close frame", neg: ["no square frame", "no landscape frame"] },
  fern: { aspect: "16:9", text: "16:9 wide frame", neg: ["no square frame", "no tall crop"] },
  fern_seitlich: { aspect: "16:9", text: "16:9 wide frame", neg: ["no square frame", "no tall crop"] },
};

const FORMAT_STANDARD = {
  aspect: "9:16",
  text: "vertical 9:16 phone frame",
  neg: ["no square frame", "no landscape frame"],
};

export function formatFuer(wahl) {
  return FORMAT[wahl?.kamera] ?? FORMAT_STANDARD;
}

const LOCK = {
  penis: "Von oben liegt sein Körper davor, die Eichel ist nicht zu sehen.",
  finger: "Von oben liegt die Hand im Weg, die Fingerkuppe ist nicht zu sehen.",
  dildo: "Von oben liegt der Körper davor, die Toy-Spitze ist nicht zu sehen.",
  zunge: "Von oben liegt der Kopf im Weg, die Zungenspitze ist nicht zu sehen.",
  hand: "Von oben liegt sein Bauch davor, die Faust ist nicht zu sehen.",
  brust: "Von oben liegt sein Bauch davor, der Schaft ist nicht zu sehen.",
  schenkel: "Von oben liegen ihre Schenkel davor, der Schaft ist nicht zu sehen.",
  fuss: "Von oben liegt der Fuß davor, die Sohle ist nicht zu sehen.",
  lippen: "Von oben liegen die Nasen davor, die Lippen sind nicht zu sehen.",
  lippe: "Von oben liegt die Brust davor, der Mund ist nicht zu sehen.",
  mund: "Von oben liegt sein Bauch davor, der Mund ist nicht zu sehen.",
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

function seinImBild(wahl) {
  return (wahl?.quelle ?? 0) !== 0;
}

export function gesichtSichtbar(wahl) {
  const pose = poseVon(wahl);
  const cam = wahl?.kamera;
  if (!pose || !cam) return false;
  if (pose.gesicht === "vorn") return GESICHT_VORN.includes(cam);
  if (pose.gesicht === "schulter") return GESICHT_SCHULTER.includes(cam);
  return false;
}

function gesichtPflicht(wahl) {
  if (!gesichtSichtbar(wahl)) return false;
  return Boolean(poseVon(wahl)?.gesichtPflicht);
}

function mannImBild(wahl) {
  const b = bildSatz(wahl);
  if (!b) return false;
  return b.sein || [1, 2, 3].includes(b.refs);
}

function vulvaImBild(wahl) {
  const b = bildSatz(wahl);
  if (!b) return false;
  return ["ganz", "kontakt"].includes(anschnittId(wahl)) && b.refs !== 3;
}

function koerperSatz(wahl) {
  const mann = mannImBild(wahl);
  const vulva = vulvaImBild(wahl);
  if (!mann && !vulva) return "";
  const quelle = "only from the reference images picked for this run, not from other photos of her";
  if (mann && vulva) {
    return `bodies and skin ${quelle}, both shaved smooth, shaft, scrotum, pubis and vulva hairless`;
  }
  if (mann) return `body and skin ${quelle}, both shaved smooth, shaft, scrotum and pubis hairless`;
  return `body and skin ${quelle}, shaved smooth, vulva hairless`;
}

function haendeBelegt(wahl) {
  if (wahl?.fesseln && wahl.fesseln !== "keine") return true;
  if (wahl?.haende && HANDFESSELN.includes(wahl.haende)) return true;
  return (poseVon(wahl)?.haende ?? 0) >= 2;
}

function nurArm(wahl) {
  return Boolean(poseVon(wahl)?.arm);
}

function stehtEr(wahl) {
  return Boolean(poseVon(wahl)?.steht);
}

function lageVon(wahl) {
  const pose = poseVon(wahl);
  if (!pose) return "";
  return pose.lage ?? "";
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
  if (["vag", "reiten", "doggy", "anal", "stehen_bett", "tragen", "doppelt", "zwei_maenner", "trocken"].includes(a)) return "penis";
  if (a === "hand") return "hand";
  if (a === "fuss") return "fuss";
  if (a === "brueste") return "brust";
  if (a === "schenkel") return "schenkel";
  if (a === "lecken") return "zunge";
  if (a === "fingern" || a === "show") return "finger";
  if (a === "dildo") return "dildo";
  if (a === "solo") return wahl?.werkzeug === "toy" ? "dildo" : "finger";
  if (a === "kuss") return "lippen";
  if (a === "nippel") return "lippe";
  if (a === "sechzig_neun") return "mund";
  if (a === "anal_ihm") {
    if (["toy", "strap"].includes(wahl?.werkzeug)) return "dildo";
    return wahl?.werkzeug === "zunge" ? "zunge" : "finger";
  }
  return "penis";
}

function toySatz(wahl) {
  return TOYS.find((e) => e.id === wahl?.toy)?.form ?? "";
}

function haltungSatz(wahl) {
  if (!wahl?.toy) return "";
  if (wahl?.werkzeug === "strap") return "base flat against her pelvis, harness sitting on her hips";
  if (nurArm(wahl)) return "base in his fist, his forearm in frame, nothing else of him";
  return "base in her own fist";
}

export function toysFuer(wahl) {
  if (!wahl?.art) return [];
  const art = artVon(wahl);
  if (!art?.werkzeuge || !art.werkzeuge.includes("toy")) return [];
  if (wahl?.werkzeug === "strap") return TOYS.filter((t) => t.art === "strap");
  if (wahl?.werkzeug === "anal") return TOYS.filter((t) => t.art !== "strap");
  return TOYS.filter((t) => ["dildo", "plug", "kette"].includes(t.art));
}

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
  const pose = poseVon(wahl);
  const pflicht = gesichtPflicht(wahl);
  const sicht = gesichtSichtbar(wahl);
  const eigener = Boolean(wahl?.anschnitt);
  return BILD.filter((b) => {
    if (art.personen && !art.personen.includes(b.refs)) return false;
    if (pose?.arm && [1, 2, 3].includes(b.refs)) return false;
    if (b.sein && !seinImBild(wahl)) return false;
    if (!sicht && b.ihr) return false;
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
  const sicht = gesichtSichtbar(wahl);
  const eng = ["kontakt", "gesicht"];
  return ANSCHNITT.filter((a) => {
    if (pflicht && !["ganz", "oberkoerper"].includes(a.id)) return false;
    if (a.id === "gesicht" && !sicht) return false;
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
  if (!gesichtSichtbar(wahl)) return [];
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
  const pose = poseVon(wahl);
  if (haendeBelegt(wahl) || (pose && !(pose.cams?.self ?? []).length)) return [1, 2];
  return [0, 1, 2];
}

function kamerasAusPose(wahl) {
  const pose = poseVon(wahl);
  if (!pose?.cams) return [];
  const q = wahl?.quelle ?? 0;
  if (q === 0) return [...pose.cams.self];
  if (q === 1) return [...pose.cams.third];
  return [...pose.cams.fern];
}

export function kamerasFuer(wahl) {
  const pose = poseVon(wahl);
  if (!pose) return [];
  const q = quellenFuer(wahl).includes(wahl?.quelle ?? 0) ? wahl?.quelle ?? 0 : 0;
  const w = { ...wahl, quelle: q };
  let list = kamerasAusPose(w);

  if (wahl?.winkel === "alle") {
    const erlaubt = SOURCE_CAMERAS[q] ?? SELF_CAMERAS;
    list = [...new Set([...list, ...erlaubt])];
  }

  if (haendeBelegt(w)) list = list.filter((a) => !POV_ACHSEN.includes(a));
  if ((wahl?.tiefe ?? startTiefe(wahl)) === 0 && SPUERBAR.includes(wahl?.art)) {
    list = list.filter((a) => !VON_OBEN.includes(a) && a !== "pov_hinten");
  }
  return list;
}

export function lageFuer(wahl) {
  const cam = CAMS[wahl?.kamera];
  if (!cam) return "";
  const lage = lageVon(wahl);
  if (!lage) return "";
  return cam[lage] ? lage : "";
}

export function tiefeFuer(wahl) {
  const vonOben = (VON_OBEN.includes(wahl?.kamera) || wahl?.kamera === "pov_hinten") && SPUERBAR.includes(wahl?.art);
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
  const sicht = gesichtSichtbar(wahl);
  const vulva = Boolean(b) && (crop === "ganz" || crop === "kontakt") && b.refs !== 3;
  const penis = MIT_PENIS.includes(wahl?.art);
  if (!vulva && !penis) return ["kein"];
  if (!vulva) {
    return FLUESSIG.filter((f) => {
      if (f.startsWith("Squirt") || f === "beides, wenig") return false;
      if (f === "Sperma aufs Gesicht") return sicht;
      if (f.startsWith("Sperma auf")) return crop !== "kontakt";
      return true;
    });
  }
  if (!penis) return FLUESSIG.filter((f) => !f.startsWith("Sperma") && f !== "beides, wenig");
  return FLUESSIG.filter((f) => {
    if (f === "Sperma aufs Gesicht") return sicht;
    if (f.startsWith("Sperma auf")) return crop !== "kontakt";
    return true;
  });
}

export function aufnahmeFuer(wahl) {
  if (!gesichtSichtbar(wahl)) return ["normal"];
  return AUFNAHME;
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
  const lage = lageFuer(wahl);
  if (lage && cam[lage]) return cam[lage];
  const solo = [0, 3, 4].includes(bildSatz(wahl)?.refs ?? -1);
  return solo ? cam.solo : cam.winkel;
}

function fluidSatz(wert) {
  if (wert === "Squirt, wenig") return "a thin short jet of clear squirt straight out of her urethra between the labia, running down over his shaft, short strands only, never out of her mouth";
  if (wert === "Squirt, viel") return "a strong clear jet of squirt straight out of her urethra between the labia, running down over his shaft and her hand, short strands only, never out of her mouth";
  if (wert === "Sperma, wenig") return "a little cum in thin milky strands where he pulled out, short strands only, on her lower belly";
  if (wert === "Sperma, viel") return "cum in thick milky strands where he pulled out, on her lower belly and his shaft, short strands only";
  if (wert === "Sperma aufs Gesicht") return "cum in thin milky strands across her cheek, her chin and her lips, short strands only, one eye kept clear";
  if (wert === "Sperma auf den Bauch") return "cum in thin milky strands on her belly and his shaft, short strands only";
  if (wert === "Sperma auf die Brüste") return "cum in thin milky strands across her breasts and nipples, short strands only";
  return "a little squirt out of her urethra between the labia and thin cum strands where he pulled out, short strands only";
}

export function bereinige(wahl) {
  const w = { ...wahl };

  const akt = aktionenFuer();
  if (w.art && !akt.includes(w.art)) w.art = null;
  if (!w.art) {
    w.werkzeug = null;
    w.toy = null;
    w.ort = null;
    w.stellung = null;
    w.tiefe = null;
  }

  const wz = werkzeugeFuer(w);
  if (w.werkzeug && (!wz || !wz.includes(w.werkzeug))) w.werkzeug = null;
  if (wz && !w.werkzeug) w.werkzeug = wz[0] ?? null;

  const toys = toysFuer(w);
  if (w.toy && !toys.some((t) => t.id === w.toy)) w.toy = null;
  if (toys.length && !w.toy) w.toy = toys[0].id;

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
  if (!q.includes(w.quelle)) w.quelle = q[0] ?? 0;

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
  if (feld === "toy") return "Passt nicht zu Öffnung oder Werkzeug.";
  if (feld === "tiefe") return LOCK[werkzeugArt({ art: wert })] ?? "Von oben liegt etwas davor.";
  if (feld === "bild") return "Aus dieser Handlung und dieser Achse nicht zeigbar.";
  if (feld === "anschnitt") return "Dafür fehlt der Kontakt, ihr Gesicht oder die Gesichtspflicht.";
  if (feld === "ort") return "An diesem Ort geht die Handlung nicht.";
  if (feld === "stellung") return "Auf dieser Fläche nicht möglich.";
  if (feld === "haende") return "Bei Fesselung oder vollen Händen bleiben die Hände frei.";
  if (feld === "fesseln") return "An diesem Ort gibt es keinen Halt zum Fesseln.";
  if (feld === "quelle") return "Dafür sind seine Hände nicht frei.";
  if (feld === "kamera") return "Für Haltung und Quelle gibt es den Winkel nicht.";
  if (feld === "winkel") return "";
  if (feld === "aufnahme" && wert === "erwischt") return "Dafür muss ihr Gesicht im Bild sein.";
  if (feld === "gesicht") return "Ihr Gesicht ist aus dieser Achse nicht zu sehen.";
  if (feld === "fluessigkeit") return "Dafür fehlt die Stelle im Bild oder der Penis im Spiel.";
  if (feld === "licht" && wert === "Blitz") return "Nasses Licht spiegelt, in der Dusche blitzt niemand.";
  return "Passt gerade nicht.";
}

// ---------- Vorschau ----------

export function personenText(wahl) {
  const b = bildSatz(wahl);
  if (!b) return "noch offen";
  if (nurArm(wahl)) return "nur sie, von dir nur Hand und Unterarm am Bildrand";
  switch (b.refs) {
    case 0:
      return "nur sie, niemand sonst";
    case 1:
      return "sie und du, genau ein Mann, kein Dritter";
    case 2:
      return "sie und zwei Männer, genau zwei, kein Dritter";
    case 3:
      return "nur du, ohne Kopf";
    case 4:
      return "nur sie, du nicht im Bild";
    default:
      return "noch offen";
  }
}

export function vorschauText(wahl) {
  const cam = CAMS[wahl?.kamera];
  return [
    { label: "Was das Bild zeigt", wert: cam ? cam.label : "noch kein Winkel" },
    { label: "Im Bild", wert: personenText(wahl) },
    { label: "Deine Haltung", wert: stehtEr(wahl) ? "du stehst, nur dein Becken reicht hinein" : "du bist mit im Bild" },
    { label: "Format", wert: wahl?.kamera ? formatFuer(wahl).aspect : "noch offen" },
    { label: "Ihr Gesicht", wert: gesichtSichtbar(wahl) ? "im Bild" : "nicht im Bild" },
    { label: "Toy", wert: toySatz(wahl) || "keins" },
  ];
}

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
  if (wahl?.toy) zeilen.push({ label: "Welches Toy", wert: TOYS.find((t) => t.id === wahl.toy)?.label ?? wahl.toy });
  if (tiefe) zeilen.push({ label: "Wie tief", wert: tiefe[0] });
  if (b) zeilen.push({ label: "Was zeigt das Bild", wert: b.label });
  if (crop && crop !== b?.crop) zeilen.push({ label: "Ausschnitt", wert: crop });
  if (wahl?.ort) zeilen.push({ label: "Wo", wert: wahl.ort });
  if (pose) zeilen.push({ label: "Haltung", wert: pose.label });
  if (wahl?.haende) zeilen.push({ label: "Hände", wert: wahl.haende });
  if (wahl?.fesseln && wahl.fesseln !== "keine") zeilen.push({ label: "Fesselung", wert: wahl.fesseln });
  if (wahl?.quelle !== null && wahl?.quelle !== undefined) zeilen.push({ label: "Wie wird aufgenommen", wert: QUELLEN[wahl.quelle] });
  if (wahl?.kamera && CAMS[wahl.kamera]) zeilen.push({ label: "Kamerawinkel", wert: CAMS[wahl.kamera].label });
  if (wahl?.kamera) zeilen.push({ label: "Format", wert: formatFuer(wahl).aspect });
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
  const arm = nurArm(wahl) && !fern;
  const einMann = "his pelvis and his hands are that same one man, nobody else stands behind her";
  switch (b.refs) {
    case 0:
      return arm
        ? "exactly one woman in frame, of him only one hand and forearm at the frame edge, no other man"
        : "exactly one woman in frame, nobody else visible, no man at all";
    case 1:
      if (arm) return `exactly one woman in frame, of him only one hand and forearm at the frame edge, ${einMann}`;
      if (eng) return `exactly one woman and exactly one man, tightly framed, ${einMann}`;
      return fern
        ? `exactly one woman and exactly one man, both fully visible head to feet, ${einMann}`
        : `exactly one woman and exactly one man inside the frame, ${einMann}`;
    case 2:
      if (eng) return "exactly one woman and exactly two men, tightly framed, no third man";
      return fern
        ? "exactly one woman and exactly two men, all three fully visible head to feet, no third man"
        : "exactly one woman and exactly two men inside the frame, no third man";
    case 3:
      return "exactly one man in frame, his head out of frame, no woman and no second man";
    case 4:
      if (arm) return "exactly one woman in frame, of him only one hand and forearm at the frame edge";
      return duo
        ? "exactly one woman in frame, of him only the pelvis and thighs at the frame border, nobody else"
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

export function buildPrompt(wahl) {
  const fest = [];
  const weich = [];
  const fern = wahl?.quelle === 2;
  const fmt = formatFuer(wahl);

  const cam = camText(wahl);
  fest.push(fern
    ? `amateur photo, shot on a phone from a distance, nobody holding it, ${fmt.text}, camera ${cam}`
    : `amateur phone photo, shot handheld, ${fmt.text}, camera ${cam}`);

  const art = artVon(wahl);
  const pose = poseVon(wahl);
  if (pose) fest.push(pose.text);
  else if (art) fest.push("no fixed position, the whole body stays in frame");

  // Er steht aufrecht: nur Becken und Hände reichen hinein, kein Körper liegt auf ihr.
  if (stehtEr(wahl) && !fern) {
    fest.push("he stands upright, his torso stays outside the edge, only his pelvis and his hands reach in, nobody lies on her");
  }

  const tiefe = tiefeSatz(wahl);
  if (tiefe) {
    fest.push(`contact: ${mitZiel(tiefe[2], wahl)}`);
    if (tiefe[3]) fest.push(`anchor: ${tiefe[3]}`);
    if (tiefe[4]) fest.push(`visible: ${tiefe[4]}`);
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
  const toy = toySatz(wahl);
  if (toy) {
    fest.push(`toy: ${toy}`);
    const haltung = haltungSatz(wahl);
    if (haltung) fest.push(`held with the ${haltung}`);
  }
  if (wahl?.ort) fest.push(`place: ${en(wahl.ort)}`);

  const fesselWert = wahl?.haende && HANDFESSELN.includes(wahl.haende) ? wahl.haende : null;
  if (wahl?.fesseln && wahl.fesseln !== "keine") fest.push(`restraint: ${en(wahl.fesseln)}`);
  else if (fesselWert) fest.push(`restraint: ${en(fesselWert)}`);
  else if (wahl?.haende && wahl.haende !== "frei") fest.push(`his hand: ${en(wahl.haende)}`);

  if (wahl?.fluessigkeit && wahl.fluessigkeit !== "kein") fest.push(fluidSatz(wahl.fluessigkeit));

  const framing = anschnittText(wahl);
  if (framing) fest.push(`framing: ${framing}`);

  const b = bildSatz(wahl);
  const lage = lageVon(wahl);
  if (b) {
    if (gesichtPflicht(wahl)) {
      fest.push("her face and what her hands do both inside the frame, nothing between them and the lens");
    }
    if (lage === "rim") {
      fest.push("her head, her hands and the contact are the subject in the middle of the frame, his backside runs away towards the top edge, his legs only frame the edges");
    } else if (lage === "hinten") {
      fest.push("the contact is the subject in the middle of the frame, her back runs away towards the top edge, his body only frames the edges");
    }
    if (b.sein) fest.push("both faces inside the frame");
    else if (b.ihr && b.refs !== 0) fest.push("her face inside the frame, his head out of frame");
    else if (b.refs === 3) fest.push("his body only, his head out of frame");
  }

  if (b && b.ihr && !gesichtSichtbar(wahl)) fest.push("her face visible");
  if (b && !gesichtSichtbar(wahl)) fest.push("only what this angle can see, nothing built in behind her");

  if (nurArm(wahl) && !fern) {
    fest.push("of him only the hand and forearm at the frame edge, his head and chest out of frame");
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

export function buildNegative(wahl) {
  const art = artVon(wahl);
  const pose = poseVon(wahl);
  const tiefe = tiefeSatz(wahl);
  const b = bildSatz(wahl);
  const g = gesichtSatz(wahl);
  const crop = anschnittId(wahl);
  const fmt = formatFuer(wahl);
  const sicht = gesichtSichtbar(wahl);
  const mitMann = Boolean(b) && [1, 2, 3].includes(b.refs);
  const zwei = Boolean(b) && b.refs === 2;
  const teile = [...NEG_BASIS, ...fmt.neg];

  teile.push(...NEGREF.filter((n) => {
    if (n === "no beard, no stubble") return mitMann && sicht;
    if (n === "no different face" || n === "no changed hairline") return sicht;
    return true;
  }));

  if (wahl?.negativ) teile.push(wahl.negativ.trim());

  if (b) teile.push(...NEGEINZEL.filter((n) => (zwei ? n !== "no second man" && n !== "no second penis" : true)));
  if (b && (b.refs === 0 || b.refs === 4)) teile.push("no man in frame");
  if (stehtEr(wahl)) teile.push("no man lying on her", "no second body over her");

  if (mannImBild(wahl)) {
    teile.push("no pubic hair", "no hair on shaft or scrotum", "no body from other photos");
  }
  if (vulvaImBild(wahl)) teile.push("no hair on the vulva");

  if (wahl?.toy) teile.push(...NEGTOY);
  if (
    MIT_TOY.includes(wahl?.art)
    || (wahl?.art === "anal_ihm" && ["toy", "strap"].includes(wahl?.werkzeug))
  ) {
    teile.push(...NEGDILDO);
  }
  if (pose?.arm) teile.push(...NEGARM);
  if (tiefe) {
    if (stufeIndex(wahl) > 0) teile.push(...NEGACHSE, ...NEGPENIS);
    else teile.push(...NEGACHSE, "no shaft inside her", "no gap between glans and her body");
  }
  if (wahl?.fluessigkeit && wahl.fluessigkeit !== "kein") teile.push(...NEGFLUID);

  if (art?.neg) teile.push(...art.neg);
  if (wahl?.werkzeug && art?.[wahl.werkzeug]?.neg) teile.push(...art[wahl.werkzeug].neg);
  if (pose?.neg) teile.push(...pose.neg);
  if (tiefe?.[5]) teile.push(tiefe[5]);
  if (b?.neg) teile.push(...b.neg);
  if (crop && ANSCHNITT_NEG[crop]) teile.push(...ANSCHNITT_NEG[crop]);
  if (g?.neg) teile.push(...g.neg);

  if (wahl?.kamera && CAMS[wahl.kamera]?.neg) teile.push(...CAMS[wahl.kamera].neg);

  if (wahl?.quelle === 2) teile.push(...NEGFERN);
  else if (wahl?.kamera && POV_ACHSEN.includes(wahl.kamera)) teile.push(...NEGPOV);

  if (!seinImBild(wahl) && b?.sein) teile.push("no his own head in frame");

  if (b && !sicht) teile.push(...NEGGESICHT);

  if (wahl?.art === "anal_ihm" && wahl?.kamera !== "macro") {
    teile.push("no backside filling the whole frame", "no extreme foreshortening of the whole lower body");
  }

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