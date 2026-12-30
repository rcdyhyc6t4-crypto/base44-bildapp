// Alles in einer Datei: Daten, Grenzen, Pruefungen, Satzbau
// Prompt-Saetze englisch, Negative in fester Reihenfolge: Personen, Koerper, Handlung, Format, Kamera

export const GRENZE = 1000;
export const NEG_MAX = 600;

export const schneide = (text, max = GRENZE) => {
  const t = String(text || "").trim();
  if (t.length <= max) return t;
  const stueck = t.slice(0, max);
  const letzte = stueck.lastIndexOf(" ");
  return (letzte > max * 0.7 ? stueck.slice(0, letzte) : stueck).trim();
};

export const schneideListe = (liste, max) => {
  const raus = [];
  let rest = max;
  for (const e of liste) {
    const t = String(e || "").trim();
    if (!t) continue;
    if (t.length + 3 > rest) continue;
    raus.push(t);
    rest -= t.length + 3;
  }
  return raus;
};

// ---------------------------------------------------------------- Negative
export const NEGEINZEL = [
  "no second man",
  "no second penis",
  "no second pair of legs",
  "no third hand",
  "exactly one man and one woman",
];

// Sie allein, Handy steht: gar kein Mann.
export const NEGALLEIN = [
  "no second man",
  "no man in frame",
  "no penis in frame",
  "no male body at the edge",
  "exactly one woman in frame",
];

// Sie allein, du filmst: nur dein Becken und Penis am unteren Rand.
export const NEGALLEINPOV = [
  "no second man",
  "no second penis",
  "no man in frame except his pelvis and penis at the bottom edge",
  "no second pair of legs",
  "exactly one woman and one penis at the edge",
];

export const NEGKOPF = ["no second head", "no second woman", "exactly two heads in frame"];
export const NEGKUSS = ["no kissing mouths", "no face to face kiss", "no mouth on her mouth"];

export const NEGMUND = [
  "no glans at the lips instead of the shaft in the mouth",
  "no second penis at her cheek",
  "no penis outside her mouth",
  "no tongue out under the shaft",
  "no closed lips over the glans",
  "no shaft in front of her face",
  "no hand covering the mouth",
];

export const NEGEINFUHR = [
  "no shaft lying flat on her belly",
  "no gap between his pelvis and her body",
  "no glans waiting at the entrance",
  "no penis in front of her instead of inside her",
];

export const NEGFINGER = [
  "no fingers in her mouth",
  "no hand at her cheek",
  "no fingers on her belly instead of inside",
  "no fingers in the wrong hole",
  "no spread fingers, no fist",
];

export const NEGPENIS = [
  "no bent glans",
  "no swollen shaft",
  "no missing thumb",
  "no oversized penis",
  "no huge glans",
  "no long thick shaft",
  "no exaggerated porn size",
];
export const NEGACHSE = ["no twisted torso", "no head turned backwards", "no impossible hip angle"];
export const NEGARM = ["no arm through the body", "no third arm", "no hand without an owner"];
export const NEGTOY = ["no toy held instead of inserted", "no toy floating", "no second toy"];
export const NEGDILDO = ["no dildo in front of the body", "no gap between dildo and body"];
export const NEGREF = ["no different body", "no different face", "no other woman"];
export const NEGGESICHT = ["no cropped face", "no face turned away"];
export const TIEFE_NEG = ["no glans outside the body"];
export const ART_NEG = ["no wrong hole", "no second act"];
export const SPIELART_NEG = ["no second man", "no man in frame"];
export const ACHSE_NEG = ["no wrong angle"];
export const ANSCHNITT_NEG = ["no cropped limbs", "no cut off head"];
export const NEGSPERMA = ["no cum", "no white drops on the skin"];
export const NEGSQUIRT = ["no squirting"];
export const NEGAUSDRUCK = ["no smiling", "no neutral blank face", "no looking away"];

// Mass: eigenes Feld, steht immer frueh und wird nicht gekuerzt.
export const PENIS_MASS =
  "his penis short and slim, about as long as a hand is wide, at most one and a half hand widths, glans proportionate to the shaft";

export const PENIS_MASS_TEXT = "kurz und schmal, eine Handbreit, höchstens eineinhalb";

export const MOTIV_FEST = [
  "amateur, real skin, phone photo, natural light, no studio look",
  "shaft, scrotum and vulva hairless",
];

export const MOTIV_ALLEIN = [
  "amateur, real skin, phone photo, natural light, no studio look",
  "vulva hairless",
];

// ---------------------------------------------------------------- Orte
export const ORTE = [
  { id: "bett", label: "Bett", k: ["lie", "kante", "sitz"], text: "on a bed with white sheets" },
  { id: "bettkante", label: "Bettkante", k: ["kante"], text: "over the edge of the bed, floor below" },
  { id: "sofa", label: "Sofa", k: ["lie", "sitz", "kante"], text: "on a grey fabric sofa" },
  { id: "sessel", label: "Sessel", k: ["sitz", "sitz_hoch"], text: "in a wide armchair" },
  { id: "stuhl", label: "Stuhl", k: ["sitz", "sitz_hoch"], text: "on a wooden chair" },
  { id: "tisch", label: "Tisch", k: ["kante", "sitz_hoch"], text: "on the edge of the dining table" },
  { id: "kueche", label: "Kuechentheke", k: ["sitz_hoch", "steh", "wand"], text: "at the kitchen counter" },
  { id: "dusche", label: "Dusche", k: ["steh", "wand"], text: "in the shower, tiled wall" },
  { id: "wand", label: "Wand", k: ["steh", "wand"], text: "against the bedroom wall" },
  { id: "auto", label: "Auto", k: ["sitz", "auto"], text: "on the back seat of a car" },
  { id: "treppe", label: "Treppe", k: ["sitz", "kante"], text: "on a stair step" },
  { id: "boden", label: "Boden", k: ["lie", "vier"], text: "on a rug on the floor" },
  { id: "wiese", label: "Wiese", k: ["lie", "vier"], text: "on a blanket in the grass" },
];

export const orte = (k) => (k ? ORTE.filter((o) => o.k.includes(k)) : ORTE);

// ---------------------------------------------------------------- Haltungen
// k darf eine Liste sein: eine Stellung kann an mehreren Ortsarten gehen.
export const HALTUNGEN = [
  { id: "ruecken", label: "Sie liegt auf dem Ruecken", k: ["lie"], gesicht: "vorn", text: "she lies on her back, legs open, he between her thighs" },
  { id: "bauch", label: "Sie liegt auf dem Bauch", k: ["lie"], gesicht: "nein", text: "she lies on her stomach, hips raised, he kneels behind her" },
  { id: "seitlich", label: "Sie liegt seitlich", k: ["lie"], gesicht: "schulter", text: "she lies on her side, upper leg bent, he behind her" },
  { id: "neunundsechzig", label: "Sie liegt verkehrt herum ueber dir", k: ["lie"], gesicht: "schulter",
    einKoerper: "one female body: her head at the shaft, her body from there across his chest, her pelvis over his face, her knees beside his ears",
    text: "he lies on his back, she is over him the other way round, her mouth at the shaft, the shaft straight towards his pelvis, his mouth on her vulva, lips around the clitoris, not on her mouth" },
  { id: "vier", label: "Sie auf allen vieren", k: ["vier"], gesicht: "nein", text: "she rests on hands and knees, back arched, he kneels behind her" },
  { id: "kante_lieg", label: "Sie liegt mit dem Kopf ueber der Kante", k: ["kante"], gesicht: "schulter", text: "she lies on the edge, head hanging down, he stands in front" },
  { id: "kante_sitz", label: "Sie sitzt auf der Kante", k: ["kante"], gesicht: "vorn", text: "she sits wide legged on the edge, feet on the floor, he between them" },
  { id: "kante_steht", label: "Sie steht vorn ueber gebeugt", k: ["kante"], gesicht: "schulter", steht: true, text: "she stands bent forward, hands braced, he stands upright behind her" },
  { id: "knieend", label: "Sie kniet vor dir", k: ["kante", "steh", "sitz", "lie"], gesicht: "vorn", text: "she kneels in front of him, upper body upright, face towards him, his hands at her head" },
  { id: "sitz_schoss", label: "Sie sitzt auf ihm", k: ["sitz"], gesicht: "vorn", text: "she sits on his lap, face towards him" },
  { id: "sitz_reiten", label: "Sie reitet auf ihm", k: ["sitz"], gesicht: "vorn", text: "she rides him, upper body upright, face towards the camera" },
  { id: "hoch_sitz", label: "Sie sitzt erhoeht", k: ["sitz_hoch"], gesicht: "vorn", text: "she sits raised, pelvis on the edge, legs hanging down" },
  { id: "steht_vorn", label: "Sie steht, er von vorn", k: ["steh"], gesicht: "vorn", text: "she stands, one leg lifted, he stands in front of her" },
  { id: "steht_wand", label: "Sie steht an der Wand", k: ["steh", "wand"], gesicht: "schulter", text: "she stands with her back against the wall, he in front of her" },
  { id: "steht_hinten", label: "Sie steht, er von hinten", k: ["steh"], gesicht: "nein", text: "she stands bent forward, he stands upright behind her" },
  { id: "auto_sitz", label: "Sie sitzt im Auto", k: ["sitz", "auto"], gesicht: "vorn", text: "she sits on the back seat, door open, legs out" },
];

// Stellungen ohne ihn: eigener Text, damit kein Mann beschrieben wird.
export const HALTUNG_ALLEIN = {
  ruecken: "she lies on her back, legs open, one knee drawn up",
  bauch: "she lies on her stomach, hips slightly raised, hand under her hips",
  seitlich: "she lies on her side, upper leg bent, top hand between the legs",
  vier: "she rests on one elbow and her knees, back arched, one hand between the legs",
  kante_lieg: "she lies on the edge, head hanging down, one hand between the legs",
  kante_sitz: "she sits wide legged on the edge, feet on the floor, leaning back on one arm",
  kante_steht: "she stands bent forward, one hand braced, the other between the legs",
  knieend: "she kneels upright, one hand between the legs",
  hoch_sitz: "she sits raised, pelvis on the edge, legs hanging down",
  steht_vorn: "she stands, one leg lifted onto something",
  steht_wand: "she stands with her back against the wall, one foot raised",
  steht_hinten: "she stands bent forward, weight on one hand",
  auto_sitz: "she sits on the back seat, door open, legs out",
};

export const haltungSatz = (id) => HALTUNGEN.find((h) => h.id === id)?.text || "";

const ks = (h) => (Array.isArray(h?.k) ? h.k : h?.k ? [h.k] : []);

// ---------------------------------------------------------------- Tiefe
export const TIEFE_ANKER = {
  0: "glans at the entrance, nothing inside",
  1: "glans and front half inside, back half outside, no gap",
  2: "shaft inside to the base, his pelvis flat against her, only the testicles outside",
  3: "in all the way, pelvis pressing her flat, nothing of the shaft visible",
};

export const TIEFE_TEXT = { 0: "nur anreiben", 1: "halb", 2: "ganz", 3: "tief" };

const LOCH = { v: "her vagina", a: "her anus", m: "her mouth" };

export const einfuhrSatz = (tiefe, loch = "v") => {
  const l = LOCH[loch] || LOCH.v;
  const t = Number(tiefe) || 0;
  if (loch === "m") return "shaft inside her mouth up to the middle, lips sealed around the shaft behind the glans, cheeks slightly hollowed, tongue pressed to the underside";
  if (t === 0) return `glans resting at the entrance of ${l}, nothing inside`;
  if (t === 1) return `glans and front half inside ${l}, back half outside, no gap between pelvis and body`;
  if (t === 2) return `shaft inside ${l} to the base, his pelvis flat against her, only the testicles outside, no gap`;
  return `he is inside ${l} all the way, pelvis pressing her flat, nothing of the shaft visible`;
};

// Welche Tiefen eine Handlung ueberhaupt anbietet.
export const TIEFEN_FUER = { penis_v: [1, 3], penis_a: [1, 3], toy_v: [1, 2], toy_a: [1, 2] };
export const tiefenFuer = (aktId) => (TIEFEN_FUER[aktId] || []).map((id) => ({ wert: id, text: TIEFE_TEXT[id] }));

// Was steckt drin: Penis, Toy oder nichts.
export const werkzeugFuer = (aktId) => {
  if (aktId === "toy_v" || aktId === "toy_a") return "toy";
  if (aktId === "penis_v" || aktId === "penis_a") return "penis";
  if (aktId === "anreiben") return "reiben";
  if (aktId === "blasen") return "mund";
  if (aktId && (aktId.startsWith("fingern") || aktId.startsWith("er_fingert"))) return "finger";
  return null;
};

export const D_PENIS = ["anreiben", "halb", "ganz", "tief"];
export const D_PLUG = ["anreiben", "halb", "ganz"];
export const D_KETTE = ["kurz", "mittel", "lang"];
export const D_STRAP = ["anreiben", "halb", "ganz"];
export const D_ZUNGE_HIM = ["Eichel", "Schaft", "Hoden"];
export const PRO_SEITE = ["vorn", "hinten", "seitlich"];

// ---------------------------------------------------------------- Finger
export const FINGER = [
  { id: "sie_v1", label: "Sie fingert sich, ein Finger", wer: "sie", loch: "v", max: 1 },
  { id: "sie_v2", label: "Sie fingert sich, zwei Finger", wer: "sie", loch: "v", max: 2 },
  { id: "sie_a1", label: "Sie fingert sich im Po, ein Finger", wer: "sie", loch: "a", max: 1 },
  { id: "sie_a2", label: "Sie fingert sich im Po, zwei Finger", wer: "sie", loch: "a", max: 2 },
  { id: "er_v1", label: "Er fingert sie, ein Finger", wer: "er", loch: "v", max: 1 },
  { id: "er_v2", label: "Er fingert sie, zwei Finger", wer: "er", loch: "v", max: 2 },
  { id: "er_a1", label: "Er fingert sie im Po, ein Finger", wer: "er", loch: "a", max: 1 },
];

export const fingerSatz = ({ wer, hand, loch, anzahl }) => {
  const h = hand === "l" ? "left" : "right";
  const n = Number(anzahl) === 1 ? "one finger" : Number(anzahl) === 2 ? "two fingers together" : "three fingers together";
  const wem = wer === "er" ? "his" : "her";
  const l = LOCH[loch] || LOCH.v;
  const daumen = loch === "a" ? "thumb spreading the cheek" : "thumb on the clitoris";
  return `${wem} ${h} hand between the legs, ${n} up to the second knuckle inside ${l}, ${daumen}`;
};

// ---------------------------------------------------------------- Haende
export const haendeText = ({ fingerAktiv = false, quelle = 2, sieHand = null, allein = false, mund = false }) => {
  const teile = [];
  if (mund) teile.push("her free hand flat on his thigh");
  else if (fingerAktiv) {
    const frei = sieHand === "l" ? "right" : "left";
    teile.push(`her fingering hand stays between the legs, her ${frei} hand rests on her thigh`);
  } else teile.push("her left hand braced, her right hand on her thigh");

  if (allein) {
    if (quelle === 1) teile.push("his left hand holds the phone, his right hand out of frame");
    else teile.push("her free hand stays on her body, no man's hand in frame");
  } else if (mund) {
    if (quelle === 1) teile.push("his left hand holds the phone, his right hand at her head");
    else teile.push("his hands at the sides of her head");
  } else if (quelle === 1) teile.push("his left hand holds the phone, his right hand on her hip");
  else if (quelle === 3) teile.push("her free hand holds the phone, his right hand on her hip");
  else teile.push("his right hand on her hip, his left hand braced");

  teile.push("no hand unused");
  return teile.join(", ");
};

// ---------------------------------------------------------------- Toys
export const TOYS = [
  { id: "vib_klein", label: "Kleiner Vibrator", oeffnung: ["v"], text: "a small pink vibrator, 12 cm" },
  { id: "dildo_glas", label: "Glasdildo", oeffnung: ["v", "a"], text: "a clear glass dildo, rounded tip, 18 cm" },
  { id: "plug_metall", label: "Metallplug", oeffnung: ["a"], text: "a small silver metal plug" },
  { id: "plug_silikon", label: "Silikonplug", oeffnung: ["a"], text: "a black silicone plug" },
  { id: "kette", label: "Analkette", oeffnung: ["a"], text: "a silver anal chain" },
  { id: "strap", label: "Umschnallgurt", oeffnung: ["v", "a"], text: "a black strap-on harness" },
];

export const toysFuer = (loch) => TOYS.filter((t) => t.oeffnung.includes(loch));

export const toySatz = (id) => {
  const t = TOYS.find((x) => x.id === id);
  if (!t) return "";
  return `${t.text}, rounded tip first inside, base pointing out`;
};

// ---------------------------------------------------------------- Kleidung und Werkzeug
export const KLEIDUNG = [
  { id: "nackt", label: "nackt" },
  { id: "bh", label: "BH an" },
  { id: "shirt", label: "Shirt hoch" },
  { id: "slip", label: "Slip zur Seite" },
];

export const kleidungFuer = () => KLEIDUNG;

export const WERKZEUGE = [
  { id: "keins", label: "keins" },
  { id: "hand", label: "Hand" },
  { id: "toy", label: "Toy" },
];

export const werkzeugeFuer = (akt) =>
  akt === "toy_v" || akt === "toy_a" ? WERKZEUGE.filter((w) => w.id !== "keins") : WERKZEUGE;

// ---------------------------------------------------------------- Kamera
export const CAMS = [
  { id: "ich_koerper", label: "über meinen Körper", gruppe: "Ich filme", klasse: "selbst", gesicht: "nein", format: "9:16" },
  { id: "ich_nah", label: "ganz nah dran", gruppe: "Ich filme", klasse: "nah", gesicht: "nein", format: "4:3" },
  { id: "ich_oben", label: "von oben herab", gruppe: "Ich filme", klasse: "oben", gesicht: "vorn", format: "9:16" },
  { id: "handy_neben", label: "neben uns", gruppe: "Handy steht", klasse: "seitlich", gesicht: "schulter", format: "16:9" },
  { id: "handy_vorn", label: "vor uns", gruppe: "Handy steht", klasse: "vorn", gesicht: "vorn", format: "9:16" },
  { id: "handy_hinten", label: "hinter mir", gruppe: "Handy steht", klasse: "hinten", gesicht: "schulter", format: "9:16" },
  { id: "sie_handy", label: "Sie hält das Handy", gruppe: "Sie hält", klasse: "sie", gesicht: "vorn", format: "9:16" },
];

export const AUFNAHME = ["ich_koerper", "ich_nah", "ich_oben"];

export const KAMERA_TEXT = {
  ich_koerper: "POV, camera in the man's hand, only his pelvis and penis low in frame, looking over his body at her",
  ich_nah: "macro, camera close to the contact point, only that spot sharp, no face",
  ich_oben: "POV from above, camera in the man's hand, her face tipped up at the top looking into the lens, body below, his one penis from the side at the bottom, only his pelvis and one thigh at the edge",
  handy_neben: "phone standing beside both, both bodies fully in frame",
  handy_vorn: "phone standing in front of both on a surface, both faces visible",
  handy_hinten: "phone standing behind the man, looking over his shoulder at her",
  sie_handy: "she holds the phone, frontal from her hand, his body from the front",
};

// Sie allein: kein Mann im Kameratext, ausser seiner Hand am Handy.
export const ALLEIN_KAMERA = {
  ich_koerper: "POV from his hand, only his pelvis and penis at the bottom edge, her body and hands filling the frame",
  ich_nah: "macro, camera close to the contact point, only that spot sharp, no face",
  ich_oben: "POV from above, her face tipped up at the top looking into the lens, her hand between her legs below, only his one thigh at the edge",
  handy_neben: "phone standing beside her, her whole body in frame, her alone",
  handy_vorn: "phone standing in front of her on a surface, her face and body in frame, her alone",
  handy_hinten: "phone standing behind her, looking down her back at her hand",
  sie_handy: "she holds the phone, frontal from her hand, her alone",
};

export const FORMAT = { "9:16": "vertical 9:16", "4:3": "format 4:3", "16:9": "landscape 16:9" };
export const formatFuer = (id) => CAMS.find((c) => c.id === id)?.format || "9:16";

export const gesichtSichtbar = (camId, haltungId) => {
  const c = CAMS.find((x) => x.id === camId);
  const h = HALTUNGEN.find((x) => x.id === haltungId);
  if (!c || !h) return false;
  if (c.klasse === "nah") return false;
  if (h.gesicht === "vorn") return true;
  if (h.gesicht === "schulter") return c.klasse !== "selbst";
  return c.klasse === "vorn" || c.klasse === "oben" || c.klasse === "sie";
};

export const gesichtPflicht = (haltungId) => HALTUNGEN.find((x) => x.id === haltungId)?.gesicht === "vorn";

export const gesichtLage = (wahl) => {
  if (!wahl?.haltung || !wahl?.cam) return "kein Gesicht";
  if (!gesichtSichtbar(wahl.cam, wahl.haltung)) return "kein Gesicht im Bild";
  return gesichtPflicht(wahl.haltung) ? "ihr Gesicht im Bild" : "ihr Gesicht kann im Bild sein";
};

export const gesichtEnglisch = (wahl) => {
  if (!wahl?.haltung || !wahl?.cam) return "no face";
  if (!gesichtSichtbar(wahl.cam, wahl.haltung)) return "her face not in frame";
  return gesichtPflicht(wahl.haltung) ? "her face in frame" : "her face may be in frame";
};

// ---------------------------------------------------------------- Ausdruck, Sperma, Squirt
export const AUSDRUCK = [
  { id: "erregt", label: "erregt", text: "aroused expression, brows drawn" },
  { id: "mund_offen", label: "Mund offen", text: "mouth open, quiet moaning" },
  { id: "augen_zu", label: "Augen zu", text: "eyes closed, enjoying it" },
  { id: "blick", label: "Blick in die Kamera", text: "looking straight into the camera" },
  { id: "zusammen", label: "Zaehne zusammen", text: "teeth clenched" },
  { id: "ruhig", label: "ruhig", text: "calm expression" },
];

export const SPERMA = [
  { id: "bauch", label: "auf den Bauch", text: "he cums on her stomach, white drops on the skin, his penis outside" },
  { id: "po", label: "auf den Po", text: "he cums on her ass, white drops on the cheeks" },
  { id: "brust", label: "auf die Brust", text: "he cums on her chest, drops on the skin" },
  { id: "gesicht", label: "ins Gesicht", text: "he cums on her face, drops on cheek and lips" },
  { id: "mund", label: "in den Mund", text: "he cums into her open mouth, tongue out" },
  { id: "in_ihr", label: "in ihr", text: "he cums inside her, semen running out at the entrance" },
];

export const SQUIRT = [
  { id: "davor", label: "kurz davor", text: "she is close, fluid glistening at the entrance" },
  { id: "spritzt", label: "spritzt", text: "she squirts, clear fluid shooting out, splashes on his hand" },
];

export const ausdruckSatz = (id) => AUSDRUCK.find((a) => a.id === id)?.text || "";
export const spermaSatz = (id) => SPERMA.find((s) => s.id === id)?.text || "";
export const squirtSatz = (id) => SQUIRT.find((s) => s.id === id)?.text || "";

// ---------------------------------------------------------------- Handlungen
// Labels ohne Stellungsnamen: die Stellung steht in einem eigenen Feld.
export const AKTE = [
  { id: "blasen", label: "Penis im Mund", k: ["kante", "sitz", "sitz_hoch", "steh", "wand", "auto", "lie", "vier"], hand: null, mund: "sie", loch: "m", tiefe: false,
    text: "her mouth around his shaft, her hand at the base of the shaft" },
  { id: "lecken", label: "Du leckst sie", k: ["lie", "kante", "sitz_hoch", "vier"], hand: null, mund: "er", loch: null, tiefe: false,
    text: "his mouth on her vulva, lips around the clitoris, tongue flat over it" },
  { id: "neunundsechzig", label: "69", k: ["lie"], nurHaltung: "neunundsechzig", hand: null, mund: "beide", loch: null, tiefe: false,
    text: "both at once, neither kisses" },
  { id: "fingern_v", label: "Sie fingert sich", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand", "auto"], hand: "sie", mund: null, loch: "v", tiefe: false,
    text: "she fingers herself" },
  { id: "fingern_a", label: "Sie fingert sich im Po", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh"], hand: "sie", mund: null, loch: "a", tiefe: false,
    text: "she fingers her own ass" },
  { id: "er_fingert_v", label: "Du fingerst sie", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand", "auto"], hand: "er", mund: null, loch: "v", tiefe: false,
    text: "he fingers her" },
  { id: "er_fingert_a", label: "Du fingerst sie im Po", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh"], hand: "er", mund: null, loch: "a", tiefe: false,
    text: "he fingers her ass" },
  { id: "penis_v", label: "Penis in der Vagina", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand", "auto"], hand: null, mund: null, loch: "v", tiefe: true,
    text: "he enters her with his penis" },
  { id: "penis_a", label: "Penis im Po", k: ["lie", "vier", "kante", "sitz_hoch", "steh", "wand"], hand: null, mund: null, loch: "a", tiefe: true, gesicht: true,
    text: "he enters her ass with his penis" },
  { id: "toy_v", label: "Toy in der Vagina", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand", "auto"], hand: "sie", mund: null, loch: "v", tiefe: true,
    text: "a toy enters her vagina" },
  { id: "toy_a", label: "Toy im Po", k: ["lie", "vier", "kante", "sitz_hoch", "steh"], hand: "sie", mund: null, loch: "a", tiefe: true,
    text: "a toy enters her ass" },
  { id: "handjob", label: "Handjob", k: ["lie", "kante", "sitz", "sitz_hoch", "steh", "wand", "vier", "auto"], hand: "sie", mund: null, loch: null, tiefe: false,
    text: "her fist around his shaft, thumb over the glans, shaft upright" },
  { id: "rimming", label: "Du leckst sie am Po", k: ["lie", "vier", "kante", "steh"], hand: "er", mund: "er", loch: null, tiefe: false,
    text: "his tongue at her anus, hands spreading the cheeks" },
  { id: "sie_an_ihm", label: "Sie leckt dich am Po", k: ["lie", "kante", "sitz_hoch", "vier", "steh"], hand: "sie", mund: "sie", loch: null, tiefe: false,
    text: "her tongue at scrotum and anus, he stands or kneels bent over" },
  { id: "anreiben", label: "Nur anreiben", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand", "auto"], hand: null, mund: null, loch: "v", tiefe: false,
    text: "his glans rubs over her vulva from outside" },
  { id: "masturbiert", label: "Selbstbefriedigung", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand", "auto"], hand: "sie", mund: null, loch: "v", tiefe: false,
    text: "she does it herself, two fingers inside her vagina, heel of the hand on the clitoris, braced backwards" },
];

export const ART = AKTE;
export const ART_TEXT = (id) => AKTE.find((a) => a.id === id)?.text || "";
export const aktSatz = ART_TEXT;
export const aktLabel = (id) => AKTE.find((a) => a.id === id)?.label || "";

export const ART_ORDER = ["blasen", "lecken", "neunundsechzig", "fingern_v", "fingern_a", "er_fingert_v", "er_fingert_a", "penis_v", "penis_a", "toy_v", "toy_a", "handjob", "rimming", "sie_an_ihm", "anreiben", "masturbiert"];

// ---------------------------------------------------------------- Welche Handlung geht in welcher Stellung
// Grund: liegt der Penis in ihr, kann sie nicht blasen; kniet sie, kann er nicht lecken.
export const HALTUNG_AKTE = {
  ruecken: ["lecken", "fingern_v", "fingern_a", "er_fingert_v", "er_fingert_a", "penis_v", "penis_a", "toy_v", "toy_a", "anreiben", "masturbiert", "handjob"],
  bauch: ["fingern_v", "fingern_a", "er_fingert_v", "er_fingert_a", "penis_v", "penis_a", "toy_v", "toy_a", "anreiben", "rimming", "masturbiert"],
  seitlich: ["fingern_v", "fingern_a", "er_fingert_v", "er_fingert_a", "penis_v", "penis_a", "toy_v", "anreiben", "masturbiert"],
  neunundsechzig: ["neunundsechzig"],
  vier: ["fingern_v", "fingern_a", "er_fingert_v", "er_fingert_a", "penis_v", "penis_a", "toy_v", "toy_a", "anreiben", "rimming", "masturbiert"],
  kante_lieg: ["blasen", "handjob", "sie_an_ihm", "lecken", "penis_v", "penis_a", "anreiben", "fingern_v", "fingern_a", "er_fingert_v", "er_fingert_a", "toy_v", "toy_a", "masturbiert"],
  kante_sitz: ["blasen", "handjob", "lecken", "sie_an_ihm", "rimming", "penis_v", "penis_a", "anreiben", "fingern_v", "fingern_a", "er_fingert_v", "er_fingert_a", "toy_v", "toy_a", "masturbiert"],
  kante_steht: ["penis_v", "penis_a", "anreiben", "rimming", "handjob", "fingern_v", "fingern_a", "er_fingert_v", "er_fingert_a", "toy_v", "toy_a", "masturbiert"],
  knieend: ["blasen", "handjob", "sie_an_ihm", "fingern_v", "fingern_a", "masturbiert", "toy_v"],
  sitz_schoss: ["penis_v", "penis_a", "anreiben", "fingern_v", "er_fingert_v", "toy_v", "masturbiert"],
  sitz_reiten: ["penis_v", "penis_a", "anreiben", "fingern_v", "er_fingert_v", "toy_v", "masturbiert"],
  hoch_sitz: ["blasen", "handjob", "sie_an_ihm", "lecken", "penis_v", "penis_a", "anreiben", "fingern_v", "fingern_a", "er_fingert_v", "er_fingert_a", "toy_v", "toy_a", "masturbiert"],
  steht_vorn: ["blasen", "lecken", "handjob", "penis_v", "penis_a", "anreiben", "fingern_v", "er_fingert_v", "toy_v", "masturbiert"],
  steht_wand: ["blasen", "handjob", "penis_v", "penis_a", "anreiben", "fingern_v", "er_fingert_v", "toy_v", "masturbiert"],
  steht_hinten: ["penis_v", "penis_a", "anreiben", "rimming", "fingern_v", "fingern_a", "er_fingert_v", "er_fingert_a", "toy_v", "toy_a", "masturbiert"],
  auto_sitz: ["blasen", "handjob", "penis_v", "penis_a", "anreiben", "fingern_v", "er_fingert_v", "toy_v", "masturbiert"],
};

export const passt = (aktId, haltungId) => {
  const liste = HALTUNG_AKTE[haltungId];
  return Array.isArray(liste) ? liste.includes(aktId) : false;
};

// ---------------------------------------------------------------- Sie allein oder ihr beide
export const ALLEIN_FUER = ["fingern_v", "fingern_a", "masturbiert", "toy_v", "toy_a"];

export const spielarten = () => [
  { id: "allein", label: "Sie allein" },
  { id: "paar", label: "Ihr beide" },
];

export const spielartenFuer = spielarten;

export const allein = (wahl) => wahl?.spielart === "allein";
export const alleinPov = (wahl) => allein(wahl) && wahl?.quelle === 1;

// Sperma braucht seinen Penis im Bild: bei "sie allein" nur im POV.
export const spermaMoeglich = (wahl) => !allein(wahl) || wahl?.quelle === 1;

// Ein Satz ist der Ordner einer Person. Referenzfotos sind die markierten,
// ohne Marke gilt der ganze Ordner.
export const refsAusSet = (set) => {
  const refs = (set?.ref_ids ?? []).filter(Boolean);
  return refs.length ? refs : (set?.asset_ids ?? []).filter(Boolean);
};

export const quellenFuer = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (allein(wahl)) return [1, 2];
  const raus = [];
  if (!a || a.hand !== "sie") raus.push(1);
  raus.push(2);
  if (!a || a.mund !== "sie") raus.push(3);
  return raus;
};

// ---------------------------------------------------------------- Sichtbarkeit
export const SICHTBAR = {
  blasen: ["selbst", "nah", "oben", "seitlich", "vorn", "sie"],
  lecken: ["nah", "oben", "seitlich", "vorn"],
  neunundsechzig: ["nah", "oben", "seitlich"],
  fingern_v: ["selbst", "nah", "oben", "seitlich", "vorn", "sie"],
  fingern_a: ["selbst", "nah", "oben", "seitlich", "hinten", "sie"],
  er_fingert_v: ["selbst", "nah", "oben", "seitlich", "vorn", "sie"],
  er_fingert_a: ["selbst", "nah", "oben", "seitlich", "hinten", "sie"],
  penis_v: ["selbst", "nah", "oben", "seitlich", "vorn", "hinten", "sie"],
  penis_a: ["selbst", "nah", "oben", "seitlich", "hinten", "sie"],
  toy_v: ["selbst", "nah", "oben", "seitlich", "vorn", "hinten", "sie"],
  toy_a: ["selbst", "nah", "oben", "seitlich", "hinten", "sie"],
  handjob: ["selbst", "nah", "oben", "seitlich", "vorn", "sie"],
  rimming: ["nah", "oben", "seitlich", "vorn"],
  sie_an_ihm: ["nah", "oben", "seitlich", "hinten"],
  anreiben: ["selbst", "nah", "oben", "seitlich", "vorn", "hinten", "sie"],
  masturbiert: ["selbst", "nah", "oben", "seitlich", "vorn", "sie"],
};

export const EDGE = [
  "fingern_v|sie", "fingern_a|sie", "er_fingert_v|sie", "er_fingert_a|sie", "masturbiert|sie",
  "penis_a|selbst", "toy_a|selbst", "fingern_a|selbst", "er_fingert_a|selbst",
  "penis_v|vorn", "penis_a|vorn", "neunundsechzig|vorn", "lecken|vorn", "rimming|vorn",
  "toy_v|vorn", "toy_a|vorn", "handjob|vorn", "blasen|vorn",
];

export const istEdge = (aktId, camId) => EDGE.includes(`${aktId}|${camId}`);

export const zeigbar = (aktId, camId) => {
  const c = CAMS.find((x) => x.id === camId);
  const liste = SICHTBAR[aktId];
  if (!c || !liste) return true;
  return liste.includes(c.klasse);
};

// ---------------------------------------------------------------- Pruefungen
export const moeglich = (aktId, ortId, haltungId, quelle, spielart) => {
  const a = AKTE.find((x) => x.id === aktId);
  const h = HALTUNGEN.find((x) => x.id === haltungId);
  const o = ORTE.find((x) => x.id === ortId);
  if (!a || !h) return true;
  if (spielart === "allein" && !ALLEIN_FUER.includes(a.id)) return false;
  if (a.nurHaltung && a.nurHaltung !== h.id) return false;
  if (!passt(aktId, h.id)) return false;
  if (!ks(h).some((k) => a.k.includes(k))) return false;
  if (o && !ks(h).some((k) => o.k.includes(k))) return false;
  // Allein-Szenen: er darf filmen, ohne im Bild zu sein.
  if (a.hand === "sie" && quelle === 1 && spielart !== "allein") return false;
  if (a.hand === "sie" && quelle === 3) return false;
  if (a.hand === "er" && quelle === 1) return false;
  if (a.mund === "sie" && quelle === 3) return false;
  return true;
};

export const akteFuer = (ortId, haltungId, quelle, spielart) =>
  AKTE.filter((a) => moeglich(a.id, ortId, haltungId, quelle, spielart));

export const haltungenFuer = (ortId, aktId, quelle, spielart) => {
  const o = ORTE.find((x) => x.id === ortId);
  if (!o) return [];
  return HALTUNGEN.filter((h) => ks(h).some((k) => o.k.includes(k)) && moeglich(aktId, ortId, h.id, quelle, spielart));
};

// Handlungen, die an einem Ort gehen, ohne dass eine Stellung gewaehlt ist.
export const akteFuerOrt = (ortId, spielart) => {
  const o = ORTE.find((x) => x.id === ortId);
  if (!o) return [];
  return AKTE.filter(
    (a) => a.k.some((k) => o.k.includes(k)) && (spielart !== "allein" || ALLEIN_FUER.includes(a.id))
  );
};

// Handlungen, die zu einer Spielart passen, ohne Ort.
export const akteFuerSpielart = (spielart) =>
  spielart === "allein" ? AKTE.filter((a) => ALLEIN_FUER.includes(a.id)) : AKTE;

// Orte, die zu einer Handlung passen.
export const orteFuer = (aktId) => {
  const a = AKTE.find((x) => x.id === aktId);
  if (!a) return ORTE;
  return ORTE.filter((o) => a.k.some((k) => o.k.includes(k)));
};

// Stellungen, die zu einer Handlung passen, ohne Ort.
export const haltungenFuerAkt = (aktId, spielart) => {
  const a = AKTE.find((x) => x.id === aktId);
  if (!a) return [];
  return HALTUNGEN.filter(
    (h) => a.k.includes(h.k) && (!a.nurHaltung || a.nurHaltung === h.id) && passt(aktId, h.id)
  );
};

export const kamerasFuer = (aktId, ortId, haltungId, quelle) => {
  const h = HALTUNGEN.find((x) => x.id === haltungId);
  const a = AKTE.find((x) => x.id === aktId);
  return CAMS.filter((c) => {
    if (!zeigbar(aktId, c.id)) return false;
    if (h && c.klasse === "selbst" && h.steht) return true;
    if (h && c.klasse === "selbst" && !ks(h).some((k) => ["lie", "vier", "sitz_hoch", "steh"].includes(k))) return false;
    if (h && c.klasse === "oben" && ks(h).includes("vier")) return false;
    if (h && c.klasse === "hinten" && h.gesicht === "vorn") return false;
    if (c.klasse === "sie" && (quelle === 1 || a?.hand === "sie")) return false;
    if (a?.gesicht && !gesichtSichtbar(c.id, haltungId)) return false;
    return true;
  });
};

export const kamerasSortiert = (liste, aktId) => {
  const rang = { vorn: 0, schulter: 1, selbst: 2, seitlich: 3, sie: 4, oben: 5, hinten: 6, nah: 7 };
  return [...liste].sort((a, b) => {
    const ea = aktId && istEdge(aktId, a.id) ? 100 : 0;
    const eb = aktId && istEdge(aktId, b.id) ? 100 : 0;
    if (ea !== eb) return ea - eb;
    return (rang[a.klasse] ?? 9) - (rang[b.klasse] ?? 9);
  });
};

export const kameraNach = (aktId, camId, liste) => {
  if (zeigbar(aktId, camId) && !istEdge(aktId, camId)) return camId;
  const klar = liste.filter((c) => zeigbar(aktId, c.id) && !istEdge(aktId, c.id));
  if (klar.length) return kamerasSortiert(klar, aktId)[0].id;
  const alle = liste.filter((c) => zeigbar(aktId, c.id));
  if (alle.length) return kamerasSortiert(alle, aktId)[0].id;
  return "ich_nah";
};

export const machbarkeit = (aktId, ortId, haltungId) => {
  const zeilen = [];
  const a = AKTE.find((x) => x.id === aktId);
  if (!a) return zeilen;
  if (a.nurHaltung) zeilen.push("braucht eine feste Haltung");
  if (a.loch === "a") zeilen.push("Po-Handlung, Kamera von hinten oder nah");
  if (a.loch === "m") zeilen.push("Mund besetzt, sie kann nicht filmen");
  return zeilen;
};

// ---------------------------------------------------------------- Auswahl und Satzbau
export const leereWahl = () => ({
  spielart: null, sieSet: null, erSet: null, ort: null, haltung: null, akt: null, tiefe: 1, loch: "v", cam: "ich_koerper",
  quelle: 1, hand: "r", anzahl: 2, toy: null,
  ausdruck: null, sperma: null, squirt: null,
  bilder: [], meine: [], sieSetAlt: null,
});

export const refIds = (wahl) => {
  const ids = [...(wahl?.bilder || []), ...(wahl?.meine || [])];
  return [...new Set(ids)].filter(Boolean);
};

export const kameraText = (wahl) => {
  if (allein(wahl) && ALLEIN_KAMERA[wahl?.cam]) return ALLEIN_KAMERA[wahl.cam];
  return KAMERA_TEXT[wahl?.cam] || KAMERA_TEXT.ich_koerper;
};

export const haltungText = (wahl) => {
  if (allein(wahl) && HALTUNG_ALLEIN[wahl?.haltung]) return HALTUNG_ALLEIN[wahl.haltung];
  return haltungSatz(wahl?.haltung);
};

export const refsText = (wahl) => {
  const teile = ["bodies and skin from the reference images"];
  if (allein(wahl)) teile.push("one woman only", "nobody else in frame", "shaved smooth");
  else teile.push("one woman and one man", "nobody else behind her", "both shaved smooth");
  return teile.join(", ");
};

export const personenText = (wahl) => {
  if (alleinPov(wahl)) {
    return "naked, skin with pores, he is not in frame except his pelvis and penis at the bottom edge, no second man";
  }
  if (allein(wahl)) return "naked, skin with pores, he is not in frame, no man visible, no penis visible";
  return "both naked, skin with pores";
};

const kontaktSatz = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (!a) return "";
  const loch = a.loch || wahl.loch || "v";
  const teile = [a.text];
  if (wahl.akt === "penis_v" || wahl.akt === "penis_a" || wahl.akt === "anreiben") {
    teile.push(einfuhrSatz(wahl.akt === "anreiben" ? 0 : wahl.tiefe, loch));
  } else if (wahl.akt === "blasen") {
    teile.push(einfuhrSatz(1, "m"));
    teile.push("one penis only, it belongs to him");
  } else if (wahl.akt === "toy_v" || wahl.akt === "toy_a") {
    teile.push(toySatz(wahl.toy));
    if (wahl.tiefe) teile.push(TIEFE_ANKER[wahl.tiefe] || "");
  } else if (wahl.akt.startsWith("fingern") || wahl.akt.startsWith("er_fingert")) {
    teile.push(fingerSatz({ wer: wahl.akt.startsWith("er_") ? "er" : "sie", hand: wahl.hand, loch, anzahl: wahl.anzahl }));
  }
  if (wahl.squirt) teile.push(squirtSatz(wahl.squirt));
  if (wahl.sperma && spermaMoeglich(wahl)) teile.push(spermaSatz(wahl.sperma));
  return teile.filter(Boolean).join(", ");
};

export const buildPrompt = (wahl) => {
  const ort = ORTE.find((o) => o.id === wahl?.ort);
  const haltung = HALTUNGEN.find((h) => h.id === wahl?.haltung);
  const akt = AKTE.find((a) => a.id === wahl?.akt);
  const teile = [];

  teile.push(kameraText(wahl));
  teile.push(FORMAT[formatFuer(wahl?.cam)]);
  if (alleinPov(wahl)) teile.push("exactly one woman and one penis at the edge, no second man");
  else if (allein(wahl)) teile.push("exactly one woman, no man");
  else teile.push("exactly one man and one woman, one penis only");
  // Das Mass steht vor allem, was gekuerzt werden kann.
  if (!allein(wahl) || alleinPov(wahl)) teile.push(PENIS_MASS);
  teile.push(`face: ${gesichtEnglisch(wahl)}`);
  if (wahl?.ausdruck) teile.push(ausdruckSatz(wahl.ausdruck));
  if (ort) teile.push(ort.text);
  if (akt) teile.push(kontaktSatz(wahl));
  if (haltung) {
    teile.push(haltungText(wahl));
    if (haltung.einKoerper && !allein(wahl)) teile.push(haltung.einKoerper);
    if (haltung.steht && !allein(wahl)) teile.push("he stands upright outside, only his pelvis and hands reach in, nobody lies on her");
  }

  const fingerAktiv = !!wahl?.akt && (wahl.akt.startsWith("fingern") || wahl.akt.startsWith("er_fingert") || wahl.akt === "masturbiert");
  teile.push(haendeText({ fingerAktiv, quelle: wahl?.quelle, sieHand: wahl.hand, allein: allein(wahl), mund: werkzeugFuer(wahl?.akt) === "mund" }));

  teile.push((allein(wahl) ? MOTIV_ALLEIN : MOTIV_FEST).join(", "));
  teile.push(refsText(wahl));
  teile.push(personenText(wahl));
  teile.push("off-centre, slightly crooked");

  return schneide(teile.filter(Boolean).join(", "), GRENZE);
};

export const buildNeg = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const liste = [...(alleinPov(wahl) ? NEGALLEINPOV : allein(wahl) ? NEGALLEIN : NEGEINZEL)];

  if (wahl?.akt === "neunundsechzig") liste.push(...NEGKOPF);
  if (wahl?.akt === "blasen") liste.push(...NEGMUND);
  if (a?.tiefe && wahl?.akt !== "anreiben") liste.push(...NEGEINFUHR);
  if (a && (a.id.startsWith("fingern") || a.id.startsWith("er_fingert") || a.id === "masturbiert")) liste.push(...NEGFINGER);
  if (["neunundsechzig", "blasen", "lecken", "sie_an_ihm"].includes(wahl?.akt)) liste.push(...NEGKUSS);
  if (wahl?.akt === "toy_v" || wahl?.akt === "toy_a") liste.push(...NEGTOY, ...NEGDILDO);
  // Sein Penis ist im POV zu sehen, dann gelten auch die Penis-Negative.
  if (!allein(wahl) || alleinPov(wahl)) liste.push(...NEGPENIS);
  liste.push(...NEGACHSE, ...NEGARM);

  if (!wahl?.sperma && spermaMoeglich(wahl) && wahl?.akt !== "masturbiert") liste.push(...NEGSPERMA);
  if (!wahl?.squirt) liste.push(...NEGSQUIRT);
  if (!wahl?.ausdruck && gesichtSichtbar(wahl?.cam, wahl?.haltung)) liste.push(...NEGAUSDRUCK);

  liste.push(`format ${formatFuer(wahl?.cam)}`);
  if (wahl?.haltung && gesichtPflicht(wahl.haltung)) liste.push("no cropped face");
  if (!gesichtSichtbar(wahl?.cam, wahl?.haltung)) liste.push("no face filling the frame");
  if (wahl?.quelle === 1) liste.push("no visible phone", "no third hand");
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
  zeilen.push(`Personen: ${wahl?.sieSet?.name || "offen"}${allein(wahl) ? (alleinPov(wahl) ? " allein, dein Becken am Rand" : " allein, kein Mann") : wahl?.spielart === "paar" ? ` und ${wahl?.erSet?.name || "du"}` : " und offen"}`);
  zeilen.push(`Bilder: ${(wahl?.bilder || []).length} von ihr${allein(wahl) ? ", keines von dir" : `, ${(wahl?.meine || []).length} von dir`}`);
  zeilen.push(`Maß: ${allein(wahl) && !alleinPov(wahl) ? "kein Penis im Bild" : PENIS_MASS_TEXT}`);
  zeilen.push(`Ort: ${ort?.label || "offen"}`);
  zeilen.push(`Handlung: ${akt?.label || "offen"}`);
  zeilen.push(`Stellung: ${haltung?.label || "offen"}`);
  if (akt?.tiefe && wahl?.akt !== "anreiben") zeilen.push(`Tiefe: ${TIEFE_TEXT[wahl?.tiefe] || "halb"}`);
  if (wahl?.akt === "toy_v" || wahl?.akt === "toy_a") zeilen.push(`Toy: ${TOYS.find((t) => t.id === wahl?.toy)?.label || "offen"}`);
  if (akt && (akt.id.startsWith("fingern") || akt.id.startsWith("er_fingert"))) {
    zeilen.push(`Finger: ${wahl?.anzahl}, ${wahl?.hand === "l" ? "linke" : "rechte"} Hand`);
  }
  if (wahl?.ausdruck) zeilen.push(`Ausdruck: ${AUSDRUCK.find((x) => x.id === wahl.ausdruck)?.label}`);
  if (wahl?.squirt) zeilen.push(`Squirt: ${SQUIRT.find((x) => x.id === wahl.squirt)?.label}`);
  if (wahl?.sperma && spermaMoeglich(wahl)) zeilen.push(`Sperma: ${SPERMA.find((x) => x.id === wahl.sperma)?.label}`);
  zeilen.push(`Format: ${formatFuer(wahl?.cam)}`);
  zeilen.push(`Gesicht: ${gesichtLage(wahl)}`);
  if (wahl?.cam && wahl?.akt && istEdge(wahl.akt, wahl.cam)) zeilen.push("Grenzfall: Kontakt liegt knapp im Bild");
  return zeilen.join("\n");
};

export const fehltListe = (wahl) => {
  const fehlt = [];
  if (!wahl?.spielart) fehlt.push("Was du sehen willst");
  if (!wahl?.sieSet) fehlt.push("Bild von ihr");
  if (wahl?.spielart === "paar" && !wahl?.erSet) fehlt.push("dein Bild");
  if (!wahl?.ort) fehlt.push("Ort");
  if (!wahl?.akt) fehlt.push("Handlung");
  if (!wahl?.haltung) fehlt.push("Stellung");
  if (wahl?.akt === "toy_v" || wahl?.akt === "toy_a") {
    if (!wahl?.toy) fehlt.push("Toy");
  }
  if (wahl?.haltung && wahl?.akt && !passt(wahl.akt, wahl.haltung)) fehlt.push("passende Stellung");
  if (wahl?.akt && wahl?.cam && !zeigbar(wahl.akt, wahl.cam)) fehlt.push("passende Kamera");
  return fehlt;
};

export const pruefe = (wahl) => {
  const fehlt = fehltListe(wahl);
  return { ok: fehlt.length === 0, fehlt };
};

export const nachziehen = (wahl) => {
  const neu = { ...wahl };
  if (neu.spielart === "allein" && neu.akt && !ALLEIN_FUER.includes(neu.akt)) neu.akt = null;
  if (neu.haltung && neu.akt && !passt(neu.akt, neu.haltung)) neu.haltung = null;
  if (neu.spielart === "allein" && neu.sperma && neu.quelle !== 1) neu.sperma = null;
  if (neu.akt) neu.cam = kameraNach(neu.akt, neu.cam, CAMS);
  const q = quellenFuer(neu);
  if (!q.includes(neu.quelle)) neu.quelle = q[0];
  return neu;
};

// ---------------------------------------------------------------- Listen fuer die Oberflaeche
export const BLOECKE = [
  { id: "spielart", label: "Was möchtest du sehen" },
  { id: "ort", label: "Wo" },
  { id: "art", label: "Handlung" },
  { id: "haltung", label: "Stellung" },
  { id: "tiefe", label: "Tiefe" },
  { id: "ausdruck", label: "Ausdruck" },
  { id: "squirt", label: "Squirt" },
  { id: "sperma", label: "Sperma" },
  { id: "quelle", label: "Quelle" },
  { id: "achse", label: "Kamera" },
];

export const QUELLEN = [
  { id: 1, label: "Ich filme selbst" },
  { id: 2, label: "Handy steht" },
  { id: 3, label: "Sie filmt" },
];

export const ANSCHNITT = [
  { id: "ganz", label: "ganze Figur" },
  { id: "halb", label: "halber Körper" },
  { id: "stelle", label: "nur die Stelle" },
];

export const ANSCHNITT_TEXT = { ganz: "ganze Figur im Bild", halb: "halber Koerper im Bild", stelle: "nur die Stelle im Bild" };
export const BILD = { ganz: "ganze Figur", halb: "halber Koerper", stelle: "nur die Stelle" };
export const SPIELART = [{ id: "allein", label: "sie allein" }, { id: "paar", label: "mit ihm" }];
export const SPIELART_TEXT = { allein: "sie allein", paar: "mit ihm" };
export const WINKEL = CAMS;

export const ACHSE = [
  { id: "pov_bauch", label: "über meinen Körper", klasse: "selbst", cam: "ich_koerper" },
  { id: "pov_oberschenkel", label: "über die Oberschenkel", klasse: "selbst", cam: "ich_koerper" },
  { id: "pov_aufnahme", label: "von oben herab", klasse: "oben", cam: "ich_oben" },
  { id: "pov_hinten", label: "über meinen Rücken", klasse: "selbst", cam: "ich_koerper" },
  { id: "pov_zurueck", label: "zurück auf mich", klasse: "selbst", cam: "ich_koerper" },
  { id: "macro", label: "ganz nah", klasse: "nah", cam: "ich_nah" },
  { id: "cam_third_vorn", label: "vor uns", klasse: "vorn", cam: "handy_vorn" },
  { id: "cam_third_seitlich", label: "neben uns", klasse: "seitlich", cam: "handy_neben" },
  { id: "cam_third_hinten", label: "hinten", klasse: "hinten", cam: "handy_hinten" },
  { id: "cam_rueck", label: "hinter mir", klasse: "hinten", cam: "handy_hinten" },
  { id: "fern_vorn", label: "weit vor uns", klasse: "vorn", cam: "handy_vorn" },
  { id: "fern_seitlich", label: "weit neben uns", klasse: "seitlich", cam: "handy_neben" },
  { id: "fern_hinten", label: "weit hinter mir", klasse: "hinten", cam: "handy_hinten" },
  { id: "sie_handy", label: "Sie hält das Handy", klasse: "sie", cam: "sie_handy" },
];

export const ACHSE_TEXT = (id) => {
  const a = ACHSE.find((x) => x.id === id);
  return a ? KAMERA_TEXT[a.cam] || "" : "";
};