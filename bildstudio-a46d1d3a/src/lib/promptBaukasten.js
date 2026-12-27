// promptBaukasten.js
import {
  ART, ART_ORDER, ANSCHNITT, BLICK, CAMS, EN, ENG, FERN_CAMERAS, GRENZE, LEER,
  LOOKS, NAH_CAMS, NEG_MAX, NEGFERN, NEGFLUID, NEGHEIMLICH, NEGERWISCHT,
  NEGPENIS, NEGPOV, NEGREF, OHNE_FERN, ORTE, POV_ACHSEN, TIE, STUHL, QUELLEN,
  REFS, SELF_CAMERAS, SOURCE_CAMERAS, VON_OBEN, WEIT_CAMS, WEIT_FERN, KLEIDUNG,
  FESSELN, FESSELN_OHNE_HALT, FLUESSIG, FLUESSIG_OHNE_SIE, FLUESSIG_OHNE_VULVA,
  MENGE, NEBEN, AUFNAHME, AUSDRUCK, POSITIONEN, SCHAERFE,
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

const HANDFESSELN = [
  "Hände über dem Kopf", "Hände festgebunden", "Hände auf dem Rücken", "an den Stuhl",
];

const OHNE_VULVA = ["oral", "hand", "brueste", "schenkel"];
const VOR_BETT = ["Bett", "Couch", "Hotelzimmer", "Sessel"];
const SPUERBAR = [
  "solo", "fingern", "dildo", "lecken", "oral", "anal", "reiten",
  "stehen_bett", "zwei_maenner", "anal_ihn",
];
// Handlungen, in denen der Penis eindringt.
const EINDRINGT = ["anal", "reiten", "stehen_bett", "zwei_maenner"];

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
  if (art.werkzeuge) {
    return art.werkzeuge.flatMap((w) => art[w]?.stellungen ?? []);
  }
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
  return Boolean(wahl?.fesseln && HANDFESSELN.includes(wahl.fesseln));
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

// ---------- Stufen ----------

export function aktionenFuer(wahl) {
  const r = wahl?.refs;
  const alle = ART_ORDER.filter((id) => ART[id]);
  if (r === null || r === undefined) return alle;
  if (r === 2) return ["zwei_maenner"];
  if (r === 3) return ["anal_ihn"];
  if (r === 0 || r === 4) return ["solo", "fingern", "dildo", "lecken"];
  return alle.filter((id) => id !== "zwei_maenner");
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

export function quellenFuer(wahl) {
  const ohne = wahl?.ort && OHNE_FERN.includes(wahl.ort);
  if (wahl?.ort && ENG.includes(wahl.ort)) return ohne ? [0, 1] : [0, 1, 3];
  return ohne ? [0, 1, 2] : [0, 1, 2, 3];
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

  if (q === 3) {
    let fern = fernKameras(wahl);
    if (wahl?.tiefe === 0 && SPUERBAR.includes(wahl?.art)) {
      fern = fern.filter((a) => !VON_OBEN.includes(a));
    }
    return fern;
  }

  const erlaubt = SOURCE_CAMERAS[q] ?? SELF_CAMERAS;
  let list = (pose.axes ?? []).filter((a) => erlaubt.includes(a));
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

export function positionenFuer(wahl) {
  const pose = poseVon(wahl);
  if (!pose || !POV_ACHSEN.includes(wahl?.kamera)) return [];
  if (wahl?.ort && !VOR_BETT.includes(wahl.ort)) {
    return POSITIONEN.filter((p) => p !== "vor dem Bett");
  }
  return POSITIONEN;
}

export function anschnittFuer(wahl) {
  if (wahl?.kamera === "macro") return ANSCHNITT.filter((a) => a.id === "kontakt");
  const fern = String(wahl?.kamera ?? "").startsWith("fern_");
  return ANSCHNITT.filter((a) => {
    if (a.id === "gesicht") return wahl?.art === "oral" || wahl?.art === "lecken";
    if (a.id === "kontakt") return NAH_CAMS.includes(wahl?.kamera);
    if (a.id === "unterkoerper") return !WEIT_CAMS.includes(wahl?.kamera);
    if (a.id === "ganz") return true;
    return !fern;
  });
}

export function nebenFuer(wahl) {
  if (haendeBelegt(wahl)) return NEBEN.filter((n) => n !== "Hand frei");
  return NEBEN;
}

export function fesselnFuer(wahl) {
  const ohneHalt = !wahl?.ort || !TIE.includes(wahl.ort);
  const basis = ohneHalt ? FESSELN_OHNE_HALT : FESSELN;
  if (wahl?.ort && !STUHL.includes(wahl.ort)) {
    return basis.filter((f) => f !== "an den Stuhl");
  }
  return basis;
}

export function kleidungFuer() {
  return KLEIDUNG;
}

export function fluessigFuer(wahl) {
  if (wahl?.refs === 3) return FLUESSIG_OHNE_SIE;
  if (wahl?.art && OHNE_VULVA.includes(wahl.art)) return FLUESSIG_OHNE_VULVA;
  return FLUESSIG;
}

export function aufnahmeFuer(wahl) {
  const a = anschnittSatz(wahl);
  if (a?.id === "kontakt") return AUFNAHME.filter((v) => v !== "erwischt");
  return AUFNAHME;
}

export function blickFuer(wahl) {
  const a = anschnittSatz(wahl);
  if (a?.id === "kontakt") return BLICK.filter((b) => b.id === "zu" || b.id === "weg");
  if (wahl?.aufnahme === "erwischt") return BLICK;
  if (wahl?.aufnahme && wahl.aufnahme !== "normal") {
    return BLICK.filter((b) => b.id !== "kamera");
  }
  return BLICK;
}

export function lookFuer(wahl) {
  if (wahl?.fluessig && wahl.fluessig !== "kein") return LOOKS.filter((l) => l !== "Blitz");
  return LOOKS;
}

export function schaerfeFuer(wahl) {
  const a = anschnittSatz(wahl);
  if (a?.id === "kontakt") return SCHAERFE.filter((s) => s !== "Gesicht");
  return SCHAERFE;
}

export function startTiefe(wahl) {
  const pose = poseVon(wahl);
  if (pose?.depthDefault !== undefined) return pose.depthDefault;
  return artVon(wahl)?.depthDefault ?? 0;
}

export function startOrt(wahl) {
  return orteFuer(wahl)[0] ?? null;
}

function tiefeSatz(wahl) {
  const liste = tiefenListe(wahl);
  if (!liste.length) return null;
  return liste[stufeIndex(wahl)] ?? null;
}

function anschnittSatz(wahl) {
  if (wahl?.kamera === "macro") return ANSCHNITT.find((a) => a.id === "kontakt") ?? null;
  return ANSCHNITT.find((a) => a.id === wahl?.anschnitt) ?? null;
}

function blickSatz(wahl) {
  return BLICK.find((b) => b.id === wahl?.blick) ?? null;
}

function camText(wahl) {
  const cam = CAMS[wahl?.kamera];
  if (!cam) return "";
  if (wahl?.quelle === 3) return cam.fern ?? "";
  const solo = [0, 3, 4].includes(wahl?.refs);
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

  if (!POV_ACHSEN.includes(w.kamera)) w.position = null;
  else if (w.position && !positionenFuer(w).includes(w.position)) w.position = null;

  const anschnitte = anschnittFuer(w).map((a) => a.id);
  if (w.anschnitt && !anschnitte.includes(w.anschnitt)) w.anschnitt = null;
  if (w.quelle === 3 && !w.anschnitt) w.anschnitt = "ganz";

  const neben = nebenFuer(w);
  if (w.neben && !neben.includes(w.neben)) w.neben = null;

  const fluessig = fluessigFuer(w);
  if (w.fluessig && !fluessig.includes(w.fluessig)) {
    w.fluessig = null;
    w.menge = null;
  }
  if (!w.fluessig || w.fluessig === "kein") w.menge = null;
  if (w.menge && !MENGE.includes(w.menge)) w.menge = null;

  if (w.aufnahme && !aufnahmeFuer(w).includes(w.aufnahme)) w.aufnahme = null;
  if (w.ausdruck && w.aufnahme !== "erwischt") w.ausdruck = null;

  const blicke = blickFuer(w).map((b) => b.id);
  if (w.blick && !blicke.includes(w.blick)) w.blick = null;

  if (w.look && !lookFuer(w).includes(w.look)) w.look = null;
  if (w.focus && !schaerfeFuer(w).includes(w.focus)) w.focus = null;

  return w;
}

export function grund(feld, wert) {
  if (feld === "refs") return "";
  if (feld === "art") return "Passt nicht zu der Personenzahl.";
  if (feld === "werkzeug") return "Gehört nicht zu dieser Handlung.";
  if (feld === "ort") return "An diesem Ort geht die Handlung nicht.";
  if (feld === "stellung") return "An diesem Ort nicht möglich.";
  if (feld === "tiefe") return "Von oben liegt sein Körper davor.";
  if (feld === "quelle") return "Hier gibt es keine Ablage für die Kamera.";
  if (feld === "kamera") return "Für Haltung und Quelle gibt es den Winkel nicht.";
  if (feld === "position") return "Nur bei einer POV-Kamera.";
  if (feld === "anschnitt" && wert === "gesicht") return "Ihr Gesicht ist nur beim Blasen und Lecken am Kontakt.";
  if (feld === "anschnitt" && wert === "kontakt") return "Dafür muss die Kamera nah sein.";
  if (feld === "anschnitt" && wert === "unterkoerper") return "Bei einem weiten Winkel zu wenig Bild.";
  if (feld === "neben" && wert === "Hand frei") return "Beide Hände sind belegt.";
  if (feld === "fesseln") return "An diesem Ort gibt es keinen Anhaltspunkt.";
  if (feld === "fluessig") return "Geht bei dieser Handlung nicht.";
  if (feld === "aufnahme" && wert === "erwischt") return "Dafür muss ihr Gesicht im Bild sein.";
  if (feld === "blick" && wert === "kamera") return "Sie schaut nicht in die Linse, wenn sie heimlich fotografiert wird.";
  if (feld === "blick") return "Ihr Gesicht ist nicht im Bild.";
  if (feld === "look" && wert === "Blitz") return "Nasses Licht spiegelt beim Blitz.";
  if (feld === "focus" && wert === "Gesicht") return "Ihr Gesicht ist nicht im Bild.";
  return "Passt gerade nicht.";
}

// ---------- Prompt ----------

export function plan(wahl) {
  const zeilen = [];
  const art = artVon(wahl);
  const pose = poseVon(wahl);
  const tiefe = tiefeSatz(wahl);
  const anschnitt = anschnittSatz(wahl);
  const blick = blickSatz(wahl);
  if (wahl?.refs !== null && wahl?.refs !== undefined) zeilen.push({ label: "Wer ist im Bild", wert: REFS[wahl.refs] });
  if (art) zeilen.push({ label: "Was passiert", wert: art.label });
  if (wahl?.werkzeug && art?.werkzeuge) zeilen.push({ label: "Womit", wert: art[wahl.werkzeug]?.label ?? wahl.werkzeug });
  if (tiefe) zeilen.push({ label: "Wie tief", wert: tiefe[0] });
  if (wahl?.ort) zeilen.push({ label: "Wo genau", wert: wahl.ort });
  if (pose) zeilen.push({ label: "Haltung", wert: pose.label });
  if (wahl?.quelle !== null && wahl?.quelle !== undefined) zeilen.push({ label: "Wie wird aufgenommen", wert: QUELLEN[wahl.quelle] });
  if (wahl?.kamera && CAMS[wahl.kamera]) zeilen.push({ label: "Kamerawinkel", wert: CAMS[wahl.kamera].label });
  if (wahl?.position) zeilen.push({ label: "Deine Position", wert: wahl.position });
  if (anschnitt) zeilen.push({ label: "Anschnitt", wert: anschnitt.label });
  if (wahl?.neben) zeilen.push({ label: "Freie Hand", wert: wahl.neben });
  if (wahl?.fesseln) zeilen.push({ label: "Fesseln", wert: wahl.fesseln });
  if (wahl?.kleidung) zeilen.push({ label: "Kleidung", wert: wahl.kleidung });
  if (wahl?.fluessig) zeilen.push({ label: "Flüssigkeit", wert: wahl.fluessig });
  if (wahl?.menge) zeilen.push({ label: "Menge", wert: wahl.menge });
  if (wahl?.aufnahme) zeilen.push({ label: "Aufnahme", wert: wahl.aufnahme });
  if (blick) zeilen.push({ label: "Ihr Blick", wert: blick.label });
  if (wahl?.ausdruck) zeilen.push({ label: "Ausdruck", wert: wahl.ausdruck });
  if (wahl?.look) zeilen.push({ label: "Licht", wert: wahl.look });
  if (wahl?.focus) zeilen.push({ label: "Schärfe", wert: wahl.focus });
  if (wahl?.zusatz) zeilen.push({ label: "Zusatz", wert: wahl.zusatz });
  return zeilen;
}

export function uebersicht(wahl) {
  return plan(wahl).map((z) => z.wert).join(" · ");
}

function refsText(wahl) {
  const pov = POV_ACHSEN.includes(wahl?.kamera);
  const fern = wahl?.quelle === 3;
  const ganz = wahl?.anschnitt === "ganz" || (!wahl?.anschnitt && fern);
  const beide = pov || !ganz ? "one woman and one man" : "one woman and one man, both fully visible in the room";
  switch (wahl?.refs) {
    case 0: return "exactly one woman in frame, nobody else visible";
    case 1: return beide;
    case 2: return pov || !ganz ? "one woman and two men" : "one woman and two men, all three fully visible in the room";
    case 3: return wahl?.art === "anal_ihn"
      ? "one man in frame, the woman only as her hands and mouth at his anus"
      : "exactly one man in frame, nobody else visible";
    case 4: return "exactly one woman in frame, nobody else visible";
    default: return "";
  }
}

export function buildPrompt(wahl) {
  const fest = [];
  const weich = [];

  const fern = wahl?.quelle === 3;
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

  if (wahl?.kleidung) fest.push(`clothing: ${en(wahl.kleidung)}`);
  if (wahl?.fesseln && wahl.fesseln !== "keine") fest.push(`restraint: ${en(wahl.fesseln)}`);

  if (wahl?.fluessig && wahl.fluessig !== "kein") {
    const menge = en(wahl?.menge ?? "wenig");
    fest.push(`${en(wahl.fluessig)} in small amount (${menge}), short strands only`);
  }

  const cam = camText(wahl);
  if (cam) fest.push(`camera: ${cam}`);
  if (wahl?.position) fest.push(`his position: ${en(wahl.position)}`);
  if (wahl?.neben) fest.push(`his free hand: ${en(wahl.neben)}`);

  const anschnitt = anschnittSatz(wahl);
  if (anschnitt?.text) fest.push(`framing: ${anschnitt.text}`);

  if (wahl?.aufnahme && wahl.aufnahme !== "normal") {
    if (wahl.aufnahme === "erwischt") {
      fest.push("secretly photographed, caught in the moment, she just noticed the phone");
      if (wahl?.ausdruck) fest.push(`her expression: ${en(wahl.ausdruck)}`);
    } else {
      fest.push("secretly photographed, off-centre framing, slightly tilted, mild noise");
    }
  }

  const blick = blickSatz(wahl);
  if (blick) fest.push(`her eyes: ${blick.text}`);

  if (wahl?.look) weich.push(`light: ${en(wahl.look)}`);
  if (wahl?.focus) weich.push(`sharp focus on: ${en(wahl.focus)}, the rest slightly softer`);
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
  const anschnitt = anschnittSatz(wahl);
  const blick = blickSatz(wahl);
  const teile = [...NEGREF];

  if (art?.neg) teile.push(...art.neg);
  if (wahl?.werkzeug && art?.[wahl.werkzeug]?.neg) teile.push(...art[wahl.werkzeug].neg);
  if (pose?.neg) teile.push(...pose.neg);
  if (tiefe?.[4]) teile.push(tiefe[4]);
  if (anschnitt?.neg) teile.push(...anschnitt.neg);
  if (blick?.neg) teile.push(...blick.neg);

  // Sobald er eindringt: kein aufliegender Schaft, kein Hover.
  if (tiefe && stufeIndex(wahl) > 0 && EINDRINGT.includes(wahl?.art)) {
    teile.push(...NEGPENIS);
  }

  if (wahl?.quelle === 3) teile.push(...NEGFERN);
  else if (wahl?.kamera && POV_ACHSEN.includes(wahl.kamera)) teile.push(...NEGPOV);

  if (wahl?.fluessig && wahl.fluessig !== "kein") teile.push(...NEGFLUID);

  if (wahl?.aufnahme && wahl.aufnahme !== "normal") {
    if (wahl.aufnahme === "erwischt") {
      teile.push(...NEGERWISCHT);
    } else {
      teile.push(...NEGHEIMLICH.filter((n) => !(blick?.id === "kamera" && n.includes("eye contact"))));
    }
  }

  if (wahl?.negativ) teile.push(wahl.negativ.trim());

  const text = [...new Set(teile.filter(Boolean))].join(", ");
  return text.length > NEG_MAX ? text.slice(0, NEG_MAX).trimEnd() : text;
}