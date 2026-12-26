// promptBaukasten.js
import {
  ART, ART_ORDER, BLOECKE, CAMS, FOCUS, GRENZE, LEER, LOOKS, NEG_MAX,
  NEGFLUID, NEGHEIMLICH, NEGERWISCHT, NEGREF, ORTE, ORT_TYPEN, POV_ACHSEN,
  QUELLEN, REFS, SELF_CAMERAS, SOURCE_CAMERAS, THIRD_CAMERAS,
  KLEIDUNG, FESSELN, FESSELN_OHNE_HALT, FLUESSIG, FLUESSIG_OHNE_SIE, MENGE,
  NEBEN, AUFNAHME, AUSDRUCK, POSITIONEN, SCHAERFE, STELLUNGEN, ZWEI_MANN,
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
  "Hände über dem Kopf",
  "Hände ans Bett",
  "Hände auf dem Rücken",
  "an den Stuhl",
  "gespreizt",
];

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

function ortsTypen(ort) {
  return ORT_TYPEN[ort] ?? [];
}

export function aktionenFuer(wahl) {
  const r = wahl?.refs;
  const alle = ART_ORDER.filter((id) => ART[id]);
  if (r === null || r === undefined) return alle;
  if (r === 2) return ["zwei_maenner"];
  if (r === 3) return ["anal_ihn"];
  if (r === 0 || r === 4) {
    return alle.filter((id) => !["anal_ihn", "reiten", "stehen_bett", "zwei_maenner"].includes(id));
  }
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
  const typen = ortsTypen(wahl.ort);
  return liste.filter((p) => typen.includes(p.ort));
}

export function orteFuer(wahl) {
  const art = artVon(wahl);
  if (!art) return ORTE;
  const typen = new Set(allePosen(art).map((p) => p.ort));
  return ORTE.filter((o) => ortsTypen(o).some((t) => typen.has(t)));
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
  if (!wahl?.ort) return FESSELN_OHNE_HALT;
  const typen = ortsTypen(wahl.ort);
  const halt = typen.includes("kanten") || typen.includes("wand");
  return halt ? FESSELN : FESSELN_OHNE_HALT;
}

export function fluessigFuer(wahl) {
  if (wahl?.refs === 3) return FLUESSIG_OHNE_SIE;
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
  const typen = ortsTypen(ort);
  return liste.find((p) => typen.includes(p.ort))?.id ?? null;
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
    case 0: return "only the woman in frame, the man is the camera";
    case 1: return "the woman and the man, both in frame";
    case 2: return "the woman and two men";
    case 3: return "only the man in frame, the woman is the camera";
    case 4: return "the woman in frame, the man stays outside the frame";
    default: return "";
  }
}

export function buildPrompt(wahl) {
  const teile = [];
  teile.push("amateur photo, shot handheld on a phone, natural skin texture");
  if (wahl?.look) teile.push(`light: ${wahl.look.toLowerCase()}`);

  const refs = refsText(wahl?.refs);
  if (refs) teile.push(refs);

  const art = artVon(wahl);
  const pose = poseVon(wahl);
  if (art) teile.push(`action: ${art.label.toLowerCase()}`);
  if (wahl?.werkzeug && art?.werkzeuge) {
    teile.push(`tool: ${(art[wahl.werkzeug]?.label ?? wahl.werkzeug).toLowerCase()}`);
  }
  if (pose) teile.push(pose.text);
  if (art && !pose) teile.push("no fixed position, the whole body stays in frame");

  const tiefe = tiefeSatz(wahl);
  if (tiefe) teile.push(`${tiefe[2]}, ${tiefe[3]}`);

  if (wahl?.ort) teile.push(`place: ${wahl.ort.toLowerCase()}`);
  if (wahl?.kleidung) teile.push(`clothing: ${wahl.kleidung.toLowerCase()}`);
  if (wahl?.fesseln && wahl.fesseln !== "keine") teile.push(`restraint: ${wahl.fesseln.toLowerCase()}`);

  if (wahl?.fluessig && wahl.fluessig !== "kein") {
    const menge = wahl?.menge ?? "wenig";
    teile.push(`${wahl.fluessig.toLowerCase()} in small amount (${menge}), short strands only`);
  }

  if (wahl?.quelle !== null && wahl?.quelle !== undefined && QUELLEN[wahl.quelle]) {
    teile.push(`camera held by: ${QUELLEN[wahl.quelle].toLowerCase()}`);
  }
  if (wahl?.kamera && CAMS[wahl.kamera]) teile.push(`camera: ${CAMS[wahl.kamera].winkel}`);
  if (wahl?.position) teile.push(`his position: ${wahl.position.toLowerCase()}`);
  if (wahl?.neben) teile.push(`his free hand: ${wahl.neben.toLowerCase()}`);

  if (wahl?.aufnahme && wahl.aufnahme !== "normal") {
    if (wahl.aufnahme === "erwischt") {
      teile.push("secretly photographed, caught in the moment, she just noticed the phone");
      if (wahl?.ausdruck) teile.push(`her expression: ${wahl.ausdruck}`);
    } else {
      teile.push("secretly photographed, off-centre framing, slightly tilted, mild noise");
    }
  }

  if (wahl?.focus) teile.push(`sharp focus on: ${wahl.focus.toLowerCase()}, the rest slightly softer`);
  if (wahl?.zusatz) teile.push(wahl.zusatz.trim());
  if (wahl?.prompt) teile.push(wahl.prompt.trim());

  const text = teile.filter(Boolean).join(". ").replace(/\.\./g, ".");
  return text.length > GRENZE ? text.slice(0, GRENZE).trimEnd() : text;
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

  if (wahl?.fluessig && wahl.fluessig !== "kein") teile.push(...NEGFLUID);
  if (wahl?.aufnahme && wahl.aufnahme !== "normal") {
    teile.push(...(wahl.aufnahme === "erwischt" ? NEGERWISCHT : NEGHEIMLICH));
  }

  if (wahl?.negativ) teile.push(wahl.negativ.trim());

  const text = [...new Set(teile.filter(Boolean))].join(", ");
  return text.length > NEG_MAX ? text.slice(0, NEG_MAX).trimEnd() : text;
}