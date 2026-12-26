// promptBaukasten.js
import {
  ART, ART_ORDER, BLOECKE, CAMS, EN, FOCUS, GRENZE, LEER, LOOKS, NEG_MAX,
  NEGFLUID, NEGHEIMLICH, NEGERWISCHT, NEGPOV, NEGREF, ORTE, POV_ACHSEN,
  TIE, STUHL, QUELLEN, REFS, SELF_CAMERAS, SOURCE_CAMERAS, THIRD_CAMERAS,
  KLEIDUNG, FESSELN, FESSELN_OHNE_HALT, FLUESSIG, FLUESSIG_OHNE_SIE,
  FLUESSIG_OHNE_VULVA, MENGE, NEBEN, AUFNAHME, AUSDRUCK, POSITIONEN,
  SCHAERFE, STELLUNGEN, ZWEI_MANN,
} from "./promptBloecke";

export * from "./promptBloecke";

const LEER_ART = { label: "", werkzeuge: null, stellungen: [], tiefe: [], neg: [] };

const ART_SAFE = new Proxy(ART, {
  get(ziel, key) {
    if (typeof key === "symbol") return undefined;
    return key in ziel ? ziel[key] : LEER_ART;
  },
});

export { ART_SAFE as ART };

const HANDFESSELN = [
  "Hände über dem Kopf", "Hände festgebunden", "Hände auf dem Rücken",
  "an den Stuhl", "gespreizt",
];

// Handlungen ohne sichtbare Vulva: kein Squirt.
const OHNE_VULVA = ["oral", "hand", "brueste", "schenkel"];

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

export function kamerasFuer(wahl) {
  const pose = poseVon(wahl);
  if (!pose) return [];
  const erlaubt = SOURCE_CAMERAS[wahl?.quelle ?? 0] ?? SELF_CAMERAS;
  let list = (pose.axes ?? []).filter((a) => erlaubt.includes(a));
  if (haendeBelegt(wahl)) list = list.filter((a) => !POV_ACHSEN.includes(a));
  return list;
}

export function kleidungFuer() {
  return KLEIDUNG;
}

export function fesselnFuer(wahl) {
  const ohneHalt = !wahl?.ort || !TIE.includes(wahl.ort);
  const basis = ohneHalt ? FESSELN_OHNE_HALT : FESSELN;
  if (wahl?.ort && !STUHL.includes(wahl.ort)) {
    return basis.filter((f) => f !== "an den Stuhl");
  }
  return basis;
}

export function fluessigFuer(wahl) {
  if (wahl?.refs === 3) return FLUESSIG_OHNE_SIE;
  if (wahl?.art && OHNE_VULVA.includes(wahl.art)) return FLUESSIG_OHNE_VULVA;
  return FLUESSIG;
}

export function positionenFuer(wahl) {
  const pose = poseVon(wahl);
  if (!pose || !POV_ACHSEN.includes(wahl?.kamera)) return [];
  return POSITIONEN;
}

export function nebenFuer(wahl) {
  if (haendeBelegt(wahl)) return NEBEN.filter((n) => n !== "Hand frei");
  return NEBEN;
}

export function schaerfeFuer() {
  return SCHAERFE;
}

export function startWerkzeug(artId) {
  const art = ART[artId];
  if (!art?.werkzeuge) return null;
  return art.werkzeuge[0] ?? null;
}

export function startPose(artId, werkzeug, ort) {
  const art = ART[artId];
  if (!art) return null;
  const liste = werkzeug ? art[werkzeug]?.stellungen : art.stellungen;
  if (!liste) return null;
  if (!ort) return liste[0]?.id ?? null;
  return liste.find((p) => (p.orte ?? []).includes(ort))?.id ?? null;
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
  const art = artVon(wahl);
  if (!art) return null;
  const liste = (wahl?.werkzeug ? art[wahl.werkzeug]?.tiefe : art.tiefe) ?? art.tiefe;
  if (!liste) return null;
  const idx = wahl?.tiefe ?? startTiefe(wahl);
  return liste[idx] ?? null;
}

export function plan(wahl) {
  const zeilen = [];
  const art = artVon(wahl);
  const pose = poseVon(wahl);
  const tiefe = tiefeSatz(wahl);
  if (art) zeilen.push({ label: BLOECKE[0].label, wert: art.label });
  if (wahl?.werkzeug && art?.werkzeuge) zeilen.push({ label: BLOECKE[1].label, wert: art[wahl.werkzeug]?.label ?? wahl.werkzeug });
  if (wahl?.ort) zeilen.push({ label: BLOECKE[2].label, wert: wahl.ort });
  if (pose) zeilen.push({ label: BLOECKE[3].label, wert: pose.label });
  if (tiefe) zeilen.push({ label: BLOECKE[4].label, wert: tiefe[0] });
  if (wahl?.kleidung) zeilen.push({ label: BLOECKE[5].label, wert: wahl.kleidung });
  if (wahl?.fesseln) zeilen.push({ label: BLOECKE[6].label, wert: wahl.fesseln });
  if (wahl?.fluessig) zeilen.push({ label: BLOECKE[7].label, wert: wahl.fluessig });
  if (wahl?.menge) zeilen.push({ label: BLOECKE[8].label, wert: wahl.menge });
  if (wahl?.quelle !== null && wahl?.quelle !== undefined) zeilen.push({ label: BLOECKE[9].label, wert: QUELLEN[wahl.quelle] });
  if (wahl?.ausdruck) zeilen.push({ label: BLOECKE[10].label, wert: wahl.ausdruck });
  if (wahl?.kamera && CAMS[wahl.kamera]) zeilen.push({ label: BLOECKE[11].label, wert: CAMS[wahl.kamera].label });
  if (wahl?.aufnahme) zeilen.push({ label: BLOECKE[12].label, wert: wahl.aufnahme });
  if (wahl?.position) zeilen.push({ label: BLOECKE[13].label, wert: wahl.position });
  if (wahl?.neben) zeilen.push({ label: BLOECKE[14].label, wert: wahl.neben });
  if (wahl?.refs !== null && wahl?.refs !== undefined) zeilen.push({ label: BLOECKE[15].label, wert: REFS[wahl.refs] });
  if (wahl?.look) zeilen.push({ label: BLOECKE[16].label, wert: wahl.look });
  if (wahl?.focus) zeilen.push({ label: BLOECKE[17].label, wert: wahl.focus });
  if (wahl?.zusatz) zeilen.push({ label: BLOECKE[18].label, wert: wahl.zusatz });
  return zeilen;
}

export function uebersicht(wahl) {
  return plan(wahl).map((z) => z.wert).join(" · ");
}

function refsText(refs) {
  switch (refs) {
    case 0: return "exactly one woman in frame, nobody else visible";
    case 1: return "one woman and one man, both fully visible";
    case 2: return "one woman and two men, all three fully visible";
    case 3: return "exactly one man in frame, nobody else visible";
    case 4: return "exactly one woman in frame, nobody else visible";
    default: return "";
  }
}

export function buildPrompt(wahl) {
  const teile = [];
  teile.push("amateur photo, shot handheld on a phone, natural skin texture");
  if (wahl?.look) teile.push(`light: ${en(wahl.look)}`);

  const refs = refsText(wahl?.refs);
  if (refs) teile.push(refs);

  const art = artVon(wahl);
  const pose = poseVon(wahl);
  if (art) teile.push(`action: ${en(art.label)}`);
  if (wahl?.werkzeug && art?.werkzeuge) {
    teile.push(`tool: ${en(art[wahl.werkzeug]?.label ?? wahl.werkzeug)}`);
  }
  if (wahl?.ort) teile.push(`place: ${en(wahl.ort)}`);
  if (pose) teile.push(pose.text);
  if (art && !pose) teile.push("no fixed position, the whole body stays in frame");

  const tiefe = tiefeSatz(wahl);
  if (tiefe) teile.push(`depth: ${tiefe[2]}. ${tiefe[3]}`);

  if (wahl?.kleidung) teile.push(`clothing: ${en(wahl.kleidung)}`);
  if (wahl?.fesseln && wahl.fesseln !== "keine") teile.push(`restraint: ${en(wahl.fesseln)}`);

  if (wahl?.fluessig && wahl.fluessig !== "kein") {
    const menge = en(wahl?.menge ?? "wenig");
    teile.push(`${en(wahl.fluessig)} in small amount (${menge}), short strands only`);
  }

  if (wahl?.quelle !== null && wahl?.quelle !== undefined && QUELLEN[wahl.quelle]) {
    teile.push(`camera held by: ${en(QUELLEN[wahl.quelle])}`);
  }
  if (wahl?.kamera && CAMS[wahl.kamera]) teile.push(`camera: ${CAMS[wahl.kamera].winkel}`);
  if (wahl?.position) teile.push(`his position: ${en(wahl.position)}`);
  if (wahl?.neben) teile.push(`his free hand: ${en(wahl.neben)}`);

  if (wahl?.aufnahme && wahl.aufnahme !== "normal") {
    if (wahl.aufnahme === "erwischt") {
      teile.push("secretly photographed, caught in the moment, she just noticed the phone");
      if (wahl?.ausdruck) teile.push(`her expression: ${en(wahl.ausdruck)}`);
    } else {
      teile.push("secretly photographed, off-centre framing, slightly tilted, mild noise");
    }
  }

  if (wahl?.focus) teile.push(`sharp focus on: ${en(wahl.focus)}, the rest slightly softer`);

  if (tiefe) teile.push(`critical geometry, do not change: ${tiefe[2]}`);

  if (wahl?.zusatz) teile.push(wahl.zusatz.trim());
  if (wahl?.prompt) teile.push(wahl.prompt.trim());

  const text = teile.filter(Boolean).join(". ").replace(/\.\./g, ".");
  const kurzText = text.length > GRENZE ? text.slice(0, GRENZE).trimEnd() : text;
  return kurzText.endsWith(".") ? kurzText : kurzText.replace(/[,.]?\s*$/, "") + ".";
}

export function buildNegative(wahl) {
  const art = artVon(wahl);
  const pose = poseVon(wahl);
  const tiefe = tiefeSatz(wahl);
  const teile = [...NEGREF];

  if (art?.neg) teile.push(...art.neg);
  if (wahl?.werkzeug && art?.[wahl.werkzeug]?.neg) teile.push(...art[wahl.werkzeug].neg);
  if (pose?.neg) teile.push(...pose.neg);
  if (tiefe?.[4]) teile.push(tiefe[4]);

  if (wahl?.kamera && POV_ACHSEN.includes(wahl.kamera)) teile.push(...NEGPOV);

  if (wahl?.fluessig && wahl.fluessig !== "kein") teile.push(...NEGFLUID);
  if (wahl?.aufnahme && wahl.aufnahme !== "normal") {
    teile.push(...(wahl.aufnahme === "erwischt" ? NEGERWISCHT : NEGHEIMLICH));
  }

  if (wahl?.negativ) teile.push(wahl.negativ.trim());

  const text = [...new Set(teile.filter(Boolean))].join(", ");
  return text.length > NEG_MAX ? text.slice(0, NEG_MAX).trimEnd() : text;
}