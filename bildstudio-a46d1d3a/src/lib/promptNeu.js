// src/lib/promptNeu.js
// Daten, Regeln, Prompt-Bau, Vorschau, Pruefung.
// Reihenfolge: Kamera, Format, Personen, Kopf, Mass, Ort, Stellung, Handlung,
// Tiefe, Gesicht, Ausdruck, Haende, Referenzen, Motiv, Fluessigkeit.

export const GRENZE = 1000;
export const NEG_MAX = 600;

export const schneide = (text, max) => {
  const s = String(text || "").trim();
  if (s.length <= max) return s;
  const k = s.slice(0, max);
  const schnitt = Math.max(k.lastIndexOf(", "), k.lastIndexOf(". "));
  return (schnitt > max * 0.6 ? k.slice(0, schnitt) : k).trim();
};

export const schneideListe = (liste, max) => {
  const raus = [];
  let rest = max;
  for (const e of liste) {
    const t = String(e || "").trim();
    if (!t) continue;
    if (t.length + 2 > rest) continue;
    raus.push(t);
    rest -= t.length + 2;
  }
  return raus;
};

export const alsOption = (e) =>
  e && typeof e === "object" ? { ...e, wert: e.id, text: e.label } : { wert: e, text: String(e) };

export const kurz = (text, max = 90) => {
  const s = String(text || "");
  return s.length > max ? s.slice(0, max - 1).trimEnd() + "…" : s;
};

export const SPIELARTEN = [
  { id: "allein", label: "Sie alleine" },
  { id: "bei_mir", label: "Sie bei mir" },
  { id: "bei_ihr", label: "Ich bei ihr" },
  { id: "beide", label: "Wir beide" },
];
export const spielarten = SPIELARTEN;
export const spielartenFuer = SPIELARTEN;

export const QUELLEN = [
  { id: 1, label: "Ich nehme auf" },
  { id: 2, label: "Handy steht" },
  { id: 3, label: "Sie nimmt auf" },
  { id: 4, label: "Ein Dritter nimmt auf" },
  { id: 5, label: "Heimlich aufgenommen" },
];

export const KOPF = [
  { id: "sichtbar", label: "Mein Kopf ist zu sehen", text: "his head in frame at the edge, jaw and shoulder visible" },
  { id: "verdeckt", label: "Mein Kopf bleibt draußen", text: "his head out of frame, only torso, arms and hands visible" },
];
export const kopfSatz = (id) => KOPF.find((k) => k.id === id)?.text || "";

const KOPF_CAMS = {
  sichtbar: ["handy_vorn", "handy_neben", "sie_handy", "fern_raum", "fern_tuer", "fern_spiegel"],
  verdeckt: ["ich_koerper", "ich_nah", "ich_detail", "ich_hinten", "ich_oben_fuss", "handy_hinten", "fern_raum", "fern_tuer", "fern_spiegel"],
};

export const allein = (wahl) => wahl?.spielart === "allein";
export const alleinPov = () => false;
export const camId = (wahl) => wahl?.cam || wahl?.kamera || "ich_koerper";

const RICHTUNG = {
  bei_mir: "at his place, his room, his things around",
  bei_ihr: "at her place, her room, her things around",
  beide: "",
};

// Handlungen, bei denen sein Penis nicht im Bild ist.
export const OHNE_PENIS = ["lecken", "lecken_fingern", "fingern_v", "fingern_a"];

export const oeffnungVon = (akt) => {
  const id = typeof akt === "string" ? akt : akt?.id;
  if (!id) return null;
  if (["selbst", "present", "plug", "sperma_mund", "sperma_bauch", "sperma_brust", "sperma_gesicht", "creampie"].includes(id)) return null;
  return id.endsWith("_a") ? "a" : id.endsWith("_v") ? "v" : null;
};

export const ohneGleicheOeffnung = (liste, akt) => {
  const o = oeffnungVon(akt);
  if (!o) return liste;
  return liste.filter((e) => {
    const eo = oeffnungVon(e);
    return eo === null || eo !== o;
  });
};

export const NEGEINZEL = [
  "no second man",
  "no third hand",
  "no second penis",
  "no other person in frame",
  "exactly one man and one woman",
];

export const NEGALLEIN = [
  "no man",
  "no male torso",
  "no male head",
  "no male arm",
  "no male leg",
  "no second person",
  "no penis in frame",
  "no hand without an owner",
];

export const NEGGURT = [
  "no man",
  "no male torso",
  "no male head",
  "no male arm",
  "no male leg",
  "no penis in frame",
  "no third woman",
];

export const NEGANATOMIE = [
  "no three arms",
  "no three legs",
  "no extra limb",
  "no merged legs",
  "no two heads",
  "no extra fingers",
  "no missing fingers",
  "no extra penis",
  "no hand without an owner",
];

export const NEGKOPF = ["no second head", "no second woman", "exactly two heads in frame"];
export const NEGKUSS = ["no kissing mouth", "no tongue in her mouth", "no lips apart"];

export const NEGMUND = [
  "no second penis at her cheek",
  "no glans at the lips only",
  "no closed lips over the glans",
  "no dry shaft",
  "no hand covering the mouth",
];

export const NEGEINFUHR = [
  "no shaft lying flat on her belly",
  "no gap between his pelvis and her body",
  "no glans waiting at the entrance",
  "no penis in front of her instead of inside her",
  "no pelvis pulled back",
];

export const NEGFINGER = [
  "no fingers in her mouth",
  "no hand flat on the mound",
  "no fingers in the wrong hole",
  "no spread fingers, no fist",
  "no fingers at the entrance only",
];

export const NEGPENIS = [
  "no bent glans",
  "no swollen shaft",
  "no missing thumb",
  "no thick shaft",
  "no oversized glans",
  "no shaft thicker than a thumb",
  "no absurdly long shaft",
  "no exaggerated porn size",
];

export const NEGACHSE = ["no twisted torso", "no head turned backwards", "no impossible hip angle"];
export const NEGARM = ["no arm through the body", "no third arm"];

export const NEGTOY = [
  "no toy held in the hand instead of inserted",
  "no toy floating",
  "no second toy",
  "no toy with the base inside",
];

export const NEGDILDO = [
  "no dildo hanging in front of the body",
  "no dildo pointing sideways",
  "no gap between dildo and body",
];

export const NEGKETTE = [
  "no chain lying on her back",
  "no chain bunched up outside",
  "no gap between chain and body",
];

export const NEGPLUG = ["no plug in the vulva", "no plug base hidden", "no plug held instead of seated"];
export const NEGANAL = ["no shaft in the vulva", "her vulva stays empty and slightly open", "no anus hidden"];

export const NEGRIM = [
  "no tongue at her own mouth",
  "no tongue on his scrotum only",
  "no short tongue",
  "no gap between tongue and his perineum",
  "no shaft in her mouth",
  "no face turned away from his ass",
];

export const NEGSPERMA = ["no jet", "no cum in the air"];
export const NEGSQUIRT = ["no fountain", "no jet"];
export const NEGAUSDRUCK = ["no smiling", "no neutral blank face", "no looking away"];

export const NEGREF = ["no different body", "no different face", "no other woman"];
export const NEGGESICHT = ["no cropped face", "no face turned away"];
export const TIEFE_NEG = ["no glans outside the body"];
export const ART_NEG = ["no wrong hole", "no second act"];
export const ACHSE_NEG = ["no wrong angle"];
export const ANSCHNITT_NEG = ["no cropped limbs", "no cut off head"];

export const PENIS_MASS =
  "his penis about 17 cm erect, a little longer than a smartphone, girth average, not thick, glans proportionate to the shaft";

export const PENIS_MASS_TEXT = "etwa 17 cm, etwas länger als ein Handy, normaler Umfang";

export const MOTIV_FEST = [
  "amateur photo, real skin with pores and small flaws",
  "shot on a phone, slightly soft, natural light",
  "no studio look, no glossy skin, no plastic",
  "both shaved smooth, shaft, scrotum, pubis and vulva hairless",
];

export const MOTIV_ALLEIN = [
  "amateur photo, real skin with pores and small flaws",
  "shot on a phone, slightly soft, natural light",
  "no studio look, no glossy skin, no plastic",
  "vulva hairless, no hair",
];

export const MOTIV_ALLEIN_POV = MOTIV_ALLEIN;

export const ORTE = [
  { id: "bett", label: "Bett", k: ["lie", "kante", "sitz"], text: "on a bed with white sheets" },
  { id: "bettkante", label: "Bettkante", k: ["kante"], text: "over the edge of the bed, floor in front" },
  { id: "sofa", label: "Sofa", k: ["lie", "sitz", "kante"], text: "on a worn sofa" },
  { id: "stuhl", label: "Stuhl", k: ["sitz"], text: "on a wooden chair" },
  { id: "tisch", label: "Tischkante", k: ["sitz_hoch"], text: "on the edge of a table" },
  { id: "wand", label: "Wand", k: ["steh", "wand"], text: "against a wall" },
  { id: "dusche", label: "Dusche", k: ["steh", "sitz"], text: "in a tiled shower, water running" },
  { id: "badewanne", label: "Badewanne", k: ["lie", "sitz"], text: "in an empty bathtub" },
  { id: "whirlpool", label: "Whirlpool", k: ["sitz", "kante"], text: "at the edge of a whirlpool, wet skin" },
  { id: "boden", label: "Boden", k: ["lie", "vier"], text: "on a rug on the floor" },
  { id: "wiese", label: "Wiese", k: ["lie", "vier", "steh"], text: "on a blanket in the grass" },
  { id: "treppe", label: "Treppe", k: ["sitz", "kante"], text: "on a stair step" },
  { id: "auto", label: "Auto", k: ["sitz", "lie"], text: "on the back seat of a car, door open" },
  { id: "strand", label: "Strand", k: ["lie", "vier", "steh"], text: "on a towel on the sand, dunes behind, low evening light" },
  { id: "wald", label: "Wald", k: ["lie", "vier", "steh", "wand"], text: "on a blanket on the forest floor, trunks around, dappled light, a tree trunk at her back" },
  { id: "feld", label: "Feld", k: ["lie", "vier", "steh"], text: "on a blanket in tall grass, open sky, late afternoon" },
  { id: "garten", label: "Garten, Liege", k: ["lie", "vier", "sitz", "kante"], text: "on a garden lounger, hedge behind, warm evening light" },
];

export const CAMS = [
  { id: "ich_koerper", label: "über meinen Körper", gruppe: "Ich filme", klasse: "selbst", gesicht: "vorn" },
  { id: "ich_nah", label: "ganz nah dran", gruppe: "Ich filme", klasse: "nah", gesicht: "nein" },
  { id: "ich_oben", label: "von oben herab", gruppe: "Ich filme", klasse: "oben", gesicht: "vorn" },
  { id: "ich_seitlich", label: "von der Seite", gruppe: "Ich filme", klasse: "seitlich", gesicht: "schulter" },
  { id: "ich_schraeg", label: "schräg von vorn", gruppe: "Ich filme", klasse: "schraeg", gesicht: "vorn" },
  { id: "ich_hinten", label: "tief von hinten", gruppe: "Ich filme", klasse: "hinten", gesicht: "nein" },
  { id: "ich_oben_fuss", label: "von den Füßen", gruppe: "Ich filme", klasse: "fuss", gesicht: "nein" },
  { id: "ich_detail", label: "Detail, Kontaktstelle", gruppe: "Ich filme", klasse: "detail", gesicht: "nein" },
  { id: "handy_neben", label: "Handy neben uns", gruppe: "Handy steht", klasse: "seitlich", gesicht: "schulter" },
  { id: "handy_vorn", label: "Handy vor uns", gruppe: "Handy steht", klasse: "vorn", gesicht: "vorn" },
  { id: "handy_hinten", label: "Handy hinter uns", gruppe: "Handy steht", klasse: "hinten", gesicht: "nein" },
  { id: "sie_handy", label: "Sie hält das Handy", gruppe: "Sie filmt", klasse: "sie", gesicht: "vorn" },
  { id: "fern_raum", label: "aus der Ferne, ganzer Raum", gruppe: "Aus der Ferne", klasse: "fern", gesicht: "nein" },
  { id: "fern_tuer", label: "durch den Türspalt", gruppe: "Aus der Ferne", klasse: "fern", gesicht: "nein" },
  { id: "fern_spiegel", label: "über den Spiegel", gruppe: "Aus der Ferne", klasse: "fern", gesicht: "nein" },
];

export const AUFNAHME = CAMS;

export const KAMERA_TEXT = {
  ich_koerper: "POV from his hand, her body filling the frame",
  ich_nah: "macro, camera close to the contact point, only that spot sharp",
  ich_oben: "POV from above, looking down her body",
  ich_seitlich: "phone at her side, both bodies in profile",
  ich_schraeg: "phone three-quarter from her front side, slightly raised",
  ich_hinten: "phone low behind her, her back filling the frame",
  ich_oben_fuss: "phone at her feet looking up along her body",
  ich_detail: "extreme close on the contact point, no faces",
  handy_neben: "phone standing beside them, whole scene in frame",
  handy_vorn: "phone standing in front, both faces and the contact point in frame",
  handy_hinten: "phone standing behind her, looking down her back",
  sie_handy: "she holds the phone herself, slightly crooked, her arm at the edge",
  fern_raum: "phone far away on a shelf, the whole room in frame, both bodies small",
  fern_tuer: "phone in the doorway, seen through the door crack, frame edges dark",
  fern_spiegel: "shot over a mirror, both bodies reflected, the mirror edge in frame",
};

export const ALLEIN_KAMERA = {
  ich_koerper: "POV from her hand over her own body, no man",
  ich_nah: "macro, camera close to her vulva, no face",
  ich_oben: "POV from above, her face tipped up into the lens, her hand below, no man",
  ich_seitlich: "phone beside her, her body in profile, she is alone",
  ich_schraeg: "phone three-quarter in front of her, she is alone",
  ich_hinten: "phone low behind her, her back filling the frame",
  ich_oben_fuss: "phone at her feet looking up along her body",
  ich_detail: "extreme close on her vulva, no face",
  handy_neben: "phone standing beside her, her whole body in frame, she is alone",
  handy_vorn: "phone standing in front of her, her face and body in frame, she is alone",
  handy_hinten: "phone standing behind her, looking down her back at her hand",
  sie_handy: "she holds the phone herself, frontal from her hand, she is alone",
  fern_raum: "phone far away, the whole room in frame, she is small in it",
  fern_tuer: "phone in the doorway, seen through the door crack, she is alone",
  fern_spiegel: "shot over a mirror, her body reflected, she is alone",
};

export const kameraText = (wahl) => {
  if (allein(wahl)) return ALLEIN_KAMERA[camId(wahl)] || ALLEIN_KAMERA.ich_koerper;
  return KAMERA_TEXT[camId(wahl)] || KAMERA_TEXT.ich_koerper;
};

export const FORMAT = { quer: "horizontal 4:3", hoch: "vertical 9:16", quadrat: "square 1:1" };

export const formatFuer = (cam) => {
  const id = typeof cam === "string" ? cam : cam?.id;
  if (["ich_nah", "ich_seitlich", "ich_detail", "ich_oben_fuss", "handy_neben", "fern_raum", "fern_tuer", "fern_spiegel"].includes(id)) return "quer";
  return "hoch";
};

export const TIEFE_TEXT = { 0: "nur die Eichel", 1: "halb", 2: "dreiviertel", 3: "ganz", 4: "Anschlag" };

export const TIEFE_ANKER = {
  0: "only the glans at the wet entrance, the whole shaft outside and visible",
  1: "his glans and the front half inside, the back half outside and glossy",
  2: "shaft almost fully inside, only a short piece visible between the bodies",
  3: "his whole shaft inside to the base, nothing visible between the bodies",
  4: "pressed in to the hilt, his pelvis digging in, his scrotum against her",
};

export const ANAL_ANKER = {
  0: "only the glans pressed against her anus, the rim still closed",
  1: "his glans and the front half inside her anus, the rim stretched around the shaft",
  2: "shaft almost fully in her anus, the rim pulled wide",
  3: "his whole shaft in her anus to the base, the rim closed around it",
  4: "pressed in to the hilt, his pelvis flat against her buttocks",
};

export const D_PENIS = [
  { id: "eichel", label: "nur die Eichel", text: "only the glans at the entrance, nothing inside" },
  { id: "halb", label: "halb", text: "half the shaft inside" },
  { id: "dreiviertel", label: "dreiviertel", text: "shaft almost fully inside, a short piece still visible" },
  { id: "ganz", label: "ganz", text: "his whole shaft inside to the base" },
  { id: "anschlag", label: "Anschlag", text: "pressed in to the hilt" },
];

export const D_MUND = [
  { id: "zunge", label: "Eichel auf der Zunge", text: "the glans resting on her flat tongue, lips just behind the corona" },
  { id: "halb", label: "halb im Mund", text: "half the shaft inside her mouth, lips sealed at the middle" },
  { id: "ganz", label: "ganz", text: "the whole shaft in her mouth, lips at the base" },
  { id: "anschlag", label: "Anschlag", text: "nose against his pubic bone, lips at the base, no shaft visible" },
];

export const D_FINGER = [
  { id: "eingang", label: "am Eingang", text: "fingertips only at the entrance" },
  { id: "halb", label: "halb", text: "fingers halfway in" },
  { id: "ganz", label: "ganz", text: "fingers all the way in, knuckles at the entrance" },
];

export const D_LECKEN = [
  { id: "rand", label: "Zunge am Rand", text: "the flat tongue on the outer labia, wet" },
  { id: "klit", label: "Zunge an der Klitoris", text: "the tongue tip on her clitoris, lips around it" },
  { id: "innen", label: "Zunge im Eingang", text: "the tongue pushed into her entrance, nose at her mound" },
];

export const D_PLUG = [
  { id: "anreiben", label: "anreiben", text: "the plug resting at the entrance" },
  { id: "halb", label: "halb", text: "the plug halfway in, the base still outside" },
  { id: "ganz", label: "ganz", text: "the plug fully seated, only the base outside" },
];

export const D_KETTE = [
  { id: "kurz", label: "kurz", text: "only the first three links inside, the chain hanging out straight" },
  { id: "mittel", label: "mittel", text: "half the chain inside, the links in one line, the rest hanging out" },
  { id: "lang", label: "lang", text: "the chain in to the ring, only the ring hanging out" },
];

export const D_DILDO = [
  { id: "eichel", label: "nur die Spitze", text: "only the tip of the dildo at the entrance" },
  { id: "halb", label: "halb", text: "half the dildo inside" },
  { id: "ganz", label: "ganz", text: "the dildo fully in to the base" },
];

export const D_VIB = [
  { id: "klit", label: "an der Klitoris", text: "the vibrator pressed on her clitoris, not inside" },
  { id: "eingang", label: "am Eingang", text: "the vibrator tip at her entrance, not in yet" },
  { id: "halb", label: "halb", text: "the vibrator halfway inside" },
  { id: "ganz", label: "ganz", text: "the vibrator fully inside, the end outside" },
];

export const D_STRAP = [
  { id: "anreiben", label: "anreiben", text: "the strap-on resting at the entrance" },
  { id: "halb", label: "halb", text: "the strap-on halfway in" },
  { id: "ganz", label: "ganz", text: "the strap-on fully in, the harness against her" },
];

export const D_ZUNGE = [
  { id: "rand", label: "Zunge am Damm", text: "the flat tongue on his perineum, wet" },
  { id: "loch", label: "Zunge am Loch", text: "the tongue pressed flat on his anus, saliva running" },
  { id: "innen", label: "Zungenspitze innen", text: "the tongue tip just inside, the rest of the tongue flat outside" },
];

export const TOYS = [
  { id: "vib_klein", label: "Kleiner Vibrator", oeffnung: ["v"], text: "a small pink vibrator" },
  { id: "dildo_glas", label: "Glasdildo", oeffnung: ["v", "a"], text: "a clear glass dildo with a rounded tip" },
  { id: "plug_metall", label: "Metallplug", oeffnung: ["a"], text: "a small steel plug" },
  { id: "plug_schmuck", label: "Plug mit Schmuckbasis", oeffnung: ["a"], text: "a plug with a jewelled base" },
  { id: "analkette", label: "Analkette", oeffnung: ["a"], text: "a thin silver anal chain with round beads and a ring" },
  { id: "gurt", label: "Umschnallgurt", oeffnung: ["v", "a"], text: "a black strap-on harness with a slim dildo" },
];

export const toySatz = (id) => TOYS.find((t) => t.id === id)?.text || "";
export const toyVon = (id) => TOYS.find((t) => t.id === id) || null;
const kettenToy = (t) => /kette/i.test(`${t?.label || ""} ${t?.id || ""}`);
const gurtToy = (t) => /gurt|strap/i.test(`${t?.label || ""} ${t?.id || ""}`);

// Das Toy sitzt im anderen Loch als die Handlung.
export const toyLoch = (akt) => {
  const a = AKTE.find((x) => x.id === (typeof akt === "string" ? akt : akt?.id));
  if (!a) return null;
  if (a.werkzeug === "toy") return a.loch || null;
  if (a.loch === "v") return "a";
  if (a.loch === "a") return "v";
  if (a.loch === "m") return "a";
  return null;
};

export const FINGER = [
  { id: "v1", label: "ein Finger, vorn", wer: "sie", loch: "v", max: 1 },
  { id: "v2", label: "zwei Finger, vorn", wer: "sie", loch: "v", max: 2 },
  { id: "a1", label: "ein Finger, hinten", wer: "sie", loch: "a", max: 1 },
  { id: "a2", label: "zwei Finger, hinten", wer: "sie", loch: "a", max: 2 },
  { id: "er_v1", label: "ein Finger, vorn", wer: "er", loch: "v", max: 1 },
  { id: "er_v2", label: "zwei Finger, vorn", wer: "er", loch: "v", max: 2 },
  { id: "er_a1", label: "ein Finger, hinten", wer: "er", loch: "a", max: 1 },
];

export const refIds = (wahl) => {
  const sie = wahl?.bilder?.length ? wahl.bilder : wahl?.sieSet?.ref_ids || [];
  const er = allein(wahl) ? [] : wahl?.meine?.length ? wahl.meine : [];
  return [...new Set([...sie, ...er])].filter(Boolean);
};

export const refsAusSet = (wahl) => refIds(wahl);

export const AKTE = [
  { id: "vaginal", label: "Du fickst sie", solo: false, k: ["lie", "kante", "sitz", "sitz_hoch", "vier", "steh", "wand", "auto"], loch: "v", werkzeug: "penis", tiefe: true, text: "his penis enters her vagina" },
  { id: "anal", label: "Du fickst sie anal", solo: false, k: ["lie", "kante", "sitz", "sitz_hoch", "vier", "steh", "wand"], loch: "a", werkzeug: "penis", tiefe: true, text: "his penis enters her anus" },
  { id: "blasen", label: "Sie bläst dich", solo: false, k: ["lie", "kante", "sitz", "sitz_hoch", "steh", "wand"], loch: "m", werkzeug: "mund", mund: "sie", tiefe: true, text: "she takes his penis in her mouth, lips sealed behind the glans" },
  { id: "lecken", label: "Du leckst sie", solo: false, k: ["lie", "kante", "sitz", "vier", "steh"], loch: "v", werkzeug: "mund", mund: "er", tiefe: true, text: "his mouth on her vulva, tongue flat on the clitoris" },
  { id: "lecken_fingern", label: "Du leckst und fingerst sie", solo: false, k: ["lie", "kante", "steh"], loch: "v", werkzeug: "mund", mund: "er", hand: "er", tiefe: true, text: "his tongue on her clitoris while two fingers are inside her" },
  { id: "neunundsechzig", label: "69", solo: false, k: ["lie", "kante"], loch: "v", werkzeug: "mund", mund: "beide", text: "she lies on top of him, his mouth at her vulva, her mouth at his shaft" },
  { id: "handjob", label: "Sie wichst dich", solo: false, k: ["lie", "kante", "sitz", "steh"], loch: "m", werkzeug: "hand", hand: "sie", text: "her fist closed around his shaft, slow strokes" },
  { id: "fingern_v", label: "Du fingerst sie", solo: false, k: ["lie", "kante", "sitz", "steh", "wand", "vier"], loch: "v", werkzeug: "finger", hand: "er", tiefe: true, text: "his fingers inside her vagina" },
  { id: "fingern_a", label: "Du fingerst ihr Poloch", solo: false, k: ["lie", "kante", "vier"], loch: "a", werkzeug: "finger", hand: "er", tiefe: true, text: "his index finger inside her anus" },
  { id: "rimming", label: "Sie leckt deinen Arsch", solo: false, k: ["kante", "steh", "wand", "vier", "lie", "sitz"], loch: "r", werkzeug: "zunge", tiefe: true, text: "she licks his ass" },
  { id: "rimming_hand", label: "Sie leckt deinen Arsch und wichst", solo: false, k: ["kante", "steh", "wand", "vier", "lie", "sitz"], loch: "r", werkzeug: "zunge", tiefe: true, text: "she licks his ass while stroking him" },
  { id: "rimming_selbst", label: "Sie rimmt, du wichst", solo: false, k: ["kante", "steh", "vier", "lie"], loch: "r", werkzeug: "zunge", tiefe: true, text: "she licks his ass while he strokes himself" },
  { id: "gurt", label: "Sie nimmt den Umschnallgurt", solo: true, k: ["lie", "kante", "vier", "sitz"], loch: "v", werkzeug: "toy", tiefe: true, text: "she wears the strap-on and enters her" },
  { id: "toy_v", label: "Toy in der Vagina", solo: true, k: ["lie", "kante", "sitz", "sitz_hoch", "vier", "steh"], loch: "v", werkzeug: "toy", tiefe: true, text: "a toy inside her vagina" },
  { id: "toy_a", label: "Toy im Po", solo: true, k: ["lie", "kante", "vier", "sitz", "steh"], loch: "a", werkzeug: "toy", tiefe: true, text: "a toy inside her anus" },
  { id: "selbst", label: "Sie befriedigt sich", solo: true, k: ["lie", "kante", "sitz", "vier", "steh"], loch: "v", werkzeug: "finger", hand: "sie", text: "she masturbates herself, fingers spreading her labia" },
  { id: "present", label: "Sie präsentiert sich", solo: true, k: ["sitz", "kante", "lie"], loch: "v", werkzeug: "keins", text: "she presents her vulva" },
  { id: "plug", label: "Sie trägt einen Plug", solo: true, k: ["steh", "vier", "sitz"], loch: "a", werkzeug: "toy", text: "she wears a plug in her anus" },
  { id: "sperma_mund", label: "Er spritzt in den Mund", solo: false, k: ["lie", "kante", "steh"], loch: "m", werkzeug: "penis", text: "he comes into her mouth" },
  { id: "sperma_bauch", label: "Er spritzt auf den Bauch", solo: false, k: ["lie", "kante", "sitz"], loch: "m", werkzeug: "penis", text: "he comes on her belly" },
  { id: "sperma_brust", label: "Er spritzt auf die Brust", solo: false, k: ["lie", "kante", "sitz"], loch: "m", werkzeug: "penis", text: "he comes on her breasts" },
  { id: "sperma_gesicht", label: "Er spritzt ins Gesicht", solo: false, k: ["lie", "kante", "sitz"], loch: "m", werkzeug: "penis", text: "he comes on her face" },
  { id: "creampie", label: "Er kommt in sie", solo: false, k: ["lie", "kante", "sitz"], loch: "v", werkzeug: "penis", text: "his cum runs out of her" },
];

export const aktSatz = (id) => AKTE.find((a) => a.id === id)?.text || "";
export const aktLabel = (id) => AKTE.find((a) => a.id === id)?.label || "";
export const werkzeugFuer = (akt) => AKTE.find((a) => a.id === akt)?.werkzeug || null;
export const werkzeugArt = (wahl) => werkzeugFuer(wahl?.akt);

export const HALTUNGEN = [
  { id: "e_missionar", akt: ["vaginal", "anal"], label: "Missionar, du über ihr", k: ["lie", "kante"], gesicht: "pflicht", cams: ["ich_schraeg", "ich_seitlich", "handy_vorn"], text: "she lies on her back, legs bent up and open, he above her between her thighs, chest close" },
  { id: "bj_seitlich", akt: "blasen", label: "Sie kniet neben dir", k: ["lie", "kante", "sitz"], gesicht: "frei", cams: ["ich_seitlich", "ich_schraeg", "handy_neben"], text: "she kneels beside his thigh, head tipped up, lips behind the corona" },
  { id: "bj_oben", akt: "blasen", label: "Sie liegt über deiner Hüfte", k: ["lie"], gesicht: "frei", cams: ["ich_oben", "ich_schraeg"], text: "she lies across his hip, head over his lap, shaft half in her mouth, her hand at the base" },
  { id: "bj_vorn", akt: "blasen", label: "Frontal nah, Zunge", k: ["lie", "kante", "sitz"], gesicht: "nein", cams: ["ich_nah", "ich_schraeg"], text: "tongue flat under the glans, glans resting on it, saliva on the shaft" },
  { id: "bj_tief", akt: "blasen", label: "Tief, seitlich", k: ["lie", "kante", "steh"], gesicht: "frei", cams: ["ich_seitlich", "handy_neben"], text: "his shaft deep in her mouth, nose at his pubic bone, saliva running" },
  { id: "bj_tief_vorn", akt: "blasen", label: "Tief, frontal", k: ["lie", "kante", "steh"], gesicht: "pflicht", cams: ["ich_schraeg", "handy_vorn"], text: "shaft to the base, nose against him, eyes up into the lens, saliva dripping" },
  { id: "bj_stehend", akt: "blasen", label: "Du stehst, sie kniet", k: ["steh"], gesicht: "frei", cams: ["ich_seitlich", "ich_schraeg", "handy_neben"], text: "he stands upright, she kneels in front of him, breasts against his thigh" },
  { id: "bj_pov_knie", akt: "blasen", label: "POV, sie kniet", k: ["steh", "kante"], gesicht: "pflicht", cams: ["ich_koerper", "ich_oben"], text: "shaft foreshortened in the foreground, her face just beyond it, eyes up into the lens" },
  { id: "bj_pov_lieg", akt: "blasen", label: "POV, sie liegt", k: ["lie", "kante"], gesicht: "pflicht", cams: ["ich_koerper", "ich_oben"], text: "she lies on her stomach, head raised, shaft in her mouth, hands flat beside her" },
  { id: "bj_finger", akt: "blasen", label: "Mit Finger im Poloch", k: ["lie", "kante", "steh"], gesicht: "nein", cams: ["ich_oben", "ich_nah"], text: "her index finger at his perineum, his scrotum between shaft and finger" },
  { id: "bj_whirlpool", akt: "blasen", label: "Im Whirlpool", k: ["sitz", "kante"], nur: ["whirlpool", "dusche"], gesicht: "frei", cams: ["ich_seitlich", "ich_schraeg"], text: "he sits at the edge, she kneels in the water, tongue up his shaft, wet skin" },
  { id: "leck_huette", akt: "lecken", label: "Von ihrer Hüfte", k: ["lie", "kante"], gesicht: "nein", cams: ["ich_seitlich", "ich_nah"], text: "his face in profile between her thighs, long tongue on her vulva, lips around the labia" },
  { id: "leck_klit", akt: "lecken", label: "Frontal an der Klitoris", k: ["lie", "kante", "sitz"], gesicht: "nein", cams: ["ich_nah", "ich_schraeg"], text: "his mouth on her clitoris, tongue tip there, her hand pulling the slip aside" },
  { id: "leck_stehend", akt: "lecken", label: "Sie steht, du kniest", k: ["steh", "wand"], gesicht: "pflicht", cams: ["ich_seitlich", "handy_vorn"], text: "she stands with her hands braced in front of her, legs apart, he kneels in front of her" },
  { id: "leck_stuhl", akt: "lecken", label: "Sie sitzt, Beine hoch", k: ["sitz", "kante"], gesicht: "pflicht", cams: ["handy_vorn", "ich_schraeg"], text: "she sits back with both legs raised over the edge, he kneels in front, tongue on her vulva" },
  { id: "leck_pov", akt: "lecken", label: "POV, sie über dir", k: ["lie"], gesicht: "frei", cams: ["ich_koerper", "ich_oben"], text: "her vulva in the foreground, his tongue on it, her hand holding the slip aside" },
  { id: "leck_beine_hoch", akt: "lecken", label: "Beine im V, von den Füßen", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_oben_fuss", "ich_schraeg"], text: "both legs straight up, his head between her thighs, tongue on her vulva, her hands on his shoulders" },
  { id: "leck_kopf_ueber", akt: "lecken", label: "Umgekehrt, von ihrem Kopf", k: ["lie"], gesicht: "pflicht", cams: ["ich_oben", "ich_schraeg"], text: "he lies over her from above, tongue on her vulva, her face upside down at the bottom edge into the lens" },
  { id: "leck_sitzt", akt: "lecken", label: "Sie sitzt auf deinem Gesicht", k: ["lie", "kante"], gesicht: "pflicht", cams: ["ich_schraeg", "ich_seitlich"], text: "she sits on his face, his tongue up into her vulva, her hands on his chest" },
  { id: "leck_hockt", akt: "lecken", label: "Sie hockt aufrecht", k: ["lie", "kante"], gesicht: "pflicht", cams: ["handy_vorn", "ich_schraeg"], text: "she squats upright over his face, hands braced on his thighs, mouth wide" },
  { id: "leck_sofa", akt: "lecken", label: "Sie steht über dir", k: ["kante", "sitz"], gesicht: "pflicht", cams: ["ich_schraeg", "ich_seitlich"], text: "she stands over him, hand on his head, tongue at her vulva, black lace" },
  { id: "leck_nah_bein", akt: "lecken", label: "Nah, Bein über seinem Kopf", k: ["lie", "kante"], gesicht: "nein", cams: ["ich_nah", "ich_seitlich"], text: "her leg over his head, red fishnet, tongue tip at her clitoris, nose at her mound" },
  { id: "leck_whirlpool", akt: "lecken", label: "Im Whirlpool", k: ["sitz", "kante"], nur: ["whirlpool", "dusche"], gesicht: "nein", cams: ["ich_seitlich", "ich_schraeg"], text: "she sits on the edge, legs wide, his tongue on her labia, his fingers spreading them, wet skin" },
  { id: "lf_hock", akt: "lecken_fingern", label: "Sie hockt über dir", k: ["lie", "kante"], gesicht: "nein", cams: ["ich_seitlich", "ich_nah"], text: "his tongue on her clitoris, index finger inside her, her hands on his head and neck" },
  { id: "lf_becken", akt: "lecken_fingern", label: "Sie steht über dir", k: ["steh", "wand"], gesicht: "pflicht", cams: ["ich_seitlich", "handy_vorn"], text: "she stands over him, one leg straight, his tongue and finger on her, her hand braced behind her" },
  { id: "sn_sie_oben", akt: "neunundsechzig", label: "Sie oben", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_seitlich", "ich_schraeg"], text: "she lies over him, his mouth at her vulva, her mouth at his shaft, his hands on her buttocks" },
  { id: "sn_er_oben", akt: "neunundsechzig", label: "Du oben", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_seitlich", "ich_schraeg"], text: "he kneels over her, tongue at her clitoris, she lifts her head to his shaft" },
  { id: "hj_kniet", akt: "handjob", label: "Sie kniet neben dir", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_schraeg", "ich_seitlich"], text: "she kneels beside him, fist closed low on the shaft, glans free above her fingers, thumb up" },
  { id: "hj_sitzt", akt: "handjob", label: "Sie sitzt über dir", k: ["lie", "kante", "sitz"], gesicht: "pflicht", cams: ["ich_schraeg", "handy_vorn"], text: "she sits over his lap, fist just under the glans, looking down at it" },
  { id: "fv_blick", akt: "fingern_v", label: "Neben ihr, Blick auf sie", k: ["lie"], gesicht: "frei", cams: ["ich_oben_fuss", "ich_schraeg"], text: "two fingers spread inside her, thumb on her clitoris, his eyes on her face" },
  { id: "fv_seitlich", akt: "fingern_v", label: "Seitlich, sie sitzt", k: ["sitz", "kante"], gesicht: "frei", cams: ["ich_seitlich", "ich_schraeg"], text: "she leans back, legs up, his fingers spread at her vulva, her hand on her knee" },
  { id: "fv_loeffel", akt: "fingern_v", label: "Von hinten, Löffelchen", k: ["lie"], gesicht: "nein", cams: ["ich_oben", "ich_seitlich"], text: "he lies behind her, hand from above between her legs, two fingers spread, her leg raised" },
  { id: "fv_oben", akt: "fingern_v", label: "Von oben", k: ["lie", "kante"], gesicht: "nein", cams: ["ich_oben", "ich_detail"], text: "his hand from above, two fingers spread at her labia and inside, thumb on the clitoris" },
  { id: "fv_stehend", akt: "fingern_v", label: "Stehend über ihr", k: ["kante", "sitz"], gesicht: "pflicht", cams: ["ich_schraeg", "handy_vorn"], text: "he stands over her bent down, hand from above, his face over hers" },
  { id: "fa_poloch", akt: "fingern_a", label: "Finger im Poloch", k: ["lie", "kante", "vier"], gesicht: "nein", cams: ["ich_oben_fuss", "ich_schraeg"], text: "her hips rolled up, his index finger in her anus, his other hand flat on her belly" },
  { id: "e_seitlich", akt: ["vaginal", "anal"], label: "Seitlich, du kniest dazwischen", k: ["lie", "kante"], gesicht: "nein", cams: ["ich_seitlich", "handy_neben"], text: "she lies with legs open, he kneels between her thighs, her hand flat on her own thigh" },
  { id: "e_schraeg", akt: ["vaginal", "anal"], label: "3/4 von ihrer Seite", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_schraeg", "ich_seitlich"], text: "he kneels between her legs, her torso upright, hair falling forward, his hands on her thighs" },
  { id: "e_vorn", akt: ["vaginal", "anal"], label: "Frontal, du über ihr", k: ["lie", "kante"], gesicht: "pflicht", cams: ["handy_vorn", "ich_schraeg"], text: "her body filling the frame, his head cut at the bottom edge, her face in the lens" },
  { id: "e_hinten", akt: ["vaginal", "anal"], label: "Du hinter ihr", k: ["kante", "lie"], gesicht: "frei", cams: ["ich_hinten", "ich_seitlich"], text: "her back to the camera, hips high, his hands spreading her buttocks, her face over her shoulder" },
  { id: "e_pov", akt: ["vaginal", "anal"], label: "POV, sie reitet", k: ["lie"], gesicht: "nein", cams: ["ich_koerper", "ich_oben"], text: "she rides above him, his chest at the bottom edge, her hand on his chest" },
  { id: "e_loeffel", akt: ["vaginal", "anal"], label: "Löffelchen", k: ["lie"], gesicht: "frei", cams: ["ich_oben", "ich_seitlich"], text: "both on their side, his hand flat on her buttock, her top leg raised and held" },
  { id: "e_kante", akt: ["vaginal", "anal"], label: "Sie sitzt auf der Kante", k: ["sitz_hoch", "kante"], gesicht: "nein", cams: ["ich_schraeg", "ich_seitlich"], text: "she sits at the edge, one leg raised and held by his arm, heel on, leaning back on one hand" },
  { id: "e_stehend_bein", akt: ["vaginal", "anal"], label: "Stehend, Bein aufgestellt", k: ["steh"], gesicht: "frei", cams: ["ich_hinten", "ich_seitlich"], text: "she stands bent forward, one foot raised, her hand spreading her own buttock, face over her shoulder" },
  { id: "e_stehend_wand", akt: ["vaginal", "anal"], label: "Gegen die Wand oder den Stamm", k: ["wand"], gesicht: "frei", cams: ["ich_seitlich", "handy_neben"], text: "she stands with her back to the surface behind her, palms flat on it, his hand on her lower back" },
  { id: "e_getragen", akt: ["vaginal", "anal"], label: "Du trägst sie", k: ["steh"], gesicht: "pflicht", cams: ["handy_vorn", "ich_schraeg"], text: "he holds her up by the thighs, her hand flat on her own vulva, tongue out" },
  { id: "e_detail_ein", akt: ["vaginal", "anal"], label: "Detail, Eingang", k: ["lie", "kante", "steh"], gesicht: "nein", cams: ["ich_detail", "ich_nah"], text: "only the glans at the entrance, rim stretched around the tip, her hand on her thigh" },
  { id: "e_detail_ganz", akt: ["vaginal", "anal"], label: "Detail, ganz", k: ["lie", "kante", "steh"], gesicht: "nein", cams: ["ich_detail", "ich_nah"], text: "base at the entrance, no shaft visible, scrotum below, her hand spreading the buttock" },
  { id: "e_ueber_schulter", akt: ["vaginal", "anal"], label: "Über seine Schulter", k: ["lie", "kante"], gesicht: "pflicht", cams: ["ich_oben", "ich_schraeg"], text: "he kneels in front of her, his back and arm in the foreground, her legs up, his hand flat on her vulva" },
  { id: "e_von_hinten_fuss", akt: ["vaginal", "anal"], label: "Tief von den Füßen", k: ["lie", "kante"], gesicht: "nein", cams: ["ich_oben_fuss", "ich_detail"], text: "she lies on her stomach, soles toward the camera, he over her from behind, shaft hidden behind his thigh" },
  { id: "rv_finger", akt: "anal", label: "Reverse, sein Finger im Poloch", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_hinten", "ich_seitlich"], text: "she sits backwards on him, her hands on his thighs, his index finger in her anus, her face over her shoulder" },
  { id: "rv_offen", akt: "anal", label: "Reverse, Backen gespreizt", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_hinten", "handy_hinten"], text: "she sits backwards on him, both his hands spreading her buttocks, her anus open above the base" },
  { id: "rv_plug", akt: ["anal", "vaginal"], label: "Reverse mit Plug", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_hinten", "ich_seitlich"], text: "she sits backwards on him, a jewelled plug in her anus, her hands on his chest" },
  { id: "rim_kante", akt: ["rimming", "rimming_hand", "rimming_selbst"], label: "Du stehst vorn über, sie kniet dahinter", k: ["kante"], gesicht: "frei", cams: ["ich_seitlich", "ich_schraeg"], text: "he stands bent forward, hands braced in front of him, back long, she kneels behind him" },
  { id: "rim_wand", akt: ["rimming", "rimming_hand"], label: "Du stehst an der Wand oder am Stamm", k: ["wand"], gesicht: "nein", cams: ["ich_seitlich", "ich_hinten"], text: "he stands bent forward with his palms on the surface in front of him, legs apart, she kneels behind him" },
  { id: "rim_ruecken", akt: ["rimming", "rimming_selbst"], label: "Du liegst, Beine hoch", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_oben_fuss", "ich_schraeg"], text: "he lies on his back, legs raised and spread, she leans over him from above, tongue out" },
  { id: "rim_straddle", akt: ["rimming", "rimming_hand"], label: "Du hockst über ihrem Gesicht", k: ["kante", "sitz"], gesicht: "frei", cams: ["ich_seitlich", "handy_neben"], text: "he crouches over her face, knees wide, her head tipped back, tongue up" },
  { id: "rim_straddle_lieg", akt: ["rimming", "rimming_selbst"], label: "Du hockst, sie liegt flach", k: ["kante", "lie"], gesicht: "nein", cams: ["ich_seitlich", "handy_neben"], text: "he crouches over her face, she lies flat, arms long, one hand on her own chest" },
  { id: "rim_oben", akt: ["rimming", "rimming_hand"], label: "Sie beugt sich über dich", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_oben_fuss", "ich_schraeg"], text: "he lies with legs up, she stands bent over him, hands braced in front of her, hair hanging down" },
  { id: "rim_oben_frei", akt: ["rimming", "rimming_selbst"], label: "Sie beugt sich über dich, Schaft frei", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_oben_fuss", "ich_schraeg"], text: "he lies with legs up, his shaft hanging toward the camera, her tongue long and flat, hands on his thighs" },
  { id: "rim_seitlich", akt: ["rimming", "rimming_hand"], label: "Seitlich, weit", k: ["kante", "steh"], gesicht: "frei", cams: ["ich_seitlich", "handy_neben"], text: "he is bent over, she is behind him, her tongue at his perineum, wide side view" },
  { id: "rim_pov", akt: ["rimming", "rimming_hand"], label: "POV zwischen den Schenkeln", k: ["lie"], gesicht: "pflicht", cams: ["ich_koerper", "ich_oben"], text: "his shaft foreshortened in the foreground, her face beyond it, tongue flat on his perineum, eyes into the lens" },
  { id: "rim_sitz", akt: ["rimming", "rimming_hand"], label: "Du sitzt vorn über, sie kniet davor", k: ["sitz"], gesicht: "frei", cams: ["ich_seitlich", "ich_schraeg"], text: "he sits low over his knees, she kneels in front of him, face between his legs" },
  { id: "sp_mund", akt: "sperma_mund", label: "In den Mund, frontal", k: ["lie", "kante", "steh"], gesicht: "pflicht", cams: ["ich_schraeg", "handy_vorn"], text: "her mouth open, tongue out flat, his glans resting on the tongue, cum pooled on it, strings from her lower lip to her chin" },
  { id: "sp_bauch", akt: "sperma_bauch", label: "Auf den Bauch, sie sitzt über ihm", k: ["lie", "kante"], gesicht: "pflicht", cams: ["ich_schraeg", "handy_vorn"], text: "she sits over his lap, fist under the glans, cum spattered on his belly in droplets, laughing down at it" },
  { id: "sp_brust", akt: "sperma_brust", label: "Auf die Brust, von den Füßen", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_oben_fuss", "ich_schraeg"], text: "she lies back, cum on both breasts and the sternum, her fist holding the shaft upright, tongue between the lips" },
  { id: "sp_brust_zunge", akt: "sperma_brust", label: "Auf die Brust, Zunge draußen", k: ["lie", "kante"], gesicht: "pflicht", cams: ["ich_schraeg", "handy_vorn"], text: "she kneels, cum on breasts and shoulders, tongue out with a drop on it, glans at her tongue" },
  { id: "sp_gesicht", akt: "sperma_gesicht", label: "Ins Gesicht, frontal", k: ["lie", "kante", "sitz"], gesicht: "pflicht", cams: ["ich_schraeg", "handy_vorn"], text: "cum on her forehead, cheek and nose bridge, one drop on the closed lid, a string from her chin, mouth open" },
  { id: "sp_gesicht_oben", akt: "sperma_gesicht", label: "Ins Gesicht, von oben", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_oben", "ich_oben_fuss"], text: "she lies back, face turned up, cum across her face, one eye squeezed, tongue out" },
  { id: "cp_pov", akt: "creampie", label: "POV, Schaft davor", k: ["lie", "kante"], gesicht: "nein", cams: ["ich_koerper", "ich_detail"], text: "his shaft with cum on it at her vulva, thick strings running from her entrance onto the shaft" },
  { id: "cp_breit", akt: "creampie", label: "Breitbeinig, frontal", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_oben_fuss", "ich_schraeg"], text: "she lies with legs wide up, vulva gaping, cum inside and running out in strings" },
  { id: "cp_hinten", akt: "creampie", label: "Von hinten, Backen gespreizt", k: ["lie", "vier"], gesicht: "frei", cams: ["ich_hinten", "ich_detail"], text: "she kneels bent forward, both hands spreading her buttocks, a long cum string running down" },
  { id: "cp_offen", akt: "creampie", label: "Offen, von den Füßen", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_oben_fuss", "ich_schraeg"], text: "she holds her own legs up by the calves, vulva gaping, thick white cum inside and running out" },
  { id: "cp_ruhe", akt: "creampie", label: "Er ruht an ihrer Brust", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_oben_fuss", "ich_schraeg"], text: "she lies back, legs wide, cum running, his soft shaft below, his head on her breast, mouth open" },
  { id: "cp_hals", akt: "creampie", label: "Er küsst ihren Hals", k: ["lie", "kante"], gesicht: "pflicht", cams: ["handy_vorn", "ich_schraeg"], text: "she lies with legs wide, cum inside and running to the sheet, he kisses her neck, arm under her thigh" },
  { id: "cp_schenkel", akt: "creampie", label: "Er küsst ihren Schenkel", k: ["lie", "kante"], gesicht: "pflicht", cams: ["handy_vorn", "ich_schraeg"], text: "he lies between her legs, head on her thigh, mouth on the inner side, cum on her open vulva" },
  { id: "cp_seitlich", akt: "creampie", label: "Seitlich tief", k: ["lie", "kante"], gesicht: "nein", cams: ["ich_seitlich", "ich_detail"], text: "side view, vulva open, cum strings running down onto the sheet, her hand on her thigh" },
  { id: "se_offen", akt: "selbst", label: "Beine weit, zurückgelehnt", k: ["lie", "kante", "sitz"], gesicht: "nein", cams: ["ich_oben_fuss", "ich_nah"], text: "both hands between her legs, index and middle finger spreading her labia, clitoris free, eyes closed" },
  { id: "se_bein_hoch", akt: "selbst", label: "Ein Bein hoch", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_oben_fuss", "ich_schraeg"], text: "one leg raised and bent, her hand spreading her labia, the other hand on her breast" },
  { id: "se_stuhl", akt: "selbst", label: "Sitzend, beide Beine hoch", k: ["sitz"], gesicht: "pflicht", cams: ["handy_vorn", "ich_schraeg"], text: "she sits back, both legs in the air, hand at her vulva, looking into the lens" },
  { id: "se_hinten", akt: "selbst", label: "Von hinten, über die Schulter", k: ["lie", "vier"], gesicht: "frei", cams: ["ich_hinten", "ich_detail"], text: "her back to the camera, two fingers in her anus, face turned over her shoulder into the lens and in focus" },
  { id: "se_detail", akt: "selbst", label: "Detail an der Vulva", k: ["lie", "kante"], gesicht: "nein", cams: ["ich_detail", "ich_nah"], text: "close on her hand, two fingers spreading the labia, clitoris exposed, wet" },
  { id: "tv_clit", akt: "toy_v", label: "Vibrator an der Klitoris", k: ["lie", "kante", "sitz"], gesicht: "nein", cams: ["ich_seitlich", "ich_schraeg"], text: "the vibrator pressed on her clitoris, labia around its head, her hand at the lower end, thumb visible" },
  { id: "tv_eingang", akt: "toy_v", label: "Dildo am Eingang", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_oben_fuss", "ich_nah"], text: "the tip at her wet entrance, not in yet, her hand on the shaft" },
  { id: "tv_innen", akt: "toy_v", label: "Toy eingeführt", k: ["lie", "kante", "sitz"], gesicht: "frei", cams: ["ich_oben", "ich_seitlich"], text: "the toy fully in, base outside, her vulva stretched around it" },
  { id: "tv_vorn", akt: "toy_v", label: "Frontal", k: ["lie", "kante", "sitz"], gesicht: "pflicht", cams: ["handy_vorn", "ich_schraeg"], text: "she lies with legs open toward the camera, toy at her vulva, eyes into the lens" },
  { id: "ta_oben", akt: "toy_a", label: "Von oben, Beine hoch", k: ["lie", "kante"], gesicht: "nein", cams: ["ich_oben_fuss", "ich_nah"], text: "she lies with legs up, plug fully seated, round base outside, vulva below open" },
  { id: "ta_vorn", akt: "toy_a", label: "Frontal kniend", k: ["sitz", "kante"], gesicht: "pflicht", cams: ["handy_vorn", "ich_schraeg"], text: "she sits back on her heels, jewelled plug visible, vulva open below, looking into the lens" },
  { id: "ta_seitlich", akt: "toy_a", label: "Seitlich", k: ["lie", "kante"], gesicht: "frei", cams: ["ich_seitlich", "ich_detail"], text: "she lies on her side, large plug in, her hand on her buttock, face left" },
  { id: "ta_hinten", akt: "toy_a", label: "Von hinten", k: ["lie", "vier"], gesicht: "nein", cams: ["ich_hinten", "ich_detail"], text: "buttocks up, glass plug in, vulva gaping below, her hand flat on her back" },
  { id: "ta_schraeg", akt: "toy_a", label: "3/4 von oben", k: ["lie"], gesicht: "frei", cams: ["ich_schraeg", "ich_nah"], text: "glass plug in, vulva open, her hand between, face right, eyes closed" },
  { id: "ta_squirt", akt: "toy_a", label: "Mit Squirt", k: ["lie", "kante"], gesicht: "pflicht", cams: ["ich_oben_fuss", "ich_schraeg"], text: "plug in, squirt running from her vulva onto the sheet, wet patch, fluid on her thighs, hand at the vulva" },
  { id: "pl_stehend", akt: "plug", label: "Stehend, Backen gespreizt", k: ["steh"], gesicht: "frei", cams: ["ich_hinten", "ich_seitlich"], text: "she stands bent forward, jeans down, both hands spreading her buttocks, jewelled plug fully seated, face over her shoulder" },
  { id: "pl_vier", akt: "plug", label: "Auf allen vieren", k: ["vier"], gesicht: "frei", cams: ["ich_hinten", "ich_detail"], text: "on all fours, buttocks up, plug seated, vulva open below, tongue out into the lens" },
  { id: "pl_sitz", akt: "plug", label: "Sitzend, Beine weit", k: ["sitz", "kante"], gesicht: "pflicht", cams: ["handy_vorn", "ich_schraeg"], text: "she sits with legs wide toward the camera, heart-shaped plug base, hand spread over her vulva, laughing" },
  { id: "pr_breit", akt: "present", label: "Breitbeinig", k: ["sitz", "kante", "lie"], gesicht: "pflicht", cams: ["handy_vorn", "ich_schraeg"], text: "she leans back with legs wide toward the camera, both hands spreading her labia, clitoris free, eyes into the lens" },
  { id: "pr_aufrecht", akt: "present", label: "Aufrecht", k: ["sitz"], gesicht: "pflicht", cams: ["handy_vorn", "ich_schraeg"], text: "she sits upright, legs together, one finger at her mouth, other hand braced, eyes into the lens" },
  { id: "pr_schraeg", akt: "present", label: "3/4", k: ["sitz", "kante"], gesicht: "pflicht", cams: ["ich_schraeg", "ich_seitlich"], text: "three-quarter view, legs open, hand at her vulva, face to the lens" },
  { id: "pr_seitlich", akt: "present", label: "Seitlich", k: ["sitz", "lie"], gesicht: "pflicht", cams: ["ich_seitlich", "handy_neben"], text: "side view, legs open toward the camera, hand between, face turned to the lens" },
  { id: "gu_loeffel", akt: "gurt", label: "Löffelchen", k: ["lie"], gesicht: "frei", cams: ["ich_oben", "ich_seitlich"], text: "she lies behind her, harness against her pelvis, her hand on the hip" },
  { id: "gu_vier", akt: "gurt", label: "Von hinten, auf allen vieren", k: ["vier", "kante"], gesicht: "nein", cams: ["ich_hinten", "ich_seitlich"], text: "she kneels behind her, harness at her buttocks, both hands on her hips" },
  { id: "gu_sitz", akt: "gurt", label: "Sie sitzt auf ihr", k: ["sitz", "lie"], gesicht: "pflicht", cams: ["ich_schraeg", "handy_vorn"], text: "she sits over her, harness against her, looking down at her face" },
];

export const haltungSatz = (id) => HALTUNGEN.find((h) => h.id === id)?.text || "";
export const haltungLabel = (id) => HALTUNGEN.find((h) => h.id === id)?.label || "";
export const haltungVon = (id) => HALTUNGEN.find((h) => h.id === id) || null;

const aktPasst = (h, akt) => (Array.isArray(h.akt) ? h.akt.includes(akt) : h.akt === akt);

export const haltungenFuer = (ort, akt) => {
  const o = ORTE.find((x) => x.id === ort);
  return HALTUNGEN.filter((h) => {
    if (h.nur && ort && !h.nur.includes(ort)) return false;
    if (akt && !aktPasst(h, akt)) return false;
    if (o && !h.k.some((k) => o.k.includes(k))) return false;
    return true;
  });
};

export const haltungenFuerAkt = (akt) => haltungenFuer(null, akt);

export const akteFuerOrt = (ort) => {
  const o = ORTE.find((x) => x.id === ort);
  if (!o) return AKTE;
  return AKTE.filter((a) => a.k.some((k) => o.k.includes(k)));
};

export const orteFuer = (akt) => {
  const a = AKTE.find((x) => x.id === akt);
  if (!a) return ORTE;
  return ORTE.filter((o) => o.k.some((k) => a.k.includes(k)));
};

export const quellenFuer = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const raus = [];
  if (!allein(wahl) && (!a || a.hand !== "sie")) raus.push(1);
  raus.push(2);
  if (allein(wahl) || !a || a.mund !== "sie") raus.push(3);
  raus.push(4, 5);
  return raus;
};

export const toysFuer = (loch) => (loch ? TOYS.filter((t) => t.oeffnung.includes(loch)) : []);

export const tiefenFuer = (akt, toy) => {
  const a = AKTE.find((x) => x.id === akt);
  if (!a) return [];
  if (a.werkzeug === "zunge") return D_ZUNGE;
  if (a.werkzeug === "toy") {
    const t = TOYS.find((x) => x.id === toy);
    if (t) {
      if (kettenToy(t)) return D_KETTE;
      if (gurtToy(t)) return D_STRAP;
      if (/vib/i.test(t.id)) return D_VIB;
      return t.oeffnung.includes("a") ? D_PLUG : D_DILDO;
    }
    return a.id === "plug" ? D_PLUG : a.id === "gurt" ? D_STRAP : D_DILDO;
  }
  if (a.werkzeug === "penis") return D_PENIS;
  if (a.werkzeug === "mund") return a.id === "blasen" ? D_MUND : D_LECKEN;
  if (a.werkzeug === "finger") return D_FINGER;
  return [];
};

export const SICHTBAR = {
  ich_koerper: ["v", "a", "m"],
  ich_nah: ["v", "a", "r", "m"],
  ich_oben: ["v", "a", "r", "m"],
  ich_seitlich: ["v", "a", "r", "m"],
  ich_schraeg: ["v", "a", "r", "m"],
  ich_hinten: ["v", "a", "r"],
  ich_oben_fuss: ["v", "a", "m"],
  ich_detail: ["v", "a", "r", "m"],
  handy_neben: ["v", "a", "r", "m"],
  handy_vorn: ["v", "a", "r", "m"],
  handy_hinten: ["a"],
  sie_handy: ["v", "a", "m"],
  fern_raum: ["v", "a", "r", "m"],
  fern_tuer: ["v", "a", "r", "m"],
  fern_spiegel: ["v", "a", "r", "m"],
};

export const EDGE = ["ich_nah", "ich_detail"];
export const istEdge = (cam) => EDGE.includes(typeof cam === "string" ? cam : cam?.id);
export const zeigbar = (cam, loch) => (SICHTBAR[typeof cam === "string" ? cam : cam?.id] || []).includes(loch);
export const moeglich = (wert) => wert !== null && wert !== undefined && wert !== "";

export const gesichtPflicht = (haltung) => haltung?.gesicht === "pflicht";

// Quelle bestimmt die Winkel. Bei "Sie alleine" filmt sie selbst, also
// bedeuten die POV-Winkel dort ihre Hand statt seine.
const QUELLEN_CAMS = {
  pov: ["ich_koerper", "ich_nah", "ich_oben", "ich_seitlich", "ich_schraeg", "ich_hinten", "ich_oben_fuss", "ich_detail"],
  steht: ["handy_neben", "handy_vorn", "handy_hinten"],
  sie: ["sie_handy"],
  dritter: ["handy_vorn", "handy_neben", "handy_hinten", "fern_raum", "fern_spiegel"],
  heimlich: ["fern_raum", "fern_tuer", "fern_spiegel", "handy_hinten"],
};

export const kamerasFuerQuelle = (quelle, alleinWahl) => {
  const q = Number(quelle);
  if (q === 1) return QUELLEN_CAMS.pov;
  if (q === 2) return QUELLEN_CAMS.steht;
  if (q === 3) return alleinWahl ? QUELLEN_CAMS.pov : QUELLEN_CAMS.sie;
  if (q === 4) return alleinWahl ? QUELLEN_CAMS.steht : QUELLEN_CAMS.dritter;
  if (q === 5) return QUELLEN_CAMS.heimlich;
  return [...QUELLEN_CAMS.pov, ...QUELLEN_CAMS.steht, ...QUELLEN_CAMS.sie];
};

export const kamerasFuer = (akt, ort, haltung, kopf, quelle, alleinWahl) => {
  const h = haltungVon(haltung);
  const loch = AKTE.find((a) => a.id === akt)?.loch;
  const erlaubt = new Set(kamerasFuerQuelle(quelle, alleinWahl));
  let tauglich = CAMS.filter((c) => erlaubt.has(c.id) && (loch ? zeigbar(c.id, loch) : true));
  if (!tauglich.length) tauglich = CAMS.filter((c) => (loch ? zeigbar(c.id, loch) : true));

  const vorne = h?.cams?.length ? tauglich.filter((c) => h.cams.includes(c.id)) : [];
  let liste = [...vorne, ...tauglich.filter((c) => !vorne.includes(c))];

  if (h?.gesicht === "pflicht") {
    const nur = liste.filter((c) => ["vorn", "schulter"].includes(c.gesicht));
    if (nur.length) liste = nur;
  }
  if (kopf && Number(quelle) !== 1) {
    const nur = liste.filter((c) => (KOPF_CAMS[kopf] || []).includes(c.id));
    if (nur.length) liste = nur;
  }
  return liste;
};

export const kameraNach = (haltung) => haltungVon(haltung)?.cams || [];

export const kamerasSortiert = (liste, haltung) => {
  const vor = kameraNach(haltung);
  return [...liste].sort((a, b) => {
    const ia = vor.indexOf(a.id);
    const ib = vor.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
};

export const gesichtLage = (wahl) => {
  const h = haltungVon(wahl?.haltung);
  if (!h) return "Gesicht frei";
  if (h.gesicht === "pflicht") return "Ihr Gesicht im Bild, Blick in die Linse";
  if (h.gesicht === "frei") return "Ihr Gesicht frei";
  return "Ihr Gesicht außerhalb des Bildes";
};

const gesichtsEnglisch = (wahl) => {
  if (Number(wahl?.quelle) === 5) return "her face natural and caught unaware, not looking into the lens";
  const h = haltungVon(wahl?.haltung);
  if (!h) return "her face free, natural";
  if (h.gesicht === "pflicht") return "her face in frame and in the lens";
  if (h.gesicht === "frei") return "her face free, natural";
  return "her face out of frame, head turned naturally";
};

const einfuhrSatz = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (!a?.tiefe) return "";
  const liste = tiefenFuer(wahl?.akt, wahl?.toy);
  const stufe = liste[wahl?.tiefe ?? 1];
  if (!stufe) return "";
  const anker = a.werkzeug === "penis"
    ? (a.loch === "a" ? ANAL_ANKER : TIEFE_ANKER)[wahl?.tiefe ?? 1]
    : "";
  return [stufe.text, anker].filter(Boolean).join(", ");
};

const RIM_TEXT = "she licks his ass: mouth open, tongue out long and flat against his anus, saliva running down to his scrotum";
const RIM_HAND_TEXT = "she licks his ass and strokes him at once: tongue flat on his anus, her fist closed around his shaft, slow pulls, pre-cum at the tip";

const kontaktSatz = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (!a) return "";
  const tiefe = einfuhrSatz(wahl);
  const t = toyVon(wahl?.toy);
  const lochToy = toyLoch(a.id);

  if (a.werkzeug === "zunge") {
    const text = a.id === "rimming_hand" ? RIM_HAND_TEXT : RIM_TEXT;
    const stufe = D_ZUNGE[wahl?.tiefe ?? 1] || D_ZUNGE[0];
    const eigen = a.id === "rimming_selbst" ? "his own fist around his shaft, thumb up" : "";
    const lage = haltungVon(wahl?.haltung)?.gesicht;
    const augen = lage === "pflicht" ? "her eyes up to the lens" : lage === "frei" ? "her eyes up at his back" : "";
    return [text, stufe.text, eigen, "his scrotum hanging in front of her face", augen].filter(Boolean).join(", ");
  }

  const teile = [a.text];
  if (a.werkzeug === "toy") {
    teile.push(
      t ? t.text
        : a.id === "gurt" ? "a black strap-on harness with a slim dildo"
        : a.id === "plug" ? "a small steel plug"
        : "a toy"
    );
  }
  // Ein Toy im anderen Loch läuft neben einer Penis-Handlung mit.
  if (a.werkzeug === "penis" && t && lochToy) {
    teile.push(`${t.text} in her ${lochToy === "a" ? "anus" : "vagina"}, base outside, staying in place`);
  }
  if (a.werkzeug === "finger") {
    const n = wahl?.anzahl || (a.id === "fingern_a" ? 1 : 2);
    teile.push(`${n === 1 ? "one finger" : `${n} fingers`}, ${wahl?.hand === "l" ? "left" : "right"} hand, thumb on her clitoris`);
  }
  if (a.id === "lecken_fingern") teile.push("index finger inside her, tongue on the clitoris");
  if (tiefe) teile.push(tiefe);
  if (a.loch === "a" && a.werkzeug !== "toy" && !t) teile.push("her vulva stays empty and slightly open");
  return teile.filter(Boolean).join(", ");
};

const haendeText = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (!a) return "";
  if (allein(wahl)) {
    if (a.hand === "sie") return "her free hand rests on her thigh, no other hand in frame";
    return "one hand between her legs, the other on her thigh, no other hand in frame";
  }
  if (a.id === "rimming") return "her one hand around his shaft, her other hand on his thigh";
  if (a.id === "rimming_hand") return "her right fist closed around his shaft, her left hand flat on his thigh";
  if (a.id === "rimming_selbst") return "his own right fist at the base of his shaft, her hands flat on his thighs";
  if (a.werkzeug === "finger" && a.hand === "er") return "his free hand flat on her belly or hip, her hand on his wrist";
  if (a.werkzeug === "finger" && a.hand === "sie") return "her free hand on her breast or thigh, no other hand in frame";
  if (a.id === "blasen") {
    const pov = Number(wahl?.quelle) === 1 || String(camId(wahl)).startsWith("ich_");
    return pov
      ? "her hand around the base of his shaft, his other hand out of frame"
      : "one of her hands around the base of his shaft, his hand in her hair";
  }
  if (a.id === "handjob") return "her second hand flat on his belly";
  if (a.id === "lecken") return "his hands under her buttocks, her hands on his head";
  if (a.id === "lecken_fingern") return "his free hand under her buttock, her hands on his head";
  if (a.id === "gurt") return "both her hands on her hips";
  if (a.werkzeug === "toy") return "her one hand on the toy, the other on her thigh";
  return "his hands on her hips, her hand on his forearm";
};

const refsText = (wahl) => {
  if (allein(wahl)) {
    return "body and skin only from the reference images picked for this run, not from other photos, only her body visible";
  }
  if (wahl?.akt === "gurt") {
    return "bodies and skin only from the reference images picked for this run, not from other photos, two women, no man in frame";
  }
  return "bodies and skin only from the reference images picked for this run, not from other photos, one woman and one man inside the frame, that same one man, nobody else stands behind her";
};

const personenText = (wahl) => {
  if (wahl?.akt === "gurt") return "two women, no man in frame";
  if (allein(wahl)) return "exactly one woman, no man, no penis in frame";
  return `exactly one man and one woman, one penis only, he is ${wahl?.erSet?.name || "him"}`;
};

export const leereWahl = () => ({
  spielart: "beide",
  sieSet: null,
  erSet: null,
  bilder: [],
  meine: [],
  ort: null,
  akt: null,
  haltung: null,
  toy: null,
  tiefe: 1,
  hand: "r",
  anzahl: 2,
  ausdruck: null,
  squirt: null,
  sperma: null,
  quelle: 1,
  cam: "ich_koerper",
  kopf: "verdeckt",
  prompt: "",
  negativ: "",
});

export const nachziehen = (wahl) => {
  const neu = { ...wahl };
  const a = AKTE.find((x) => x.id === neu.akt);

  // Quelle muss zur Handlung und zur Spielart passen.
  const quellen = quellenFuer(neu);
  if (!quellen.includes(Number(neu.quelle))) neu.quelle = quellen[0] ?? 2;

  // Bei POV und bei "Sie alleine" ist sein Kopf nicht im Bild.
  if (allein(neu) || Number(neu.quelle) === 1) neu.kopf = "verdeckt";
  else if (!neu.kopf) neu.kopf = "verdeckt";

  if (!a) {
    neu.haltung = null;
    neu.toy = null;
    neu.tiefe = 0;
    neu.anzahl = 2;
    return neu;
  }

  // Stellung muss zu Handlung, Ort und harter Ortsbindung passen.
  const h = haltungVon(neu.haltung);
  if (h && !haltungenFuer(neu.ort, neu.akt).some((x) => x.id === h.id)) neu.haltung = null;

  // Tiefe nur, wo es Tiefe gibt.
  const tiefen = tiefenFuer(neu.akt, neu.toy);
  if (!a.tiefe || !tiefen.length) neu.tiefe = 0;
  else if (!Number.isInteger(neu.tiefe) || neu.tiefe < 0) neu.tiefe = 0;
  else if (neu.tiefe > tiefen.length - 1) neu.tiefe = tiefen.length - 1;

  // Das Toy bleibt nur, wenn es ins andere Loch oder zur Werkzeug-Handlung passt.
  const t = toyVon(neu.toy);
  const lochToy = toyLoch(neu.akt);
  if (a.werkzeug !== "toy" && !(t && lochToy && t.oeffnung.includes(lochToy))) neu.toy = null;
  if (a.werkzeug === "toy" && !t && !["plug", "gurt"].includes(neu.akt)) {
    const passend = toysFuer(lochToy ?? a.loch);
    if (passend.length) neu.toy = passend[0].id;
  }

  // Finger nur bei Fingerhandlungen, Zahl begrenzt.
  if (a.werkzeug !== "finger") neu.anzahl = 2;
  else neu.anzahl = neu.anzahl === 1 ? 1 : 2;

  // Winkel muss zu Quelle, Handlung, Stellung und Kopf passen.
  const cams = kamerasFuer(neu.akt, neu.ort, neu.haltung, neu.kopf, neu.quelle, allein(neu));
  if (!cams.some((c) => c.id === camId(neu))) neu.cam = cams[0]?.id ?? "ich_koerper";

  if (allein(neu)) neu.sperma = null;
  return neu;
};

export const fehltListe = (wahl) => {
  const fehlt = [];
  if (!wahl?.sieSet) fehlt.push("sie");
  if (!allein(wahl) && !wahl?.erSet) fehlt.push("du");
  if (!wahl?.ort) fehlt.push("Ort");
  if (!wahl?.akt) fehlt.push("Handlung");
  if (wahl?.akt && !wahl?.haltung) fehlt.push("Stellung");
  if (!allein(wahl) && Number(wahl?.quelle) !== 1 && !wahl?.kopf) fehlt.push("Kopf");
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (a?.werkzeug === "toy" && !wahl?.toy && !["plug", "gurt"].includes(wahl?.akt)) fehlt.push("Toy");
  return fehlt;
};

export const vorschauText = (wahl) => {
  const cam = CAMS.find((c) => c.id === camId(wahl));
  const ort = ORTE.find((o) => o.id === wahl?.ort);
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const h = haltungVon(wahl?.haltung);
  const art = SPIELARTEN.find((s) => s.id === wahl?.spielart);
  const zeilen = [];
  zeilen.push(`Kamera: ${cam ? `${cam.gruppe} – ${cam.label}` : "offen"}`);
  zeilen.push(`Personen: ${art?.label || "offen"} – ${wahl?.sieSet?.name || "offen"}${allein(wahl) ? ", kein Mann" : ` und ${wahl?.erSet?.name || "du"}`}`);
  zeilen.push(`Bilder: ${(wahl?.bilder || []).length} von ihr${allein(wahl) ? ", keines von dir" : `, ${(wahl?.meine || []).length} von dir`}`);
  zeilen.push(`Maß: ${allein(wahl) || OHNE_PENIS.includes(wahl?.akt) ? "kein Penis im Bild" : PENIS_MASS_TEXT}`);
  if (!allein(wahl) && Number(wahl?.quelle) !== 1) zeilen.push(`Dein Kopf: ${KOPF.find((k) => k.id === wahl?.kopf)?.label || "offen"}`);
  zeilen.push(`Ort: ${ort?.label || "offen"}`);
  zeilen.push(`Handlung: ${a?.label || "offen"}`);
  zeilen.push(`Stellung: ${h?.label || "offen"}`);
  const tiefen = a?.tiefe ? tiefenFuer(wahl?.akt, wahl?.toy) : [];
  if (tiefen.length) zeilen.push(`Tiefe: ${tiefen[wahl?.tiefe ?? 0]?.label || "offen"}`);
  if (a?.werkzeug === "toy") zeilen.push(`Toy: ${toyVon(wahl?.toy)?.label || "offen"}`);
  if (a?.werkzeug === "penis" && toyVon(wahl?.toy)) zeilen.push(`Dazu im anderen Loch: ${toyVon(wahl?.toy)?.label}`);
  if (a?.werkzeug === "finger") zeilen.push(`Finger: ${wahl?.anzahl}, ${wahl?.hand === "l" ? "linke" : "rechte"} Hand`);
  if (wahl?.ausdruck) zeilen.push(`Ausdruck: ${AUSDRUCK.find((x) => x.id === wahl.ausdruck)?.label || "offen"}`);
  if (wahl?.squirt) zeilen.push(`Squirt: ${SQUIRT.find((x) => x.id === wahl.squirt)?.label || "offen"}`);
  if (!allein(wahl) && wahl?.sperma) zeilen.push(`Sperma: ${SPERMA.find((x) => x.id === wahl.sperma)?.label || "offen"}`);
  zeilen.push(`Ihr Gesicht: ${gesichtLage(wahl)}`);
  return zeilen;
};

export const AUSDRUCK = [
  { id: "leise", label: "leise", text: "mouth open, quiet moaning" },
  { id: "laut", label: "laut", text: "mouth wide open, loud moaning, eyes squeezed" },
  { id: "konzentriert", label: "konzentriert", text: "brows drawn, lips pressed, eyes down at the contact point" },
  { id: "vertraeumt", label: "verträumt", text: "eyes half closed, soft lips, dreamy look" },
  { id: "blick", label: "Blick in die Linse", text: "eyes locked into the lens" },
  { id: "orgasmus", label: "Orgasmus", text: "she is coming, mouth open, eyes squeezed shut, brows drawn, jaw slack, flush across her chest" },
  { id: "kurz_davor", label: "kurz davor", text: "right at the edge, eyes screwed shut, breath held, body tense" },
  { id: "stoehnen", label: "stöhnen", text: "mouth open in a moan, eyes half closed" },
  { id: "atem", label: "schwer atmen", text: "lips parted, breathing hard through the mouth" },
  { id: "verbissen", label: "verbissen", text: "teeth together, jaw tight, eyes fixed on one point" },
  { id: "lippe", label: "Lippe zwischen den Zähnen", text: "lower lip caught between her teeth, eyes narrowed" },
  { id: "augen_zu", label: "Augen geschlossen", text: "eyes closed, face loose, mouth slightly open" },
  { id: "augen_rollen", label: "Augen verdreht", text: "eyes rolled back, lids low, mouth open" },
  { id: "erschoepft", label: "erschöpft", text: "spent, eyes heavy, mouth open, a strand of hair stuck to her cheek" },
];

export const ausdruckSatz = (id) => AUSDRUCK.find((a) => a.id === id)?.text || "";

export const SPERMA = [
  { id: "bauch", label: "auf den Bauch", text: "his cum on her belly" },
  { id: "brust", label: "auf die Brust", text: "his cum on her breasts" },
  { id: "gesicht", label: "ins Gesicht", text: "his cum on her face" },
  { id: "mund", label: "in den Mund", text: "his cum in her mouth" },
  { id: "innen", label: "innen", text: "his cum running out of her" },
];

export const SQUIRT = [
  { id: "leicht", label: "leicht", text: "a thin squirt, single strands" },
  { id: "stark", label: "stark", text: "a strong squirt, fluid across her thighs" },
];

export const spermaSatz = (id) => SPERMA.find((s) => s.id === id)?.text || "";
export const squirtSatz = (id) => SQUIRT.find((s) => s.id === id)?.text || "";
export const spermaMoeglich = (wahl) => !allein(wahl);

export const buildPrompt = (wahl) => {
  const ort = ORTE.find((o) => o.id === wahl?.ort);
  const h = haltungVon(wahl?.haltung);
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const teile = [];

  teile.push(kameraText(wahl));
  teile.push(FORMAT[formatFuer(camId(wahl))]);
  teile.push(personenText(wahl));
  if (!allein(wahl) && RICHTUNG[wahl?.spielart]) teile.push(RICHTUNG[wahl?.spielart]);
  if (!allein(wahl) && wahl?.kopf && Number(wahl?.quelle) !== 1) teile.push(kopfSatz(wahl.kopf));
  if (!allein(wahl) && !OHNE_PENIS.includes(wahl?.akt)) teile.push(PENIS_MASS);
  if (ort) teile.push(ort.text);
  if (h) teile.push(h.text);
  if (a) teile.push(kontaktSatz(wahl));

  teile.push(`her face: ${gesichtsEnglisch(wahl)}`);
  if (wahl?.ausdruck) teile.push(ausdruckSatz(wahl.ausdruck));
  teile.push(haendeText(wahl));
  teile.push(refsText(wahl));
  teile.push((allein(wahl) ? MOTIV_ALLEIN : MOTIV_FEST).join(", "));
  if (wahl?.squirt) teile.push(squirtSatz(wahl.squirt));
  if (!allein(wahl) && wahl?.sperma) teile.push(spermaSatz(wahl.sperma));
  teile.push("off-centre, slightly crooked");

  return schneide(teile.filter(Boolean).join(", "), GRENZE);
};

export const buildNeg = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const h = haltungVon(wahl?.haltung);
  const t = toyVon(wahl?.toy);
  const liste = [...(wahl?.akt === "gurt" ? NEGGURT : allein(wahl) ? NEGALLEIN : NEGEINZEL), ...NEGANATOMIE];

  if (wahl?.akt === "neunundsechzig") liste.push(...NEGKOPF);
  if (["neunundsechzig", "lecken", "lecken_fingern"].includes(wahl?.akt)) liste.push(...NEGKUSS);
  if (a?.werkzeug === "penis" && a?.tiefe) {
    liste.push(...NEGEINFUHR.filter((n) => (wahl?.tiefe ?? 0) > 0 || !n.includes("waiting at the entrance")));
  }
  if (a?.werkzeug === "penis") liste.push(...NEGPENIS);
  if (a?.werkzeug === "finger") {
    liste.push(
      ...NEGFINGER.filter((n) => {
        if (n.includes("at the entrance only") && (wahl?.tiefe ?? 0) === 0) return false;
        if (n.includes("no spread fingers") && /spread/i.test(h?.text || "")) return false;
        return true;
      })
    );
  }
  if (a?.werkzeug === "zunge") liste.push(...NEGRIM);
  if (wahl?.akt === "blasen") {
    liste.push(...NEGMUND);
    if ((wahl?.tiefe ?? 0) > 0) liste.push("no penis outside her mouth");
  }
  if (a?.loch === "a" && a.werkzeug !== "toy" && !t) liste.push(...NEGANAL);
  if (a?.werkzeug === "toy" || t) {
    const tief = wahl?.tiefe ?? 0;
    const stufe = tiefenFuer(wahl?.akt, wahl?.toy)[tief]?.id;
    const sitzt = tief > 0 && !["anreiben", "eingang", "klit"].includes(stufe);
    liste.push(...NEGTOY.filter((n) => sitzt || !n.includes("held in the hand")));
    if (!t || /dildo/i.test(t.id)) liste.push(...NEGDILDO);
    if (t && /vib/i.test(t.id)) liste.push("no vibrator hanging in the air", "no gap between vibrator and body");
    if (t && /gurt|strap/i.test(t.id)) liste.push("no strap-on hanging in front of the body", "no gap between harness and body");
    if (t && kettenToy(t)) liste.push(...NEGKETTE);
    if (t && /plug/i.test(t.id)) liste.push(...NEGPLUG);
  }
  if (wahl?.ausdruck) {
    liste.push(...NEGAUSDRUCK.filter((n) => !(n.includes("no smiling") && /laugh/i.test(h?.text || ""))));
  }
  if (wahl?.squirt) liste.push(...NEGSQUIRT);
  if (!allein(wahl) && wahl?.sperma) liste.push(...NEGSPERMA);
  liste.push(...NEGACHSE, ...NEGARM, ...ART_NEG, ...ACHSE_NEG);
  if (!istEdge(camId(wahl))) liste.push(...ANSCHNITT_NEG);

  liste.push(`format ${formatFuer(camId(wahl))}`);
  if (h?.gesicht === "pflicht") liste.push(...NEGGESICHT);
  if (wahl?.kopf === "verdeckt") liste.push("no male face", "no male head in frame");
  if (Number(wahl?.quelle) === 1) liste.push("no visible phone", "no hand of a third person");
  if (Number(wahl?.quelle) === 2) liste.push("no hand holding the camera");
  if (Number(wahl?.quelle) === 4) liste.push("no phone in frame", "no arm of the camera person");
  if (Number(wahl?.quelle) === 5) liste.push("no eye contact", "no posed framing", "no centred composition");

  return schneideListe(liste, NEG_MAX).join(", ");
};

const SPUREN = [
  ["allein", /exactly one woman, no man/i],
  ["zunge", /\btongue\b/i],
  ["toy", /\btoy\b|\bplug\b|\bchain\b|\bdildo\b/i],
  ["finger", /\bfingers?\b/i],
  ["mund", /\bmouth\b|\blips\b/i],
  ["penis", /\bpenis\b|\bshaft\b|\bglans\b/i],
];

export const pruefe = (wahl, prompt, negativ) => {
  const ergaenzt = [];
  let text = String(prompt || "").trim();
  let neg = String(negativ || "").trim();

  const spur = SPUREN.find(([, re]) => re.test(text))?.[0] || null;

  if (allein(wahl) && spur && ["penis", "mund", "finger"].includes(spur) && !/no man/i.test(text)) {
    text = text.replace(/^([^,]+),/, `$1, exactly one woman, no man,`);
    ergaenzt.push("Personenzahl ergänzt");
  }

  const a = AKTE.find((x) => x.id === wahl?.akt);
  const tiefen = a?.tiefe ? tiefenFuer(wahl?.akt, wahl?.toy) : [];
  const stufe = tiefen[wahl?.tiefe ?? 0];
  if (stufe && !text.includes(stufe.text)) {
    text = `${text}, ${stufe.text}`;
    ergaenzt.push("Tiefe ergänzt");
  }

  if (wahl?.akt === "toy_a") {
    const t = toyVon(wahl?.toy);
    if (t && kettenToy(t) && !/no chain lying on her back/i.test(neg)) {
      neg = [neg, ...NEGKETTE].filter(Boolean).join(", ");
      ergaenzt.push("Ketten-Negative ergänzt");
    }
  }

  if (allein(wahl) && !/no man/i.test(neg)) {
    neg = [neg, ...NEGALLEIN].filter(Boolean).join(", ");
    ergaenzt.push("Allein-Negative ergänzt");
  }

  if (!neg) {
    neg = buildNeg(wahl);
    ergaenzt.push("Negativ gestellt");
  }

  const zuLang = text.length > GRENZE;
  text = schneide(text, GRENZE);
  neg = schneideListe(neg.split(", "), NEG_MAX).join(", ");

  const hinweis = zuLang ? "Der Prompt war zu lang und wurde an der letzten Satzgrenze gekürzt." : undefined;

  return { prompt: text, negative: neg, ergaenzt, hinweis };
};

export const prueferFuer = pruefe;