// promptBaukasten.js
import {
  ART, ART_ORDER, ANSCHNITT_NEG, ANSCHNITT_TEXT, AUFNAHME, BILD, CAMS, EN, ENG,
  FERN_CAMERAS, FLUESSIG, GESICHT, GRENZE, HAENDE, HANDFESSELN, KAMERA_MAP,
  KLEIDUNG, LEER, LOOKS, NAH_CAMS, NEG_MAX, NEGACHSE, NEGDILDO, NEGFERN,
  NEGFLUID, NEGHEIMLICH, NEGPENIS, NEGPOV, NEGREF, OHNE_FERN, ORTE, POV_ACHSEN,
  QUELLEN, SELF_CAMERAS, SOURCE_CAMERAS, STUHL, TIE, VON_OBEN, WEIT_CAMS,
  WEIT_FERN,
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

const SPUERBAR = [
  "vag", "reiten", "doggy", "anal", "solo", "hand", "oral", "lecken",
  "fingern", "dildo", "brueste", "schenkel", "stehen_bett", "zwei_maenner", "anal_ihm",
];
const EINDRINGT = ["vag", "reiten", "doggy", "anal", "stehen_bett", "zwei_maenner"];
const MIT_PENIS = [
  "vag", "reiten", "doggy", "anal", "hand", "oral", "brueste", "schenkel",
  "stehen_bett", "zwei_maenner",
];
const MIT_TOY = ["dildo", "solo"];
const FESSELN = ["Hände über dem Kopf", "Hände auf dem Rücken", "ans Bett", "an den Stuhl"];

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

function allePosen(art) {
  if (!art) return [];
  if (art.werkzeuge) return art.werkzeuge.flatMap((w) => art[w]?.stellungen ?? []);
  return art.stellungen ?? [];
}

function poseVon(wahl) {
  const art = artVon(wahl);
  if (!art) return null;
  const liste = wahl?.werkzeug ? art[wahl.werkzeug]?.stellungen : art.stellungen;
  if (!liste) return null;
  return liste.find((p) => p.id === wahl.stellung) ?? null;
}

function haendeBelegt(wahl) {
  const pose = poseVon(wahl);
  if ((pose?.haende ?? 0) >= 2) return true;
  return Boolean(wahl?.haende && HANDFESSELN.includes(wahl.haende));
}

function tiefenListe(wahl) {
  const art = artVon(wahl);
  if (!art) return [];
  if (wahl?.werkzeug) return art[wahl.werkzeug]?.tiefe ?? [];
  const pose = poseVon(wahl);
  return pose?.tiefe ?? art.tiefe ?? [];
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

// Was das Bild zeigen kann. Bei Anal bei ihm ist ihr Gesicht Pflicht, beim Makro
// bleibt nur der Kontakt, bei weiten Winkeln fällt der Kontakt-Ausschnitt weg.
export function bildFuer(wahl) {
  const art = artVon(wahl);
  if (!art) return [];
  const kamera = wahl?.kamera;
  return BILD.filter((b) => {
    if (art.personen && !art.personen.includes(b.refs)) return false;
    if (art.ihrGesicht && !b.ihr) return false;
    if (kamera === "macro" && b.crop !== "kontakt") return false;
    if (kamera && WEIT_CAMS.includes(kamera) && b.crop === "kontakt") return false;
    return true;
  });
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

// Hände: bei zwei belegten Händen bleibt nur Fesselung, sonst frei oder an ihr.
export function haendeFuer(wahl) {
  const pose = poseVon(wahl);
  const belegt = (pose?.haende ?? 0) >= 1;
  const ganzBelegt = (pose?.haende ?? 0) >= 2;
  let list = HAENDE;
  if (ganzBelegt) list = list.filter((h) => FESSELN.includes(h) || h === "Fußfesseln");
  else if (belegt) list = list.filter((h) => h !== "frei");
  if (!wahl?.ort || !TIE.includes(wahl.ort)) list = list.filter((h) => h !== "ans Bett");
  if (!wahl?.ort || !STUHL.includes(wahl.ort)) list = list.filter((h) => h !== "an den Stuhl");
  return list;
}

export function quellenFuer(wahl) {
  if (wahl?.ort && OHNE_FERN.includes(wahl.ort)) return [0, 1];
  if (wahl?.ort && ENG.includes(wahl.ort)) return [0, 2];
  return [0, 1, 2];
}

function fernKameras(wahl) {
  const pose = poseVon(wahl);
  if (!pose) return [];
  const weit = (pose.axes ?? []).some((a) => ["oben", "seitlich", "vorn", "hinten"].includes(a));
  return weit ? [...FERN_CAMERAS] : FERN_CAMERAS.filter((c) => !WEIT_FERN.includes(c));
}

export function kamerasFuer(wahl) {
  const pose = poseVon(wahl);
  if (!pose) return [];
  const q = quellenFuer(wahl).includes(wahl?.quelle ?? 0) ? wahl?.quelle ?? 0 : 0;

  if (q === 2) {
    let fern = fernKameras(wahl);
    if (wahl?.tiefe === 0 && SPUERBAR.includes(wahl?.art)) {
      fern = fern.filter((a) => !VON_OBEN.includes(a));
    }
    return fern;
  }

  const erlaubt = SOURCE_CAMERAS[q] ?? SELF_CAMERAS;
  const roh = (pose.axes ?? []).map((a) => KAMERA_MAP[a]).filter(Boolean);
  let list = [...new Set(roh)].filter((a) => erlaubt.includes(a));
  if (haendeBelegt(wahl)) list = list.filter((a) => !POV_ACHSEN.includes(a));
  if (wahl?.tiefe === 0 && SPUERBAR.includes(wahl?.art)) {
    list = list.filter((a) => !VON_OBEN.includes(a));
  }
  return list;
}

export function tiefeFuer(wahl) {
  const vonOben = VON_OBEN.includes(wahl?.kamera) && SPUERBAR.includes(wahl?.art);
  return tiefenListe(wahl).map((stufe, index) => ({
    index,
    label: stufe[0],
    gesperrt: vonOben && index === 0 ? "Von oben liegt sein Körper davor, die Eichel ist nicht zu sehen." : null,
  }));
}

export function kleidungFuer() {
  return KLEIDUNG;
}

export function fluessigFuer(wahl) {
  const b = bildSatz(wahl);
  const vulva = Boolean(b) && (b.crop === "ganz" || b.crop === "kontakt") && b.refs !== 3;
  const penis = MIT_PENIS.includes(wahl?.art);
  if (!vulva && !penis) return ["kein"];
  if (!vulva) return FLUESSIG.filter((f) => !f.startsWith("Squirt") && f !== "beides, wenig");
  if (!penis) return FLUESSIG.filter((f) => !f.startsWith("Sperma") && f !== "beides, wenig");
  return FLUESSIG;
}

export function aufnahmeFuer(wahl) {
  const b = bildSatz(wahl);
  if (!b?.ihr) return ["normal", "heimlich"];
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
  const b = bildSatz(wahl);
  if (!b) return "";
  const g = CAMS[wahl?.kamera]?.gruppe ?? "gleich";
  return ANSCHNITT_TEXT[b.crop]?.[g] ?? "";
}

function camText(wahl) {
  const cam = CAMS[wahl?.kamera];
  if (!cam) return "";
  if (wahl?.quelle === 2) return cam.fern ?? cam.winkel ?? "";
  const solo = [0, 3, 4].includes(bildSatz(wahl)?.refs ?? -1);
  return solo ? cam.solo : cam.winkel;
}

// ---------- Aufräumen ----------

export function bereinige(wahl) {
  const w = { ...wahl };

  const akt = aktionenFuer(w);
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
  if (w.quelle === 2 && w.bild && w.kamera !== "macro") {
    const weit = bilder.find((b) => b.crop === "ganz");
    if (weit) w.bild = weit.id;
  }

  const aufnahmen = aufnahmeFuer(w);
  if (w.aufnahme && !aufnahmen.includes(w.aufnahme)) w.aufnahme = null;

  const gesichter = gesichtFuer(w).map((g) => g.id);
  if (w.gesicht && !gesichter.includes(w.gesicht)) w.gesicht = null;

  const fluessig = fluessigFuer(w);
  if (w.fluessigkeit && !fluessig.includes(w.fluessigkeit)) w.fluessigkeit = null;

  if (w.licht && !lookFuer(w).includes(w.licht)) w.licht = null;

  return w;
}

export function grund(feld, wert) {
  if (feld === "art") return "";
  if (feld === "werkzeug") return "Gehört nicht zu dieser Handlung.";
  if (feld === "tiefe") return "Von oben liegt sein Körper davor.";
  if (feld === "bild") return "Aus dieser Handlung und diesem Winkel nicht zeigbar.";
  if (feld === "ort") return "An diesem Ort geht die Handlung nicht.";
  if (feld === "stellung") return "Auf dieser Fläche nicht möglich.";
  if (feld === "haende") return "An diesem Ort gibt es keinen Halt zum Fesseln.";
  if (feld === "quelle") return "Hier gibt es keine Ablage für die Kamera.";
  if (feld === "kamera") return "Für Haltung und Quelle gibt es den Winkel nicht.";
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
  if (art) zeilen.push({ label: "Was passiert", wert: art.label });
  if (wahl?.werkzeug && art?.werkzeuge) zeilen.push({ label: "Womit", wert: art[wahl.werkzeug]?.label ?? wahl.werkzeug });
  if (tiefe) zeilen.push({ label: "Wie tief", wert: tiefe[0] });
  if (b) zeilen.push({ label: "Was zeigt das Bild", wert: b.label });
  if (wahl?.ort) zeilen.push({ label: "Wo", wert: wahl.ort });
  if (pose) zeilen.push({ label: "Haltung", wert: pose.label });
  if (wahl?.haende) zeilen.push({ label: "Hände", wert: wahl.haende });
  if (wahl?.quelle !== null && wahl?.quelle !== undefined) zeilen.push({ label: "Wie wird aufgenommen", wert: QUELLEN[wahl.quelle] });
  if (wahl?.kamera && CAMS[wahl.kamera]) zeilen.push({ label: "Kamerawinkel", wert: CAMS[wahl.kamera].label });
  if (wahl?.aufnahme) zeilen.push({ label: "Aufnahme", wert: wahl.aufnahme });
  if (g) zeilen.push({ label: "Ihr Gesicht", wert: g.label });
  if (wahl?.kleidung) zeilen.push({ label: "Kleidung", wert: wahl.kleidung });
  if (wahl?.fluessigkeit) zeilen.push({ label: "Flüssigkeit", wert: wahl.fluessigkeit });
  if (wahl?.licht) zeilen.push({ label: "Licht", wert: wahl.licht });
  if (wahl?.zusatz) zeilen.push({ label: "Zusatz", wert: wahl.zusatz });
  return zeilen;
}

export function uebersicht(wahl) {
  return plan(wahl).map((z) => z.wert).join(" · ");
}

function refsText(wahl) {
  const b = bildSatz(wahl);
  if (!b) return "";
  const eng = b.crop !== "ganz";
  switch (b.refs) {
    case 0:
    case 4:
      return "exactly one woman in frame, nobody else visible";
    case 1:
      return eng
        ? "one woman and one man"
        : "one woman and one man, both fully visible in the room";
    case 2:
      return eng ? "one woman and two men" : "one woman and two men, all three fully visible in the room";
    case 3:
      return wahl?.art === "anal_ihm"
        ? "one man in frame, the woman behind him"
        : "exactly one man in frame, nobody else visible";
    default:
      return "";
  }
}

export function buildPrompt(wahl) {
  const fest = [];
  const weich = [];

  const fern = wahl?.quelle === 2;
  fest.push(fern
    ? "amateur photo, shot on a phone from a distance, nobody holding it"
    : "amateur photo, shot handheld on a phone, natural skin texture");

  const refs = refsText(wahl);
  if (refs) fest.push(refs);

  const art = artVon(wahl);
  const pose = poseVon(wahl);
  if (art) fest.push(`action: ${en(art.label)}`);
  if (wahl?.werkzeug && art?.werkzeuge) {
    fest.push(`tool: ${en(art[wahl.werkzeug]?.label ?? wahl.werkzeug)}`);
  }
  if (wahl?.ort) fest.push(`place: ${en(wahl.ort)}`);
  if (pose) fest.push(pose.text);
  if (art && !pose) fest.push("no fixed position, the whole body stays in frame");

  const tiefe = tiefeSatz(wahl);
  if (tiefe) fest.push(`depth: ${mitZiel(tiefe[3], wahl)}`);

  if (wahl?.haende && wahl?.haende !== "frei") {
    if (FESSELN.includes(wahl.haende) || wahl.haende === "Fußfesseln") fest.push(`restraint: ${en(wahl.haende)}`);
    else fest.push(`his hand: ${en(wahl.haende)}`);
  }

  if (wahl?.fluessigkeit && wahl.fluessigkeit !== "kein") {
    fest.push(`${en(wahl.fluessigkeit)}, short strands only`);
  }

  const cam = camText(wahl);
  if (cam) fest.push(`camera: ${cam}`);

  const framing = anschnittText(wahl);
  if (framing) fest.push(`framing: ${framing}`);

  const b = bildSatz(wahl);
  if (b) {
    if (art?.ihrGesicht) fest.push("her face and what her hands do both inside the frame, nothing between them and the lens");
    if (b.ihr && b.sein) fest.push("both faces inside the frame");
    else if (b.ihr && b.refs !== 0 && b.refs !== 4) fest.push("her face inside the frame, his head out of frame");
    else if (b.sein && !b.ihr) fest.push("his face inside the frame, her head out of frame");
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

  const harte = tiefe ? `critical geometry, do not change: ${mitZiel(tiefe[2], wahl)}` : "";
  const baue = (weiche) => [...fest, ...weiche, harte].filter(Boolean).join(". ").replace(/\.\./g, ".");

  let text = baue(weich);
  const rest = [...weich];
  while (text.length > GRENZE && rest.length) {
    rest.pop();
    text = baue(rest);
  }
  if (text.length > GRENZE) text = text.slice(0, GRENZE).trimEnd();

  return text.endsWith(".") ? text : text.replace(/[,.]?\s*$/, "") + ".";
}

export function buildNegative(wahl) {
  const art = artVon(wahl);
  const pose = poseVon(wahl);
  const tiefe = tiefeSatz(wahl);
  const b = bildSatz(wahl);
  const g = gesichtSatz(wahl);
  const teile = [...NEGREF];

  if (art?.neg) teile.push(...art.neg);
  if (wahl?.werkzeug && art?.[wahl.werkzeug]?.neg) teile.push(...art[wahl.werkzeug].neg);
  if (pose?.neg) teile.push(...pose.neg);
  if (tiefe?.[4]) teile.push(tiefe[4]);
  if (b?.neg) teile.push(...b.neg);
  if (b?.crop && ANSCHNITT_NEG[b.crop]) teile.push(...ANSCHNITT_NEG[b.crop]);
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

  if (wahl?.kamera && CAMS[wahl.kamera]?.neg) teile.push(...CAMS[wahl.kamera].neg);

  if (wahl?.fluessigkeit && wahl.fluessigkeit !== "kein") teile.push(...NEGFLUID);

  if (wahl?.aufnahme === "heimlich") {
    teile.push(...NEGHEIMLICH.filter((n) => !(g?.id?.startsWith("kamera") && n.includes("eye contact"))));
  }

  if (wahl?.negativ) teile.push(wahl.negativ.trim());

  const text = [...new Set(teile.filter(Boolean))].join(", ");
  return text.length > NEG_MAX ? text.slice(0, NEG_MAX).trimEnd() : text;
}