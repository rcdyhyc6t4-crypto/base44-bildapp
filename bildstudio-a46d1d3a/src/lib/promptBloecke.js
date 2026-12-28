// promptBloecke.js

export const GRENZE = 1000;
export const NEG_MAX = 600;

export const ART_ORDER = [
  "vag", "reiten", "doggy", "anal", "solo", "hand", "oral", "lecken",
  "fingern", "dildo", "brueste", "schenkel", "stehen_bett", "zwei_maenner",
  "anal_ihm", "anal_ihr",
];

// Reihenfolge von oben nach unten. Jedes Feld hängt nur von denen über ihm ab,
// damit eine Änderung unten nie eine Einstellung oben überschreibt.
export const BLOECKE = [
  { key: "art", nr: 1, label: "Was passiert", hilfe: "Die Handlung bestimmt alles darunter." },
  { key: "werkzeug", nr: 2, label: "Womit", hilfe: "Nur bei Handlungen mit Werkzeug." },
  { key: "ort", nr: 3, label: "Wo", hilfe: "Eine Fläche, keine Stadt. Filtert die Haltungen." },
  { key: "stellung", nr: 4, label: "Haltung", hilfe: "Nur Lagen, die auf dieser Fläche Platz haben." },
  { key: "fesseln", nr: 5, label: "Fesselung", hilfe: "Nimmt die Hände weg und damit die Selbstaufnahme." },
  { key: "haende", nr: 6, label: "Hände", hilfe: "Nur, was neben einer Fesselung noch geht." },
  { key: "quelle", nr: 7, label: "Wie wird aufgenommen", hilfe: "Aus der Hand oder mit stehender Kamera." },
  { key: "winkel", nr: 8, label: "Winkelfilter", hilfe: "Passend hält die Achse sauber, alle gibt jeden Winkel der Quelle frei." },
  { key: "kamera", nr: 9, label: "Kamerawinkel", hilfe: "Nur Winkel, die zur Haltung und zur Quelle passen." },
  { key: "tiefe", nr: 10, label: "Wie tief", hilfe: "Stufe des Werkzeugs. Steht am Ende als harte Geometrie im Prompt." },
  { key: "bild", nr: 11, label: "Was zeigt das Bild", hilfe: "Personen und Gesichter. Nur, was aus dieser Handlung heraus möglich ist." },
  { key: "anschnitt", nr: 12, label: "Ausschnitt", hilfe: "Überschreibt den Ausschnitt, der im Bild steckt." },
  { key: "aufnahme", nr: 13, label: "Aufnahme", hilfe: "Heimlich heißt: schief, eng, Rauschen, kein Blick in die Linse." },
  { key: "gesicht", nr: 14, label: "Ihr Gesicht", hilfe: "Miene und Augenrichtung. Nur, wenn ihr Gesicht im Bild ist." },
  { key: "kleidung", nr: 15, label: "Kleidung", hilfe: "Was sie noch anhat." },
  { key: "fluessigkeit", nr: 16, label: "Flüssigkeit", hilfe: "Squirt nur mit Vulva im Bild, Sperma nur mit Penis im Spiel." },
  { key: "licht", nr: 17, label: "Licht", hilfe: "Handyoptik, kein Blitz bei Flüssigkeit." },
  { key: "zusatz", nr: 18, label: "Zusatz", hilfe: "Freitext, wird wörtlich ans Ende gehängt." },
];

export const EN = {
  "Normal, Missionar": "missionary",
  "Reiten": "riding",
  "Doggy": "from behind",
  "Anal bei ihr": "anal sex",
  "Selbstbefriedigung": "she masturbates",
  "Handjob": "handjob",
  "Blasen": "blowjob",
  "Lecken": "cunnilingus",
  "Fingern": "fingering",
  "Toy bei ihr": "toy on her",
  "Tittenfick": "titfuck",
  "Schenkelverkehr": "thighjob",
  "Sie steht vorn überbeugt": "standing bent forward",
  "Zwei Männer": "two men",
  "Anal bei ihm": "anal on him",
  "Rimming an ihr": "rimming her",

  "Finger": "finger",
  "Dildo": "dildo",
  "Zunge": "tongue",
  "Umschnallgürtel": "strap-on",
  "vaginal": "vaginally",
  "anal": "anally",
  "oral": "in her mouth",

  "Bett": "on the bed",
  "Couch": "on the couch",
  "Sessel": "in the armchair",
  "Gartenstuhl": "on a garden chair",
  "Liegestuhl": "on a lounger",
  "Boden": "on the floor",
  "Tisch": "on the table",
  "Arbeitsplatte": "on the counter",
  "Waschmaschine": "on the washing machine",
  "Treppe": "on the stairs",
  "Wand": "against the wall",
  "Mauer": "against a low wall",
  "Baum": "against a tree",
  "Dusche": "in the shower",
  "Badewanne": "in the bathtub",
  "Sauna": "in the sauna",
  "Balkon": "on the balcony",
  "Terrasse": "on the terrace",
  "Poolrand": "at the pool edge",
  "Draußen": "outdoors",
  "Garten": "in the garden",
  "Wald": "in the forest",
  "Strand": "on the beach",
  "Wiese": "on the grass",
  "Fahrersitz": "on the driver's seat",
  "Beifahrersitz": "on the passenger seat",
  "Rückbank": "on the back seat",
  "Kofferraum": "in the open trunk",

  "nackt": "nude",
  "BH": "wearing only a bra",
  "Dessous": "wearing lingerie",
  "Bikini": "wearing a bikini",
  "Slip beiseite": "panties pulled to the side",
  "halb bekleidet": "partly dressed",
  "T-Shirt hochgeschoben": "t-shirt pulled up",
  "Sonnenkleid hochgeschoben": "summer dress pulled up",
  "Strümpfe": "wearing stockings",
  "Strapse": "wearing a garter belt",
  "Bademantel offen": "open bathrobe",

  "frei": "free, resting",
  "eine Hand an ihrer Hüfte": "one hand on her hip",
  "eine Hand an ihrem Kopf": "one hand on her head",
  "eine Hand an ihrer Brust": "one hand on her breast",
  "eine Hand stützt ab": "one hand bracing",
  "Hände über dem Kopf": "hands tied above the head",
  "Hände auf dem Rücken": "hands tied behind the back",
  "ans Bett": "hands tied to the bed",
  "an den Stuhl": "hands tied to a chair",
  "Fußfesseln": "ankles tied together",

  "kein": "none",
  "Squirt, wenig": "squirt, a little",
  "Squirt, mittel": "squirt, a moderate amount",
  "Sperma, wenig": "cum, a little",
  "Sperma, mittel": "cum, a moderate amount",
  "beides, wenig": "squirt and cum, a little",

  "du filmst": "you yourself, in your own hand",
  "jemand filmt": "somebody else, holding the phone",
  "aus der Ferne": "nobody, the phone left standing at a distance",

  "normal": "normal",
  "heimlich": "secretly",
  "erwischt": "caught",

  "ruhig": "relaxed, mouth closed",
  "Mund leicht offen": "mouth slightly open",
  "Lippen geöffnet, schwer atmend": "lips parted, breathing hard",
  "stöhnt": "moaning, mouth open",
  "stöhnt laut": "moaning loudly, mouth wide",
  "Zähne an der Lippe": "teeth on her lower lip",
  "Augen zugekniffen": "eyes squeezed shut with pleasure",
  "Orgasmus": "orgasm face, features pulled tight, mouth open",
  "kurzer Schrei": "short cry, mouth wide open",
  "danach, selig": "afterwards, blissed out, face slack",
  "Wangen gerötet": "cheeks flushed and shiny",
  "in die Kamera": "eyes straight to the lens, small smile",
  "in die Kamera, stöhnend": "eyes to the lens, mouth open, moaning",
  "lachend": "laughing",
  "ertappt": "caught, half laughing",
  "abgewandt": "face turned away, eyes off the camera",
  "zu ihm": "eyes up at him",
  "an sich selbst": "eyes down on herself, watching",
  "Augen zu": "eyes shut",

  "Tageslicht": "daylight",
  "Sonne": "hard sunlight",
  "goldene Stunde": "low golden evening sun",
  "bedeckt": "overcast flat light",
  "Abendlicht": "evening light",
  "Kunstlicht": "indoor lamp light",
  "Kerze": "candlelight",
  "Dämmerung": "dusk",
  "Blitz": "phone flash",

  "schlank": "slim",
  "normal gebaut": "average build",
  "weich": "soft build",
  "sportlich": "athletic",
  "kräftig": "sturdy build",
  "helle Haut": "fair skin",
  "olive Haut": "olive skin",
  "gebräunte Haut": "tanned skin",
};

export const ORTE = [
  "Bett", "Couch", "Sessel", "Gartenstuhl", "Liegestuhl", "Boden", "Tisch", "Arbeitsplatte",
  "Waschmaschine", "Treppe", "Wand", "Mauer", "Baum", "Dusche", "Badewanne", "Sauna",
  "Balkon", "Terrasse", "Poolrand", "Draußen", "Garten", "Wald", "Strand", "Wiese",
  "Fahrersitz", "Beifahrersitz", "Rückbank", "Kofferraum",
];

export const ENG = ["Fahrersitz", "Beifahrersitz", "Rückbank", "Kofferraum", "Dusche"];
export const OHNE_FERN = ["Dusche"];
export const DRAUSSEN = ["Draußen", "Garten", "Wald", "Strand", "Wiese", "Balkon", "Terrasse", "Poolrand"];

const LIEG = [
  "Bett", "Couch", "Sessel", "Boden", "Tisch", "Arbeitsplatte", "Waschmaschine", "Treppe",
  "Rückbank", "Kofferraum", "Badewanne", "Sauna", "Liegestuhl", "Wiese", "Strand", "Garten",
  "Draußen", "Terrasse", "Balkon", "Poolrand",
];
const WAND = ["Wand", "Dusche", "Treppe", "Mauer", "Baum"];
const KANTE = [
  "Bett", "Couch", "Sessel", "Tisch", "Arbeitsplatte", "Waschmaschine", "Treppe", "Badewanne",
  "Mauer", "Poolrand", "Balkon", "Terrasse", "Liegestuhl",
];
const SITZ = [
  "Bett", "Couch", "Sessel", "Gartenstuhl", "Liegestuhl", "Boden", "Tisch", "Arbeitsplatte",
  "Waschmaschine", "Rückbank", "Kofferraum", "Wiese", "Strand", "Garten", "Draußen", "Balkon", "Terrasse",
];
const STEHT = ["Boden", "Wand", "Dusche", "Treppe", "Draußen", "Garten", "Wald", "Strand", "Wiese", "Terrasse", "Balkon"];
const FAHRER = ["Fahrersitz"];
const BEIFAHRER = ["Beifahrersitz"];
const SITZ_AUTO = ["Fahrersitz", "Beifahrersitz"];

export const TIE = ["Bett", "Couch", "Sessel", "Treppe", "Kofferraum", "Liegestuhl", "Gartenstuhl", "Baum"];
export const STUHL = ["Sessel", "Gartenstuhl", "Liegestuhl"];

export const NEGREF = [
  "no different face",
  "no changed hairline",
  "no beard, no stubble",
  "no changed body weight",
  "no extra tattoos",
  "no other skin tone",
  "no plastic skin",
];

export const NEGPOV = [
  "no side view",
  "no third person angle",
  "no visible phone",
  "no wide room view",
  "no full body from outside",
  "no her head at the bottom edge",
];

export const NEGFERN = [
  "no hand holding the phone",
  "no arm in frame",
  "no selfie angle",
  "no phone in the frame",
];

export const NEGPENIS = [
  "no shaft lying flat on his belly",
  "no glans resting against her outside",
  "no air gap between his pelvis and her body",
  "no hovering above her",
];

export const NEGACHSE = [
  "no bent axis",
  "no tilted insertion",
  "no inserted part visible outside",
  "no part outside that should be inside",
];

export const NEGDILDO = [
  "no dildo base towards the body",
  "no tip pointing away from the body",
  "no toy lying across the frame",
  "no toy held at an angle",
];

export const NEGFLUID = [
  "no fountain, no jet across the room",
  "no puddle under the whole body",
  "no thick ropes of cum",
  "no strings longer than a hand width",
  "no foam, no bubbles",
];

export const NEGHEIMLICH = [
  "no eye contact with the lens",
  "no centred framing",
  "no perfect horizon",
  "no studio light",
  "no posed smile",
];

// ---------- Kameras ----------
// Fünfzehn Winkel. Die Beschriftung sagt, wo das Handy steht und was man dann
// sieht. gruppe steuert den Ausschnitt, die Quelle den Zugriff.
// mund_* ist die Fassung von oben herab, je nachdem was gerade das Motiv ist.

export const CAMS = {
  pov: {
    label: "Aus der Hand, gerade nach vorn",
    gruppe: "gleich",
    winkel: "phone in his own right hand at his own eye height, lens pointing away from him along his line of sight, his forearm and thumb edge along the lower edge of the frame, his own body only a dark edge at the bottom",
    solo: "phone just outside the frame at his own eye height, lens pointing away from him along his line of sight",
    neg: ["no side view"],
  },
  pov_bauch: {
    label: "Aus der Hand, von oben herab",
    gruppe: "abwaerts",
    winkel: "phone in his own right hand held above his own body, lens tilted steeply down along his own body, his back or belly and pubic hair in the lower third of the frame, the contact directly beyond it, her body above that, her face at the very top edge of the frame, her body strongly foreshortened and running away from the lens",
    mund_schaft: "vertical portrait frame, phone in his own right hand held above her, lens tilted steeply down, her face large in the upper half and tipped back with her chin up, her eyes up into the lens, her mouth open, his shaft coming into the frame from the left edge and held by his own left hand around the base, his thigh a dark edge along the left side, her breasts and her kneeling body receding and foreshortened towards the bottom edge",
    mund_zunge: "vertical portrait frame, phone in his own right hand held high above her, lens tilted steeply down, her face large in the upper half and tipped back with her chin up, her eyes up into the lens, her mouth open, her belly and her pubic mound below her face, his head and his tongue at her vulva in the lower third and still partly in frame, his shoulders and his back a dark mass along the bottom edge, his own hand holding her labia apart, her knees up beside the frame edge",
    mund_finger: "vertical portrait frame, phone in his own right hand held above her, lens tilted steeply down, her face large in the upper half and tipped back with her chin up, her eyes up into the lens, her mouth open, her belly and her pubic mound below her face, his hand working between her labia in the lower third and fully in frame, his forearm running out of the bottom edge, his own other hand holding her labia apart, her knees up beside the frame edge",
    mund_toy: "vertical portrait frame, phone in his own right hand held above her, lens tilted steeply down, her face large in the upper half and tipped back with her chin up, her eyes up into the lens, her mouth open, her belly and her pubic mound below her face, the rounded tip and the shaft of the toy at her in the lower third and fully in frame, the base and his fist below at the bottom edge, his own other hand holding her labia apart",
    solo: "phone just outside the frame above his own body, lens tilted steeply down along his own body, his back or belly in the lower third, her body beyond it foreshortened, her face at the top edge",
    neg: ["no side view", "no her head at the bottom edge", "no her face below the contact", "no body lying across the frame"],
  },
  pov_tief: {
    label: "Aus der Hand, tief neben der Hüfte nach oben",
    gruppe: "aufwaerts",
    winkel: "phone in his own hand low beside his hip, lens tilted up along her body, the contact in the lower third, her belly and breasts above, her face at the top edge, everything heavily foreshortened",
    solo: "phone just outside the frame low beside his hip, lens tilted up along her body",
    neg: ["no side view", "no her head at the bottom edge"],
  },
  pov_hinten: {
    label: "Aus der Hand, von hinten über die eigene Hüfte",
    gruppe: "gleich",
    winkel: "phone in his own hand beside his own hip, lens forward past his hip at her back, her spine and the back of her head along the frame, his hip as a dark edge, the contact just beyond it",
    solo: "phone just outside the frame beside his hip, lens forward at her back",
    neg: ["no side view", "no her face to the lens"],
  },
  pov_zurueck: {
    label: "Aus der Hand, rückwärts über die eigene Hüfte",
    gruppe: "gleich",
    winkel: "phone in his own hand beside his hip, lens pointing backwards past his own body, his own hip and thigh as a dark edge in the foreground, the contact and her face just beyond it",
    solo: "phone just outside the frame beside his hip, lens pointing backwards past his body",
    neg: ["no side view", "no forward view past his own belly"],
  },
  pov_nah: {
    label: "Aus der Hand, dicht an der Stelle",
    gruppe: "kontakt",
    winkel: "phone in his own hand a hand width from the contact, wide angle, the contact filling the frame, her skin around it, nothing else",
    solo: "phone just outside the frame a hand width from the contact, wide angle",
    neg: ["no full bodies", "no faces above the nose", "no side view"],
  },
  macro: {
    label: "Ganz nah, nur die Stelle",
    gruppe: "kontakt",
    winkel: "tight close-up, only the contact point and a hand width around it",
    solo: "tight close-up, only the contact point and a hand width around it",
    neg: ["no full bodies", "no faces above the nose"],
  },
  cam_third: {
    label: "Jemand filmt, von der Seite",
    gruppe: "gleich",
    winkel: "held by a second person at chest height, one step off-axis, slightly crooked, the holder's hands not in frame",
    solo: "held by a second person at chest height, one step off-axis, slightly crooked",
    neg: ["no centred framing"],
  },
  cam_third_tief: {
    label: "Jemand filmt, von unten",
    gruppe: "aufwaerts",
    winkel: "held by a second person low near the floor, pointing slightly up at the contact and her face at the same time, both inside the frame, slightly crooked",
    solo: "held by a second person low near the floor, pointing slightly up, slightly crooked",
    neg: ["no centred framing", "no her head out of frame"],
  },
  cam_third_hoch: {
    label: "Jemand filmt, von oben",
    gruppe: "abwaerts",
    winkel: "held by a second person standing above, pointing down at the contact from shoulder height, slightly crooked",
    solo: "held by a second person standing above, pointing down from shoulder height, slightly crooked",
    neg: ["no centred framing"],
  },
  cam_rueck: {
    label: "Jemand filmt, über deinen Rücken",
    gruppe: "gleich",
    winkel: "held by a second person behind him, looking over his back at her, his back and shoulder dark in the foreground, her face and the contact beyond it, slightly crooked",
    solo: "held by a second person behind him, looking over his back, slightly crooked",
    neg: ["no centred framing", "no her face hidden behind his shoulder"],
  },
  fern: {
    label: "Handy steht, frontal versetzt",
    gruppe: "gleich",
    winkel: "phone propped at hip height on whatever stands there, a shelf, a stone, a bag or the floor, whole scene in frame, slightly crooked, nobody holding it",
    solo: "phone propped at hip height, whole scene in frame, slightly crooked, nobody holding it",
    fern: "phone propped at hip height on whatever stands there, a shelf, a stone, a bag or the floor, whole scene in frame including the surroundings, both bodies complete from head to feet, slightly crooked, nobody holding it",
    neg: ["no centred framing"],
  },
  fern_seitlich: {
    label: "Handy steht, seitlich",
    gruppe: "gleich",
    winkel: "phone propped at the side at hip height, whole scene in frame from the side, slightly crooked, nobody holding it",
    solo: "phone propped at the side at hip height, whole scene in frame, slightly crooked, nobody holding it",
    fern: "phone propped at the side at hip height, whole scene in frame from the side, both bodies complete, slightly crooked, nobody holding it",
    neg: ["no centred framing"],
  },
};

export const SELF_CAMERAS = ["pov", "pov_bauch", "pov_tief", "pov_hinten", "pov_zurueck", "pov_nah", "macro"];
export const THIRD_CAMERAS = ["cam_third", "cam_third_tief", "cam_third_hoch", "cam_rueck", "macro"];
export const FERN_CAMERAS = ["fern", "fern_seitlich", "macro"];

export const POV_ACHSEN = ["pov", "pov_bauch", "pov_tief", "pov_hinten", "pov_zurueck", "pov_nah"];

export const QUELLEN = ["du filmst", "jemand filmt", "aus der Ferne"];
export const SOURCE_CAMERAS = [SELF_CAMERAS, THIRD_CAMERAS, FERN_CAMERAS];

export const KAMERA_MAP = {
  pov: "pov",
  pov_arm: "pov",
  pov_ruecken: "pov_bauch",
  pov_senkrecht: "pov_bauch",
  pov_zwischen: "pov_bauch",
  pov_ueber: "pov_hinten",
  pov_low: "pov_tief",
  pov_knie: "pov_tief",
  pov_seitlich: "pov_tief",
  pov_nah: "pov_nah",
  macro: "macro",
  vorn: "cam_third",
  seitlich: "cam_third",
  hinten: "cam_rueck",
  hinten_tief: "cam_third_tief",
  cam_third: "cam_third",
  cam_third_seitlich: "cam_third",
  cam_third_hinten: "cam_third",
  cam_third_nah: "cam_third",
  sie_vorn: "cam_third",
  sie_seitlich: "cam_third",
  sie_arm: "cam_third",
  sie_nah: "cam_third",
  sie_hinten: "cam_third",
  vorn_tief: "cam_third_tief",
  seitlich_tief: "cam_third_tief",
  unten: "cam_third_tief",
  cam_third_low: "cam_third_tief",
  sie_vorn_tief: "cam_third_tief",
  sie_seitlich_tief: "cam_third_tief",
  sie_hinten_tief: "cam_third_tief",
  oben: "cam_third_hoch",
  cam_third_hoch: "cam_third_hoch",
  sie_oben: "cam_third_hoch",
  steht_hoch: "cam_third_hoch",
  steht_fern: "fern",
  steht_fern_tief: "fern",
  fern: "fern",
  fern_totale: "fern",
  fern_weit_tief: "fern",
  fern_halb: "fern",
  fern_vorn: "fern",
  fern_hinten: "fern",
  fern_schief: "fern",
  fern_handy: "fern",
  fern_hoch: "cam_third_hoch",
  fern_nah: "pov_nah",
  steht_seitlich: "fern_seitlich",
  steht_seitlich_tief: "fern_seitlich",
  fern_seitlich: "fern_seitlich",
};

export const WEIT_FERN = ["fern"];
export const NAH_CAMS = ["macro", "pov_nah", "pov_bauch", "pov_tief", "cam_third_tief"];
export const WEIT_CAMS = ["cam_third", "cam_rueck", "fern", "fern_seitlich"];
export const VON_OBEN = ["pov_bauch", "cam_third_hoch", "fern"];

// ---------- Bildinhalt ----------
// ihr/sein meint das Gesicht, nicht den Körper. Ein Bild mit sein fällt bei
// Selbstaufnahme weg, ein Bild mit ihr trägt die Gesichtspflicht.

export const BILD = [
  { id: "sie_ganz", label: "sie, ganz", refs: 0, crop: "ganz", ihr: true, sein: false, neg: [] },
  { id: "sie_oberkoerper", label: "sie, Oberkörper", refs: 0, crop: "oberkoerper", ihr: true, sein: false, neg: ["no legs in frame"] },
  { id: "sie_gesicht", label: "sie, nur Gesicht", refs: 0, crop: "gesicht", ihr: true, sein: false, neg: ["no bodies below the shoulders"] },
  { id: "sie_er", label: "sie und er, beide Gesichter", refs: 1, crop: "ganz", ihr: true, sein: true, neg: [] },
  { id: "sie_er_kopf", label: "sie und sein Körper, sein Kopf draußen", refs: 1, crop: "ganz", ihr: true, sein: false, neg: ["no his own head in frame"] },
  { id: "sie_er_ohne", label: "sie und er, ohne Gesichter", refs: 1, crop: "ganz", ihr: false, sein: false, neg: ["no faces"] },
  { id: "sie_kontakt", label: "nur Kontakt", refs: 1, crop: "kontakt", ihr: false, sein: false, neg: ["no full bodies", "no faces"] },
  { id: "nur_er", label: "nur sein Körper, ohne Kopf", refs: 3, crop: "ganz", ihr: false, sein: false, neg: ["no woman in frame", "no his head in frame"] },
  { id: "sie_ohne_ihn", label: "sie, er nicht im Bild", refs: 4, crop: "ganz", ihr: true, sein: false, neg: ["no second person beside her"] },
  { id: "zwei_maenner", label: "sie und zwei Männer", refs: 2, crop: "ganz", ihr: true, sein: false, neg: [] },
];

export const ANSCHNITT = [
  { id: "ganz", label: "ganze Figur" },
  { id: "oberkoerper", label: "ab Taille" },
  { id: "gesicht", label: "nur Gesicht" },
  { id: "kontakt", label: "nur Kontakt" },
];

export const ANSCHNITT_TEXT = {
  ganz: { abwaerts: "", aufwaerts: "", gleich: "", kontakt: "" },
  oberkoerper: {
    abwaerts: "framed from her waist up, her chest and face filling the frame",
    aufwaerts: "framed from her waist up, her chest and face filling the frame",
    gleich: "framed from her waist up, her chest and face filling the frame",
    kontakt: "framed from her waist up",
  },
  gesicht: {
    abwaerts: "framed only on her face, the body cropped off",
    aufwaerts: "framed only on her face, the body cropped off",
    gleich: "framed only on her face, the body cropped off",
    kontakt: "framed only on her face",
  },
  kontakt: {
    abwaerts: "framed only on the contact point and a hand width around it",
    aufwaerts: "framed only on the contact point and a hand width around it",
    gleich: "framed only on the contact point and a hand width around it",
    kontakt: "",
  },
};

export const ANSCHNITT_NEG = {
  oberkoerper: ["no legs in frame", "no full bodies"],
  gesicht: ["no bodies below the shoulders", "no wide room view"],
  kontakt: ["no full bodies", "no faces", "no wide room view"],
};

export const HANDFESSELN = [
  "Hände über dem Kopf",
  "Hände auf dem Rücken",
  "ans Bett",
  "an den Stuhl",
];

export const HAENDE = [
  "frei",
  "eine Hand an ihrer Hüfte",
  "eine Hand an ihrem Kopf",
  "eine Hand an ihrer Brust",
  "eine Hand stützt ab",
  ...HANDFESSELN,
];

export const FESSELN = ["keine", ...HANDFESSELN, "Fußfesseln"];

export const KOERPER = [
  "schlank",
  "normal gebaut",
  "weich",
  "sportlich",
  "kräftig",
  "helle Haut",
  "olive Haut",
  "gebräunte Haut",
];

export const WINKEL = [
  { id: "passend", label: "nur was passt" },
  { id: "alle", label: "alle zeigen" },
];

export const GESICHT = [
  { id: "ruhig", label: "ruhig", text: "relaxed, mouth closed", neg: ["no open mouth"] },
  { id: "leicht_offen", label: "Mund leicht offen", text: "mouth slightly open", neg: ["no closed mouth"] },
  { id: "atmet", label: "Lippen geöffnet, schwer atmend", text: "lips parted, breathing hard", neg: ["no closed mouth"] },
  { id: "stoehnt", label: "stöhnt", text: "moaning, mouth open", neg: ["no closed mouth, no calm face"] },
  { id: "stoehnt_laut", label: "stöhnt laut", text: "moaning loudly, mouth wide", neg: ["no closed mouth, no quiet face"] },
  { id: "lippe", label: "Zähne an der Lippe", text: "teeth on her lower lip", neg: ["no open mouth"] },
  { id: "augen_zu_lust", label: "Augen zugekniffen", text: "eyes squeezed shut with pleasure", neg: ["no wide open eyes"] },
  { id: "orgasmus", label: "Orgasmus", text: "orgasm face, features pulled tight, mouth open", neg: ["no calm face, no closed mouth"] },
  { id: "schrei", label: "kurzer Schrei", text: "short cry, mouth wide open", neg: ["no closed mouth, no small mouth"] },
  { id: "danach", label: "danach, selig", text: "afterwards, blissed out, face slack", neg: ["no tense face"] },
  { id: "geroetet", label: "Wangen gerötet", text: "cheeks flushed and shiny", neg: ["no pale even skin"] },
  { id: "kamera", label: "in die Kamera", text: "eyes straight to the lens, small smile", neg: ["no eyes closed", "no looking away"] },
  { id: "kamera_stoehnt", label: "in die Kamera, stöhnend", text: "eyes to the lens, mouth open, moaning", neg: ["no eyes closed", "no closed mouth"] },
  { id: "lachend", label: "lachend", text: "laughing", neg: ["no serious face"] },
  { id: "ertappt", label: "ertappt", text: "caught, half laughing", neg: ["no calm face"] },
  { id: "abgewandt", label: "abgewandt", text: "face turned away, eyes off the camera", neg: ["no eyes to the lens"] },
  { id: "zu_ihm", label: "zu ihm", text: "eyes up at him", neg: ["no eyes to the lens"] },
  { id: "selbst", label: "an sich selbst", text: "eyes down on herself, watching", neg: ["no eyes to the lens"] },
  { id: "augen_zu", label: "Augen zu", text: "eyes shut", neg: ["no open eyes"] },
];

export const AUFNAHME = ["normal", "heimlich", "erwischt"];

export const KLEIDUNG = [
  "nackt", "BH", "Dessous", "Bikini", "Slip beiseite", "halb bekleidet",
  "T-Shirt hochgeschoben", "Sonnenkleid hochgeschoben", "Strümpfe", "Strapse", "Bademantel offen",
];

export const FLUESSIG = [
  "kein", "Squirt, wenig", "Squirt, mittel", "Sperma, wenig", "Sperma, mittel", "beides, wenig",
];

export const LOOKS = [
  "Tageslicht", "Sonne", "goldene Stunde", "bedeckt", "Abendlicht", "Kunstlicht", "Kerze", "Dämmerung", "Blitz",
];

export const ZWEI_MANN = [
  "einer vorn, einer hinten", "beide blasen, einer bläst, einer fickt", "doppelt in sie",
];

export const LEER = {
  art: null, werkzeug: null, tiefe: null, bild: null, anschnitt: null, ort: null, stellung: null,
  haende: null, fesseln: null, quelle: 0, kamera: null, winkel: "passend", aufnahme: null,
  gesicht: null, kleidung: null, fluessigkeit: null, licht: null, koerper: null, zusatz: "",
};

// ---------- Tiefen ----------

export const D_PENIS = [
  ["Eichel", "penis_eichel",
   "his glans leads into {Z}, the shaft in one straight line back to his pelvis, the base and scrotum outside and visible",
   "only the glans makes contact, nothing swallowed, the shaft straight behind it",
   "no shaft inside her, no glans tilted against her, no gap between glans and her body"],
  ["halb", "penis_halb",
   "his glans and the front half of his shaft are inside {Z}, the shaft running in one straight line back to his pelvis, the base and scrotum outside and visible",
   "half the length swallowed, the base still outside, the shaft straight",
   "no upright shaft, no shaft bending, no air gap between her pelvis and his"],
  ["ganz", "penis_ganz",
   "his whole shaft is inside {Z} in one straight line from his pelvis, nothing of the shaft shows between the bodies, only his base and scrotum stay outside",
   "full length in, flesh against flesh, no shaft visible, no bend",
   "no shaft lying on his belly, no glans resting outside, no bent shaft"],
  ["bis zum Anschlag", "penis_anschlag",
   "his whole shaft is inside {Z} in one straight line and pressed in, her flesh dents around his base, nothing of the shaft shows between the bodies",
   "full length plus pressure, skin bunched, no shaft visible, no bend",
   "no shaft lying on his belly, no floating pelvis, no bent shaft"],
];

export const D_FINGER = [
  ["Spitze", "finger_spitze",
   "her fingertip leads onto {Z}, the finger in one straight line back to her wrist, the palm facing her body",
   "tip denting the entrance, nothing inside, the finger straight",
   "no penetration beyond the first joint, no bent fingertip"],
  ["ein Finger", "finger_eins",
   "one finger inside {Z} up to the knuckle, straight from her wrist, the palm towards her body",
   "one finger, knuckle at the entrance, the finger straight",
   "no second finger, no bent finger"],
  ["zwei Finger", "finger_zwei",
   "two fingers inside {Z} together, straight from her wrist, only the tips slightly spread",
   "two fingers, opening stretched around them, the fingers straight",
   "no third finger, no fist, no fingers entering sideways"],
  ["tief", "finger_tief",
   "two fingers pushed deep into {Z}, straight from her wrist, the palm against her",
   "fingers fully in, palm contact, the fingers straight",
   "no fist, no thumb, no bent fingers"],
];

export const D_DILDO = [
  ["Spitze", "dildo_spitze",
   "the rounded tip leads into {Z}, the toy in one straight line out from her body, the base and her fist behind it, the suction cup pointing away from her",
   "tip touching, the toy mostly outside, the tip at her body",
   "no dildo turned around, no base towards her, no tip pointing away"],
  ["ein Drittel", "dildo_drittel",
   "the first third inside {Z}, the toy in one straight line out from her body, the shaft and her fist outside",
   "one third in, the shaft long outside and straight",
   "no base inside, no toy at an angle"],
  ["halb", "dildo_halb",
   "half the toy inside {Z}, the toy in one straight line out from her body, the hand at the base outside",
   "half length in, the base in her hand outside, the toy straight",
   "no whole toy inside, no toy at an angle"],
  ["ganz", "dildo_ganz",
   "the toy almost fully inside {Z}, the toy in one straight line out from her body, only the base and her hand outside",
   "full length in, base at the rim, no shaft visible",
   "no suction cup inside her, no tip outside, no toy at an angle"],
];

export const D_ZUNGE = [
  ["Spitze", "zunge_spitze",
   "only the very tip of his tongue touches {Z}, the tongue coming in one line out of his mouth, his chin below it",
   "tip contact, the tongue visible and straight out of his mouth",
   "no tongue inside, no tongue bent sideways"],
  ["flach", "zunge_flach",
   "his tongue lies flat and wide across {Z}, coming in a straight line from his mouth, his lips on her skin",
   "whole tongue surface, no tip-only contact, the tongue straight",
   "no pointed tongue, no tongue from the side"],
  ["eingedrückt", "zunge_drueck",
   "his tongue presses a few millimetres into {Z}, straight from his mouth, the rim dented around it",
   "slight stretch, still shallow, the tongue straight",
   "no deep penetration, no tongue at an angle"],
  ["tief", "zunge_tief",
   "his tongue inside {Z} up to the middle, straight from his mouth, his nose on her skin",
   "tongue partly inside, rim closed around it, the tongue straight",
   "no whole tongue inside, no tongue entering from the side"],
];

export const D_ORAL = [
  ["Eichel", "oral_eichel",
   "his glans leads between her lips, the shaft in one straight line back to his pelvis, her lips behind the glans",
   "glans inside, the shaft outside and straight",
   "no deeper, no glans outside her lips, no shaft at an angle"],
  ["halb", "oral_halb",
   "half the shaft in her mouth, the shaft in one straight line back to his pelvis, her hand at the base outside",
   "half length in, lips mid-shaft, the shaft straight",
   "no full length, no shaft bending"],
  ["ganz", "oral_ganz",
   "his whole shaft in her mouth, in one straight line from his pelvis, her nose at his base",
   "full length in, lips at the base, no shaft visible",
   "no gap, no shaft visible, no shaft at an angle"],
  ["tief in den Hals", "oral_hals",
   "the shaft pushed past her lips into her throat, in one straight line from his pelvis, her chin on his scrotum",
   "deep, throat visibly stretched, the shaft straight",
   "no gagging face, no pulled back head, no shaft at an angle"],
];

export const D_HAND = [
  ["locker", "hand_locker",
   "loose fist at mid-shaft, the shaft running in one straight line through her fist, the glans clear above the fist, the corona facing down towards her knuckles, the frenulum on the underside",
   "fist below the corona, the shaft between fist and base straight, the glans above the fist",
   "no bent glans, no glans at an angle to the shaft, no second corona"],
  ["fest", "hand_fest",
   "firm fist at mid-shaft, skin slightly bunched in front of it, the shaft running in one straight line, the glans above the fist with the corona facing down",
   "tight grip, foreskin pushed forward, the glans still clear of the fist",
   "no loose fingers, no glans swallowed by the fist, no bent glans"],
  ["schnell", "hand_schnell",
   "fast motion, the fist blurred on the shaft, the glans sharp above it, the shaft running in one straight line",
   "motion blur only on the hand, the glans readable and above the fist",
   "no sharp hand, no bent glans"],
  ["Kante", "hand_kante",
   "palm edge pressed under the glans, the shaft below it in one straight line, the glans above the palm edge with the corona facing down",
   "pressure point under the corona, the glans clear above the palm edge",
   "no full fist, no bent glans"],
];

export const D_BRUST = [
  ["dazwischen", "brust_dazwischen",
   "the shaft lies between her breasts in one straight line from his pelvis, the glans out above them",
   "shaft hidden between the breasts, glans out, the shaft straight",
   "no deeper, no shaft at an angle"],
  ["gedrückt", "brust_gedrueckt",
   "her breasts pressed together around the shaft, the shaft in one straight line from his pelvis, skin dented, the glans at her chin",
   "tight, glans just at her chin, the shaft straight",
   "no loose breasts, no shaft bending"],
  ["tief", "brust_tief",
   "the shaft pushed up to her chin in one straight line from his pelvis, her breasts squeezed hard",
   "deep between the breasts, glans at her lips, no shaft visible",
   "no gap, no shaft visible, no shaft at an angle"],
];

export const D_SCHENKEL = [
  ["dazwischen", "schenkel_dazwischen",
   "the shaft between her closed thighs in one straight line from his pelvis, the glans out in front of them",
   "shaft hidden, glans out, the shaft straight",
   "no penetration, no shaft at an angle"],
  ["gedrückt", "schenkel_gedrueckt",
   "her thighs pressed together around the shaft, the shaft in one straight line from his pelvis, skin dented, the glans in front",
   "tight, glans out in front, the shaft straight",
   "no loose legs, no shaft bending"],
  ["bis zum Anschlag", "schenkel_anschlag",
   "pushed fully through between her thighs in one straight line, the glans far in front of her, his base at her back",
   "full length through, no shaft visible between the thighs",
   "no shaft visible, no shaft at an angle"],
];

export const D_FINGER_HIM = [
  ["Spitze", "him_finger_spitze",
   "her fingertip leads onto {Z}, the finger in one straight line back to her wrist, the palm facing his body",
   "tip contact only, the finger straight",
   "no penetration beyond the joint, no bent fingertip"],
  ["ein Finger", "him_finger_eins",
   "one finger inside {Z} up to the knuckle, straight from her wrist",
   "one finger, knuckle at the rim, the finger straight",
   "no second finger, no bent finger"],
  ["zwei Finger", "him_finger_zwei",
   "two fingers inside {Z} together, straight from her wrist, only the tips slightly spread",
   "opening stretched around two fingers, the fingers straight",
   "no third finger, no fingers entering sideways"],
  ["tief", "him_finger_tief",
   "two fingers pushed deep in {Z}, straight from her wrist, the palm on his cheek",
   "fingers fully in, palm contact, the fingers straight",
   "no fist, no bent fingers"],
];

export const D_DILDO_HIM = [
  ["Spitze", "him_dildo_spitze",
   "the rounded tip leads into {Z}, the toy in one straight line out from his body, the base in her fist behind it, the suction cup pointing away from him",
   "tip touching, the toy outside, the tip at his body",
   "no dildo turned around, no base towards him, no tip pointing away"],
  ["ein Drittel", "him_dildo_drittel",
   "the first third inside {Z}, the toy in one straight line out from his body, the shaft and her fist outside",
   "one third in, the shaft long outside and straight",
   "no base inside, no toy at an angle"],
  ["halb", "him_dildo_halb",
   "half the toy inside {Z}, the toy in one straight line out from his body, the base in her fist outside",
   "half length in, her hand at the base outside, the toy straight",
   "no whole toy inside, no toy at an angle"],
  ["ganz", "him_dildo_ganz",
   "the toy almost fully in {Z}, the toy in one straight line out from his body, only the base in her fist outside",
   "full length in, base at the rim, no shaft visible",
   "no suction cup inside him, no tip outside, no toy at an angle"],
];

export const D_STRAP = [
  ["Spitze", "strap_spitze",
   "the tip of the strap-on leads into {Z}, the toy in one straight line out from her pelvis, the base flat against her pelvis, harness on her hips",
   "tip touching, the toy mostly outside, the tip at his body",
   "no harness floating, no toy at an angle"],
  ["halb", "strap_halb",
   "half the strap-on inside {Z}, the toy in one straight line out from her pelvis, the base against her pelvis",
   "half length in, base against her, the toy straight",
   "no gap between base and pelvis, no toy at an angle"],
  ["ganz", "strap_ganz",
   "the strap-on fully inside {Z}, in one straight line from her pelvis, their pelvises touching",
   "full length in, no shaft visible, no bend",
   "no gap, no shaft showing, no bent toy"],
  ["bis zum Anschlag", "strap_anschlag",
   "full length plus pressure in one straight line, his flesh dented by her pelvis",
   "pelvis pressed in, skin bunched, no bend",
   "no air gap, no bent toy"],
];

export const D_ZUNGE_HIM = [
  ["Zungenspitze am Anus", "zunge_spitze",
   "only the very tip of her tongue touches {Z}, the tongue coming in one line out of her mouth, chin and lips still off his skin",
   "the tongue is fully visible and only the tip makes contact, straight out of her mouth",
   "no tongue pushed in, no open mouth, no tongue bent sideways"],
  ["Zunge flach darüber", "zunge_flach",
   "her tongue lies flat and wide across {Z}, coming in a straight line from her mouth, her lips resting on his skin",
   "flat tongue, whole surface visible, the tongue straight",
   "no pointed tongue, no tongue from the side"],
  ["Zunge leicht eingedrückt", "zunge_drueck",
   "her tongue presses a few millimetres into {Z}, straight from her mouth, the rim visibly dented around it",
   "the sphincter slightly stretched by the tongue, still shallow",
   "no deep penetration, no gaping, no tongue at an angle"],
  ["Zunge tief", "zunge_tief",
   "her tongue pushes into {Z} up to the middle, straight from her mouth, the anus closes around it, her nose flat on his skin",
   "at most a third of her tongue length is inside, the rim wraps it",
   "no whole tongue disappearing, no tongue from the side"],
  ["Zunge und Finger", "zunge_finger",
   "her tongue on {Z} while one lubricated index finger works beside it, the tongue straight from her mouth, the finger straight from her wrist",
   "finger and tongue both visible at the rim, the opening filled by them",
   "no second finger, no fist, no strap"],
];

export const D_ZUNGE_HER = [
  ["Zungenspitze am Anus", "ihr_zunge_spitze",
   "only the very tip of his tongue touches {Z}, the tongue coming in one line out of his mouth, his lips and chin still off her skin",
   "the tongue fully visible, only the tip makes contact, straight out of his mouth",
   "no tongue pushed in, no tongue bent sideways"],
  ["Zunge flach darüber", "ihr_zunge_flach",
   "his tongue lies flat and wide across {Z}, coming in a straight line from his mouth, his lips resting on her skin",
   "flat tongue, whole surface visible, the tongue straight",
   "no pointed tongue, no tongue from the side"],
  ["Zunge leicht eingedrückt", "ihr_zunge_drueck",
   "his tongue presses a few millimetres into {Z}, straight from his mouth, the rim visibly dented around it",
   "the sphincter slightly stretched by the tongue, still shallow",
   "no deep penetration, no gaping, no tongue at an angle"],
  ["Zunge tief", "ihr_zunge_tief",
   "his tongue pushes into {Z} up to the middle, straight from his mouth, the anus closes around it, his nose flat on her skin",
   "at most a third of his tongue length is inside, the rim wraps it",
   "no whole tongue disappearing, no tongue from the side"],
];

// ---------- Achsensätze ----------
// Q0 = Selbstaufnahme, die übrigen = Drittperson und Ferne. Jeder Satz enthält
// nur Winkel, aus denen der Kontakt wirklich zu sehen ist.

const A_OBEN = ["pov_bauch", "pov_nah", "macro"];
const A_OBEN_W = ["pov_bauch", "pov_tief", "pov_nah", "macro"];
const A_HINTEN = ["pov_hinten", "pov_bauch", "pov_nah", "macro"];
const A_SEIT = ["pov_hinten", "pov_nah", "macro"];
const A_UNTEN = ["pov_tief", "pov_nah", "macro"];
const A_VORN = ["pov", "pov_bauch", "pov_nah", "macro"];
const A_ZURUECK = ["pov_zurueck", "pov_nah", "macro"];
const A_AUTO = ["pov_bauch", "pov_nah", "macro"];
const A_DRITT = ["cam_third", "cam_third_tief", "cam_third_hoch", "cam_rueck", "fern", "fern_seitlich", "macro"];
const A_DRITT_NAH = ["cam_third", "cam_third_tief", "cam_rueck", "fern", "fern_seitlich", "macro"];
const A_AUTO_DRITT = ["cam_third", "cam_third_tief", "cam_third_hoch", "cam_rueck", "macro"];

export const ART = {
  vag: {
    label: "Normal, Missionar",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no anal", "no dry", "no shaft outside her"],
    stellungen: [
      { id: "vag_missionar", label: "Sie liegt auf dem Rücken, du über ihr", orte: LIEG, text: "she lies on her back, both knees up and open, he kneels over her and lowers his pelvis onto hers, his weight on his forearms beside her", haende: 1, axes: [...A_OBEN_W, ...A_DRITT], depthDefault: 2, neg: ["no legs lying flat", "no gap between bodies"] },
      { id: "vag_loeffel", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, she in front with the upper knee pulled forward, he behind with his pelvis against her, one arm under her head", haende: 0, axes: [...A_SEIT, ...A_DRITT], depthDefault: 2, neg: ["no lying on the back"] },
      { id: "vag_bauch", label: "Sie auf dem Bauch, du liegst auf ihr", orte: LIEG, text: "she lies on her stomach, hips slightly lifted, he lies over her back with his chest on her shoulders, his pelvis pressed down on her, his hands beside her head", haende: 0, axes: [...A_HINTEN, ...A_DRITT], depthDefault: 2, neg: ["no gap between bodies"] },
      { id: "vag_kante", label: "Sie liegt mit dem Becken über die Kante, du stehst davor", orte: KANTE, text: "she lies on her back with her pelvis at the edge and her legs open, he stands in front of the edge and pushes down into her from above, his hands on her thighs", haende: 0, axes: [...A_OBEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no flat legs"] },
      { id: "vag_sessel", label: "Sie sitzt auf der Lehne, du stehst davor", orte: [...STUHL, "Couch", "Tisch"], text: "she sits on the armrest leaning back with her hands behind her, legs open, he stands in front of her between her knees, his pelvis against hers", haende: 0, axes: [...A_UNTEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no sitting straight up"] },
      { id: "vag_treppe", label: "Sie liegt auf der Treppe, du über ihr", orte: ["Treppe"], text: "she lies on her back across the steps, hips at the edge of one step, both knees up, he kneels two steps lower and leans over her, his pelvis against hers", haende: 1, axes: [...A_OBEN_W, ...A_DRITT], depthDefault: 2, neg: ["no flat legs"] },
      { id: "vag_wasch", label: "Sie sitzt auf der Waschmaschine, du stehst davor", orte: ["Waschmaschine", "Arbeitsplatte"], text: "she sits on the edge of the machine leaning back on her hands, legs open around him, he stands between her knees, his pelvis against hers", haende: 0, axes: [...A_UNTEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no straight legs of hers"] },
      { id: "vag_rueckbank", label: "Sie liegt auf der Rückbank, du über ihr", orte: ["Rückbank", "Kofferraum"], text: "she lies on her back on the seat with one knee against the backrest, he kneels over her in the narrow space, his pelvis against hers", haende: 1, axes: [...A_AUTO, ...A_AUTO_DRITT], depthDefault: 2, neg: ["no room around them"] },
      { id: "vag_macro", label: "Makro, Vereinigung", orte: LIEG, text: "tight close-up where he enters her, her hips and his pelvis in frame, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  reiten: {
    label: "Reiten",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no shaft lying on his belly", "no hovering above him", "no air gap between her pelvis and his", "no floating knees"],
    stellungen: [
      { id: "rei_liegend_vorn", label: "Du liegst, sie reitet auf dir, Gesicht zu dir", orte: LIEG, text: "he lies on his back, she sits on him with her knees wide beside his hips, leaning forward with her hands on his chest, her face over his, her pelvis down on his", haende: 0, gesicht: true, axes: [...A_OBEN_W, ...A_DRITT], depthDefault: 2, neg: ["no upright sitting", "no back to him"] },
      { id: "rei_liegend_hinten", label: "Du liegst, sie reitet auf dir, Rücken zu dir", orte: LIEG, text: "he lies on his back, she sits on him with her back to him, her knees beside his hips, hands on his knees, her spine arched towards the lens, her pelvis down on his", haende: 0, axes: [...A_OBEN, ...A_DRITT], depthDefault: 2, neg: ["no facing him"] },
      { id: "rei_sitzend_vorn", label: "Du sitzt, sie reitet auf dir, Gesicht zu dir", orte: [...SITZ, ...SITZ_AUTO], text: "he sits leaning back, she sits on him facing him with her knees beside his hips, her arms on his shoulders, her face over his, her pelvis down on his", haende: 0, gesicht: true, axes: [...A_OBEN_W, ...A_DRITT_NAH], depthDefault: 2, neg: ["no lying down", "no back to him"] },
      { id: "rei_sitzend_hinten", label: "Du sitzt, sie reitet auf dir, Rücken zu dir", orte: [...SITZ, ...SITZ_AUTO], text: "he sits leaning back, she sits on him with her back to him, her feet beside his hips, her hands on his knees, her pelvis down on his", haende: 0, axes: [...A_OBEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no lying down", "no facing him"] },
      { id: "rei_kante_vorn", label: "Du sitzt auf der Kante, sie steht und senkt sich auf dich, Gesicht zu dir", orte: KANTE, text: "he sits on the edge, she stands in front of him with her back to the room and lowers her pelvis down onto him, her hands on his shoulders, her face over his", haende: 0, gesicht: true, axes: [...A_UNTEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no lying down"] },
      { id: "rei_macro", label: "Makro, Vereinigung", orte: LIEG, text: "tight close-up where he enters her, her hips sitting on him, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  doggy: {
    label: "Doggy",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    werkzeuge: ["vaginal", "anal"],
    depthDefault: 2,
    neg: ["no shaft outside her", "no gap between bodies"],

    vaginal: {
      label: "vaginal",
      braucht: ["sie", "er"],
      ziel: "her opening",
      depthDefault: 2,
      tiefe: D_PENIS,
      neg: ["no anal", "no dry"],
      stellungen: [
        { id: "dg_kniend", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, back arched, he kneels behind her with his pelvis against her cheeks, both hands on her hips", haende: 1, axes: [...A_HINTEN, ...A_DRITT], depthDefault: 2, neg: ["no straight arms"] },
        { id: "dg_stehen", label: "Sie steht vorgebeugt, du stehst hinter ihr", orte: [...KANTE, ...WAND], text: "she stands bent forward with her forearms on the surface, legs apart, he stands behind her with his pelvis against her, one hand on her hip", haende: 1, axes: [...A_HINTEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no straight legs"] },
        { id: "dg_bauch", label: "Sie liegt flach auf dem Bauch, du kniest hinter ihr", orte: LIEG, text: "she lies flat on her stomach, hips slightly lifted, cheek on the surface, he kneels behind her thighs with his pelvis against her", haende: 1, axes: [...A_HINTEN, ...A_DRITT], depthDefault: 2, neg: ["no raised chest"] },
        { id: "dg_kante", label: "Sie liegt mit dem Becken über die Kante, du stehst dahinter", orte: KANTE, text: "she lies on her stomach with her pelvis over the edge, legs apart, he stands behind the edge with his pelvis against her", haende: 1, axes: [...A_HINTEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no legs closed"] },
        { id: "dg_macro", label: "Makro, von hinten", orte: LIEG, text: "tight close-up where he enters her from behind, her cheeks and his base in frame, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
      ],
    },

    anal: {
      label: "anal",
      braucht: ["sie", "er"],
      ziel: "her anus",
      depthDefault: 1,
      tiefe: D_PENIS,
      neg: ["no second opening used", "no dry rim"],
      stellungen: [
        { id: "dga_kniend", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, back arched, he kneels behind her with his pelvis against her cheeks, one hand spreading her", haende: 1, axes: [...A_HINTEN, ...A_DRITT], depthDefault: 1, neg: ["no straight arms"] },
        { id: "dga_stehen", label: "Sie steht vorgebeugt, du stehst hinter ihr", orte: [...KANTE, ...WAND], text: "she stands bent forward with her forearms on the surface, legs apart, he stands behind her with his pelvis against her, one hand on her hip", haende: 1, axes: [...A_HINTEN, ...A_DRITT_NAH], depthDefault: 1, neg: ["no straight legs"] },
        { id: "dga_bauch", label: "Sie liegt flach auf dem Bauch, du kniest hinter ihr", orte: LIEG, text: "she lies flat on her stomach, hips slightly lifted, cheek on the surface, he kneels behind her thighs with his pelvis against her", haende: 1, axes: [...A_HINTEN, ...A_DRITT], depthDefault: 1, neg: ["no raised chest"] },
        { id: "dga_macro", label: "Makro, Penis am Anus", orte: LIEG, text: "tight close-up on her anus and his glans, lubricant at the rim", haende: 0, axes: ["macro"], depthDefault: 0, neg: ["no full body"] },
      ],
    },
  },

  anal: {
    label: "Anal bei ihr",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "her anus",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_PENIS,
    neg: ["no second opening used", "no dry rim", "no upright shaft outside her"],
    stellungen: [
      { id: "an_ruecken", label: "Sie auf dem Rücken, Beine hoch, du über ihr", orte: LIEG, text: "she lies on her back, both knees pulled up to her chest, he kneels over her and lowers his pelvis onto hers", haende: 1, axes: [...A_OBEN_W, ...A_DRITT], depthDefault: 1, neg: ["no legs lying flat"] },
      { id: "an_bauch", label: "Sie auf dem Bauch, du liegst auf ihr", orte: LIEG, text: "she lies on her stomach, hips slightly lifted, he lies over her back, chest on her shoulders, his pelvis pressed down on her", haende: 0, axes: [...A_HINTEN, ...A_DRITT], depthDefault: 1, neg: ["no gap between bodies"] },
      { id: "an_loeffel", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, she in front with the upper knee pulled forward, he behind with his pelvis against her", haende: 0, axes: [...A_SEIT, ...A_DRITT], depthDefault: 1, neg: ["no lying on the back"] },
      { id: "an_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, back arched, he kneels behind her with his pelvis against her cheeks, one hand spreading her", haende: 1, axes: [...A_HINTEN, ...A_DRITT], depthDefault: 1, neg: ["no straight arms"] },
      { id: "an_kante", label: "Sie liegt mit dem Becken über die Kante, du stehst dahinter", orte: KANTE, text: "she lies on her stomach with her pelvis over the edge, legs apart, he stands behind the edge with his pelvis against her", haende: 1, axes: [...A_HINTEN, ...A_DRITT_NAH], depthDefault: 1, neg: ["no legs closed"] },
      { id: "an_macro", label: "Makro, Penis am Anus", orte: LIEG, text: "tight close-up on her anus and his glans, lubricant at the rim", haende: 0, axes: ["macro"], depthDefault: 0, neg: ["no full body"] },
    ],
  },

  solo: {
    label: "Selbstbefriedigung",
    personen: [0],
    braucht: ["sie"],
    werkzeuge: ["finger", "toy"],
    depthDefault: 2,

    finger: {
      label: "Finger",
      braucht: ["sie"],
      ziel: "her opening",
      depthDefault: 2,
      tiefe: D_FINGER,
      neg: ["no second person", "no toy"],
      stellungen: [
        { id: "so_f_sitz", label: "Sie sitzt, lehnt zurück, Beine gespreizt", orte: [...SITZ, ...BEIFAHRER], text: "she sits leaning back on one arm, legs spread wide, two fingers working between her lips, the other hand on her thigh", haende: 0, axes: [...A_UNTEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no closed legs"] },
        { id: "so_f_liegen", label: "Sie liegt auf dem Rücken, ein Knie angehoben", orte: LIEG, text: "she lies on her back, one knee pulled up and out, the hand working between her legs, head turned away", haende: 0, axes: [...A_OBEN_W, ...A_DRITT], depthDefault: 2, neg: ["no flat legs"] },
        { id: "so_f_wand", label: "Sie steht an der Wand, ein Bein angehoben", orte: WAND, text: "she stands with her back to the wall, one foot lifted onto something, the hand between her legs, head tipped back", haende: 0, axes: [...A_UNTEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no straight legs"] },
        { id: "so_f_macro", label: "Makro, Finger an der Vulva", orte: LIEG, text: "tight close-up on her vulva and two fingers, the other hand pulling a lip open, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body", "no face"] },
      ],
    },

    toy: {
      label: "Toy",
      braucht: ["sie"],
      ziel: "her opening",
      depthDefault: 2,
      tiefe: D_DILDO,
      neg: ["no second person", "dildo inserted base first", "no suction cup inside her"],
      stellungen: [
        { id: "so_t_liegen", label: "Sie liegt, führt selbst ein", orte: LIEG, text: "she lies on her back, legs open, guiding the dildo herself with the rounded tip towards her, base in her own fist", haende: 0, axes: [...A_OBEN_W, ...A_DRITT], depthDefault: 2, neg: ["no second pair of hands"] },
        { id: "so_t_sitz", label: "Sie sitzt, Beine gespreizt", orte: SITZ, text: "she sits leaning back on one arm, legs open, the dildo in her other hand with the rounded tip towards her", haende: 0, axes: [...A_UNTEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no closed legs"] },
        { id: "so_t_macro", label: "Makro, Toy an ihr", orte: LIEG, text: "tight close-up on her opening around the dildo shaft, her fingers at the base, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
      ],
    },
  },

  hand: {
    label: "Handjob",
    personen: [0, 1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_HAND,
    neg: [
      "no second hand on the shaft",
      "no oil bottle in frame",
      "no glans bent sideways",
      "no shaft swelling below the fist",
      "no missing thumb",
      "no second corona",
    ],
    stellungen: [
      { id: "hand_du_stehst", label: "Du stehst, sie kniet vor dir", orte: STEHT, text: "he stands, she kneels in front of him with her fist closed at mid-shaft, thumb on the upper side, the glans clear above her hand, his base below it", haende: 0, axes: [...A_OBEN_W, ...A_DRITT_NAH], depthDefault: 1, neg: ["no mouth on him"] },
      { id: "hand_du_liegst", label: "Du liegst, sie sitzt neben deiner Hüfte", orte: LIEG, text: "he lies on his back, she sits beside his hip turned towards him, one fist at mid-shaft, thumb on the upper side, the glans clear above her hand, watching it", haende: 0, axes: [...A_OBEN_W, ...A_DRITT_NAH], depthDefault: 1, neg: ["no kneeling"] },
      { id: "hand_beide", label: "Ihr steht, sie greift von hinten um dich", orte: STEHT, text: "he stands, she stands behind him and reaches around with one fist at mid-shaft, thumb on the upper side, the glans clear above her hand, her chest at his back", haende: 0, axes: [...A_ZURUECK, ...A_DRITT], depthDefault: 1, neg: ["no kneeling"] },
      { id: "hand_auto_fahrer", label: "Du am Steuer, sie beugt sich herüber", orte: FAHRER, text: "he sits in the driver's seat, she leans over from the passenger seat and closes one fist at mid-shaft, thumb on the upper side, the glans clear above her hand, her head beside his shoulder", haende: 0, axes: [...A_AUTO, ...A_AUTO_DRITT], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "hand_auto_beifahrer", label: "Du auf dem Beifahrersitz, sie kniet im Fußraum", orte: BEIFAHRER, text: "he sits on the passenger seat with the backrest tilted, she kneels in the footwell in front of him with one fist at mid-shaft, thumb on the upper side, the glans clear above her hand", haende: 0, axes: [...A_AUTO, ...A_AUTO_DRITT], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "hand_macro", label: "Makro, Faust am Schaft", orte: [...STEHT, ...LIEG], text: "tight close-up on her fist around the shaft, the glans above it, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 1, neg: ["no full body"] },
    ],
  },

  oral: {
    label: "Blasen",
    personen: [0, 1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "her lips",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_ORAL,
    neg: ["no teeth visible", "no hand covering the glans"],
    stellungen: [
      { id: "oral_knien", label: "Sie kniet vor dir, du stehst", orte: STEHT, text: "he stands, she kneels in front of him, hands on his thighs, her lips on his shaft, her head tipped back, her eyes up into the lens", haende: 0, axes: [...A_OBEN_W, ...A_VORN, ...A_DRITT_NAH], depthDefault: 1, neg: ["no straight back of hers", "no her head down"] },
      { id: "oral_du_liegst", label: "Du liegst, sie liegt seitlich neben dir", orte: LIEG, text: "he lies on his back, she lies beside him propped on one elbow, her head turned to his hip, her lips on his shaft", haende: 0, axes: [...A_OBEN, ...A_DRITT_NAH], depthDefault: 1, neg: ["no kneeling"] },
      { id: "oral_du_liegst_vorn", label: "Du liegst, sie kniet zwischen deinen Beinen", orte: LIEG, text: "he lies on his back, she kneels between his legs bent over him, her hair falling on his thigh, her lips on his shaft", haende: 0, axes: [...A_OBEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no sitting up"] },
      { id: "oral_sie_liegt", label: "Sie liegt mit dem Kopf über die Kante, du stehst davor", orte: KANTE, text: "she lies on her back with her head over the edge, he stands in front of the edge and pushes down into her mouth from above", haende: 0, axes: [...A_OBEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no head resting flat"] },
      { id: "oral_auto_fahrer", label: "Du am Steuer, sie beugt sich herüber", orte: FAHRER, text: "he sits in the driver's seat, she leans over from the passenger seat with her upper body in his lap, her lips on his shaft, one hand on his thigh", haende: 0, axes: [...A_AUTO, ...A_AUTO_DRITT], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "oral_macro", label: "Makro, Mund am Schaft", orte: [...LIEG, ...STEHT], text: "tight close-up on her lips around the shaft, her fingers at the base, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 1, neg: ["no full body", "no eyes"] },
    ],
  },

  lecken: {
    label: "Lecken",
    personen: [0, 1, 3, 4],
    braucht: ["sie"],
    ziel: "her vulva",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_ZUNGE,
    neg: ["no nose in her", "no closed mouth", "no tongue in the air", "no his head out of frame"],
    stellungen: [
      { id: "leck_oben", label: "Sie liegt, Beine hoch, du über ihr von oben", orte: LIEG, text: "she lies on her back, both knees pulled up and wide apart, he kneels above her hips bent forward over her, his face down at her vulva, his tongue on her vulva, his own hand holding her labia apart, her face below the lens turned up towards it, her chin up, her eyes up into the lens", haende: 1, gesicht: true, axes: ["pov_bauch", "pov_nah", "macro", ...A_DRITT], depthDefault: 1, neg: ["no tongue in the air", "no tongue on her thigh", "no his head out of frame", "no her face turned away", "no closed legs"] },
      { id: "leck_liegen", label: "Sie liegt, du liegst zwischen ihren Beinen", orte: LIEG, text: "she lies on her back, both knees over his shoulders, he lies on his stomach between her legs, mouth on her vulva", haende: 0, axes: [...A_VORN, ...A_DRITT], depthDefault: 1, neg: ["no flat legs"] },
      { id: "leck_kante", label: "Sie sitzt auf der Kante, du kniest davor", orte: KANTE, text: "she sits on the edge leaning back on both hands, legs wide, he kneels in front of the edge, mouth on her", haende: 0, axes: [...A_VORN, ...A_DRITT_NAH], depthDefault: 1, neg: ["no straight back"] },
      { id: "leck_stehen", label: "Sie steht an der Wand, ein Bein auf deiner Schulter", orte: WAND, text: "she stands with one foot on his shoulder, back against the wall, he kneels in front of her, mouth on her", haende: 1, axes: [...A_VORN, ...A_DRITT_NAH], depthDefault: 1, neg: ["no both feet on the floor"] },
      { id: "leck_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, he kneels behind her, both hands on her cheeks, mouth from behind", haende: 1, axes: [...A_OBEN, ...A_DRITT], depthDefault: 1, neg: ["no straight arms"] },
      { id: "leck_macro", label: "Makro, Zunge an ihr", orte: LIEG, text: "tight close-up on her vulva and his tongue, lips and chin in frame, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 1, neg: ["no full body", "no eyes"] },
    ],
  },

  fingern: {
    label: "Fingern",
    personen: [0, 1, 3, 4],
    braucht: ["sie"],
    ziel: "her opening",
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_FINGER,
    neg: ["no whole hand", "no thumb inside", "no dry fingers"],
    stellungen: [
      { id: "fin_oben", label: "Sie liegt, Beine hoch, du über ihr von oben", orte: LIEG, text: "she lies on her back, both knees pulled up and wide apart, he kneels above her hips bent forward over her, his hand working between her labia, his own other hand holding her open, her face below the lens turned up towards it, her eyes up into the lens", haende: 1, gesicht: true, axes: ["pov_bauch", "pov_nah", "macro", ...A_DRITT], depthDefault: 2, neg: ["no fingers hidden behind his head", "no her face turned away", "no closed legs"] },
      { id: "fin_liegen", label: "Sie liegt, du kniest zwischen ihren Beinen", orte: LIEG, text: "she lies on her back, both knees up and open, he kneels between her legs, two fingers working between her lips, thumb on her clit", haende: 1, axes: [...A_OBEN, ...A_DRITT], depthDefault: 2, neg: ["no closed knees"] },
      { id: "fin_hinter", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, he kneels behind her and reaches around between her legs with two fingers", haende: 1, axes: [...A_OBEN, ...A_DRITT], depthDefault: 2, neg: ["no straight arms"] },
      { id: "fin_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides facing the same way, he behind her, one arm under her head, two fingers between her legs", haende: 1, axes: [...A_SEIT, ...A_DRITT_NAH], depthDefault: 1, neg: ["no facing each other"] },
      { id: "fin_macro", label: "Makro, Finger an ihr", orte: LIEG, text: "tight close-up on her vulva and two fingers, her lips stretched around them, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body", "no face"] },
    ],
  },

  dildo: {
    label: "Toy bei ihr",
    personen: [0, 1, 3, 4],
    braucht: ["sie", "er"],
    werkzeuge: ["vaginal", "oral", "anal"],
    depthDefault: 2,

    vaginal: {
      label: "vaginal",
      braucht: ["sie", "er"],
      ziel: "her opening",
      depthDefault: 2,
      tiefe: D_DILDO,
      neg: ["dildo inserted base first", "no suction cup inside her"],
      stellungen: [
        { id: "dv_oben", label: "Sie liegt, Beine hoch, du führst von oben ein", orte: LIEG, text: "she lies on her back, both knees pulled up and wide apart, he kneels above her hips bent forward over her, the rounded tip of the toy at her, base in his fist, his own other hand holding her labia apart, her face below the lens turned up towards it, her eyes up into the lens", haende: 1, gesicht: true, axes: ["pov_bauch", "pov_nah", "macro", ...A_DRITT], depthDefault: 2, neg: ["no toy out of frame", "no her face turned away", "no closed legs"] },
        { id: "dv_liegen", label: "Sie liegt, du führst von vorn ein", orte: LIEG, text: "she lies on her back, legs open, he holds the dildo with the rounded tip towards her, base and hand outside", haende: 1, axes: [...A_OBEN, ...A_DRITT], depthDefault: 2, neg: ["no dildo turned around"] },
        { id: "dv_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, he kneels behind her with the rounded tip towards her, his other hand on her hip", haende: 1, axes: [...A_HINTEN, ...A_DRITT], depthDefault: 2, neg: ["no base hidden"] },
        { id: "dv_sie_selbst", label: "Sie führt selbst, du filmst", orte: [...LIEG, ...SITZ], text: "she lies or sits with her legs open and guides the dildo herself, base in her own fist", haende: 0, axes: [...A_UNTEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no second pair of hands"] },
        { id: "dv_macro", label: "Makro, Dildo an ihr", orte: LIEG, text: "tight close-up on her opening around the dildo shaft, his fingers at the base, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no base first", "no full body"] },
      ],
    },

    oral: {
      label: "oral",
      braucht: ["sie", "er"],
      ziel: "her lips",
      depthDefault: 2,
      tiefe: D_DILDO,
      neg: ["dildo inserted base first", "no suction cup in her mouth"],
      stellungen: [
        { id: "do_kniend", label: "Sie kniet vor dir, du hältst das Toy", orte: LIEG, text: "she kneels in front of him, head tipped back, he guides the rounded tip between her lips, base in his fist, his other hand in her hair", haende: 1, axes: [...A_OBEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no dildo turned around"] },
        { id: "do_liegend", label: "Sie liegt auf dem Rücken, Kopf zu dir, du hältst das Toy", orte: LIEG, text: "she lies on her back with her head tipped over the edge towards him, mouth open, he guides the rounded tip in from above, base in his fist", haende: 0, axes: [...A_OBEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no head resting flat"] },
        { id: "do_sie_selbst", label: "Sie führt es selbst in den Mund, du filmst", orte: [...LIEG, ...STEHT], text: "she holds the toy herself with the rounded tip at her lips, base in her own fist, eyes up", haende: 0, axes: [...A_VORN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no second pair of hands"] },
        { id: "do_macro", label: "Makro, Toy am Mund", orte: LIEG, text: "tight close-up on her lips around the rounded tip, his fingers at the base, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
      ],
    },

    anal: {
      label: "anal",
      braucht: ["sie", "er"],
      ziel: "her anus",
      depthDefault: 1,
      tiefe: D_DILDO,
      neg: ["dildo inserted base first", "no suction cup inside her", "no dry rim"],
      stellungen: [
        { id: "da_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, he kneels behind her, one hand spreading her, the rounded tip at her anus, base in his fist", haende: 1, axes: [...A_HINTEN, ...A_DRITT], depthDefault: 1, neg: ["no straight arms"] },
        { id: "da_ruecken", label: "Sie auf dem Rücken, Beine hoch, du kniest davor", orte: LIEG, text: "she lies on her back, both knees up and open, he kneels between her legs with the rounded tip towards her, base in his fist, her vulva free below", haende: 0, axes: [...A_OBEN, ...A_DRITT], depthDefault: 1, neg: ["no legs lying flat"] },
        { id: "da_sie_selbst", label: "Sie führt selbst ein, du filmst", orte: LIEG, text: "she lies on her side with the upper knee pulled up and guides the toy herself, base in her own fist, eyes down on it", haende: 0, axes: [...A_UNTEN, ...A_DRITT_NAH], depthDefault: 1, neg: ["no second pair of hands"] },
        { id: "da_macro", label: "Makro, Toy am Anus", orte: LIEG, text: "tight close-up on her anus and the rounded tip, lubricant at the rim, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 1, neg: ["no full body", "no dry rim"] },
      ],
    },
  },

  brueste: {
    label: "Tittenfick",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_BRUST,
    neg: ["no shaft fully hidden", "no oil bottle"],
    stellungen: [
      { id: "br_du_liegst", label: "Du liegst, sie kniet über deiner Hüfte", orte: LIEG, text: "he lies on his back, she kneels over his hips and presses her breasts together around his shaft, the glans at her chin", haende: 0, axes: [...A_OBEN, ...A_DRITT], depthDefault: 1, neg: ["no sitting beside"] },
      { id: "br_du_sitzt", label: "Du sitzt, sie kniet zwischen deinen Knien", orte: SITZ, text: "he sits leaning back, she kneels between his knees and takes his shaft between her breasts", haende: 0, axes: [...A_OBEN, ...A_DRITT_NAH], depthDefault: 1, neg: ["no lying down"] },
      { id: "br_macro", label: "Makro, Schaft zwischen den Brüsten", orte: LIEG, text: "tight close-up on his shaft between her pressed breasts, the glans just visible, nothing else", haende: 0, axes: ["macro"], depthDefault: 1, neg: ["no face above the chin"] },
    ],
  },

  schenkel: {
    label: "Schenkelverkehr",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_SCHENKEL,
    neg: ["no penetration", "no wet look"],
    stellungen: [
      { id: "sc_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, he behind her, his shaft between her closed thighs, the glans in front of her", haende: 0, axes: [...A_SEIT, ...A_DRITT_NAH], depthDefault: 1, neg: ["no open legs"] },
      { id: "sc_du_liegst", label: "Du liegst, sie sitzt auf deinen Schenkeln", orte: LIEG, text: "he lies on his back, she sits astride his thighs with her legs closed, his shaft between them", haende: 0, axes: [...A_OBEN, ...A_DRITT_NAH], depthDefault: 1, neg: ["no penetration"] },
      { id: "sc_macro", label: "Makro, Schaft zwischen den Schenkeln", orte: LIEG, text: "tight close-up on the glans pushing out between her closed thighs, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  stehen_bett: {
    label: "Sie steht vorn übergebeugt",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no bent back of hers", "no floating feet", "no shaft lying outside her"],
    stellungen: [
      { id: "st_vorgebeugt", label: "Sie steht vorgebeugt an der Kante, du stehst hinter ihr", orte: KANTE, text: "she stands bent forward with her forearms on the edge, legs apart, he stands behind her with his pelvis against her", haende: 1, axes: [...A_HINTEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no straight legs"] },
      { id: "st_ein_bein", label: "Sie steht seitlich, ein Bein auf der Kante", orte: KANTE, text: "she stands sideways with one knee on the edge, he stands behind her with his pelvis against her", haende: 1, axes: [...A_HINTEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no both feet down"] },
      { id: "st_du_sitzt", label: "Du sitzt auf der Kante, sie steht mit dem Rücken zu dir", orte: KANTE, text: "he sits on the edge, she stands with her back to him and lowers her pelvis down onto him, hands on his knees", haende: 0, axes: [...A_OBEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no lying down"] },
      { id: "st_macro", label: "Makro, an der Kante", orte: KANTE, text: "tight close-up where he enters her from behind, her thighs and his hands in frame, nothing else visible", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  zwei_maenner: {
    label: "Zwei Männer",
    personen: [2],
    braucht: ["sie", "er", "dritter"],
    ziel: "her opening",
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no third arm per man", "no identical men", "no shaft lying outside her"],
    stellungen: [
      { id: "zm_doppelt", label: "Sie liegt auf der Seite zwischen zwei Männern", orte: LIEG, text: "she lies on her side between them, one man pressed against her front, the other against her back, all three bodies touching", haende: 0, axes: [...A_HINTEN, ...A_DRITT], depthDefault: 2, neg: ["no gap between bodies"] },
      { id: "zm_beide_blasen", label: "Sie kniet zwischen zwei stehenden Männern", orte: STEHT, text: "she kneels between two standing men, one shaft in her mouth, the other in her fist", haende: 0, tiefe: D_ORAL, ziel: "her lips", axes: [...A_OBEN, ...A_DRITT_NAH], depthDefault: 1, neg: ["no kneeling on both knees apart"] },
      { id: "zm_einer_blaest", label: "Einer liegt, sie bläst, der andere kniet hinter ihr", orte: LIEG, text: "one man lies on his back with his shaft at her lips, the other kneels behind her with his pelvis against her", haende: 0, axes: [...A_HINTEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no empty hands"] },
      { id: "zm_macro", label: "Makro, zwei Männer", orte: LIEG, text: "tight close-up on her stretched around one man while the second waits at her mouth, both glans in frame", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full bodies"] },
    ],
  },

  anal_ihm: {
    label: "Anal bei ihm",
    personen: [1, 3],
    braucht: ["er", "sie"],
    ziel: "his anus",
    werkzeuge: ["zunge", "finger", "toy", "strap"],

    zunge: {
      label: "Zunge",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 2,
      tiefe: D_ZUNGE_HIM,
      neg: ["no licking the scrotum instead of the anus", "no tongue sticking far out like a spoon", "no gaping anus, no penetration beyond the tongue"],
      stellungen: [
        { id: "rim_vier", label: "Er auf allen vieren, sie kniet seitlich neben ihm", orte: LIEG, text: "he is on all fours, hips high, she kneels beside him at his hip, turned in towards him, one hand lifting his near cheek, her face low at his anus, her tongue on his anus, his scrotum hanging clear in front, her eyes up towards the lens", haende: 1, gesicht: true, axes: [...A_DRITT], depthDefault: 1, neg: ["no her kneeling behind him", "no her lying underneath him", "no scrotum between her mouth and his anus"] },
        { id: "rim_seitlich", label: "Er auf allen vieren, sie liegt seitlich neben ihm", orte: LIEG, text: "he is on all fours, hips high, she lies on her side beside him with her head at his hip, her upper body propped on one elbow, her free hand lifting his near cheek, her face turned into him, her tongue on his anus, his scrotum hanging clear in front, her eyes up towards the lens", haende: 1, gesicht: true, axes: [...A_DRITT], depthDefault: 1, neg: ["no her lying underneath him", "no scrotum between her mouth and his anus", "no licking the scrotum instead"] },
        { id: "rim_stuhl", label: "Er sitzt auf einem Stuhl, sie kniet unter ihm", orte: STUHL, text: "he sits on the chair at the seat edge with his thighs wide apart, she kneels on the floor under him, her upper body between his thighs, her head tipped back, her tongue on his anus, his shaft and scrotum hanging forward above her face, his pelvis, his shaft, his scrotum and her face all clearly in frame, her eyes up towards the lens", haende: 1, gesicht: true, axes: [...A_DRITT], depthDefault: 1, neg: ["no her kneeling in front instead of under", "no her head covering the scrotum", "no shaft out of frame", "no thigh between lens and contact"] },
        { id: "rim_kante", label: "Er sitzt auf der Kante, sie kniet auf dem Boden", orte: KANTE, text: "he sits on the edge leaning back on one straight arm, legs spread wide, she kneels on the floor between his knees, head low, one hand on his thigh, her face turned up towards the lens", haende: 1, gesicht: true, axes: [...A_UNTEN, ...A_DRITT_NAH], depthDefault: 1, neg: ["no straight back"] },
        { id: "rim_bauch", label: "Er auf dem Bauch, sie liegt seitlich über ihm", orte: LIEG, text: "he lies flat on his stomach, face turned to the side, she lies half over him from the side, elbow propped, one hand lifting his cheek, her face turned into him, her tongue on his anus, his scrotum hanging clear in front, only her eyes towards the lens", haende: 0, gesicht: true, axes: [...A_UNTEN, ...A_DRITT], depthDefault: 1, neg: ["no lifting the whole hip"] },
        { id: "rim_macro", label: "Makro, Zunge am Anus", orte: LIEG, text: "tight close-up on his anus and her tongue, cheeks held apart by her fingers, her chin just above the frame edge", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no full bodies", "no blur"] },
      ],
    },

    finger: {
      label: "Finger",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 1,
      tiefe: D_FINGER_HIM,
      neg: ["no whole hand, no fist", "no finger in the wrong opening", "no dry finger"],
      stellungen: [
        { id: "af_vier", label: "Er auf allen vieren, sie kniet hinter ihm", orte: LIEG, text: "he on all fours, chest low, back arched, she kneels behind him, one hand on his hip, the other with the lubricated index finger at his anus, her face beside his hip", haende: 2, gesicht: true, axes: [...A_DRITT], depthDefault: 1, neg: ["no thumb"] },
        { id: "af_ruecken", label: "Er auf dem Rücken, Bein angehoben, sie kniet neben ihm", orte: LIEG, text: "he lies on his back, one knee pulled up and held open by her, she kneels beside his hip turned towards him, one finger working him, her face over her hand", haende: 0, gesicht: true, axes: [...A_UNTEN, ...A_DRITT], depthDefault: 1, neg: ["no flat hips"] },
        { id: "af_kante", label: "Er sitzt auf der Kante, sie kniet davor", orte: KANTE, text: "he sits on the edge leaning back on one arm, legs spread, she kneels on the floor between his knees and reaches under him with one finger, her face turned up", haende: 1, gesicht: true, axes: [...A_UNTEN, ...A_DRITT_NAH], depthDefault: 1, neg: ["no straight back"] },
        { id: "af_macro", label: "Makro, Finger am Anus", orte: LIEG, text: "tight close-up on his anus and her lubricated index finger, his scrotum below in frame", haende: 0, axes: ["macro"], depthDefault: 1, neg: ["no full body", "no blur"] },
      ],
    },

    toy: {
      label: "Toy",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 2,
      tiefe: D_DILDO_HIM,
      neg: ["dildo inserted base first", "no suction cup inside him", "no second toy"],
      stellungen: [
        { id: "ad_vier", label: "Er auf allen vieren, sie führt von hinten ein", orte: LIEG, text: "he on all fours, back arched, she kneels behind him holding the dildo by the base, the rounded tip towards him, one hand on his hip, her face beside his hip", haende: 2, gesicht: true, axes: [...A_DRITT], depthDefault: 2, neg: ["no dildo turned around"] },
        { id: "ad_ruecken", label: "Er auf dem Rücken, Beine hoch, sie kniet zwischen seinen Beinen", orte: LIEG, text: "he lies on his back, both knees pulled up and open, she kneels between his legs with the dildo tip towards him, base in her fist, her face above her hand", haende: 0, gesicht: true, axes: [...A_UNTEN, ...A_DRITT], depthDefault: 2, neg: ["no dildo upside down"] },
        { id: "ad_kante", label: "Er sitzt auf der Kante, sie kniet davor", orte: KANTE, text: "he sits on the edge leaning back on both hands, legs wide, she kneels on the floor and holds the dildo tip towards him, base in her fist, her face turned up", haende: 2, gesicht: true, axes: [...A_UNTEN, ...A_DRITT_NAH], depthDefault: 2, neg: ["no dildo above his cock"] },
        { id: "ad_macro", label: "Makro, Dildo am Anus", orte: LIEG, text: "tight close-up on his anus and the dildo shaft, her fingers on the base, lubricant at the rim", haende: 0, axes: ["macro"], depthDefault: 2, neg: ["no base first", "no dry rim"] },
      ],
    },

    strap: {
      label: "Umschnallgürtel",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 3,
      tiefe: D_STRAP,
      neg: ["no strap-on floating, harness must sit on her hips", "no second toy", "no rubber look on the harness"],
      stellungen: [
        { id: "as_vier", label: "Er auf allen vieren, sie steht hinter ihm", orte: LIEG, text: "he on all fours, chest low, she stands behind him with the harness on her hips, both hands on his hips, her pelvis against his, her face above his back", haende: 2, gesicht: true, axes: [...A_DRITT], depthDefault: 3, neg: ["no strap-on in front of the harness"] },
        { id: "as_ruecken", label: "Er auf dem Rücken, Beine über ihren Hüften", orte: LIEG, text: "he lies on his back, both legs up over her hips, she kneels between his thighs bent over him, harness straps visible on her hips, her face above him", haende: 0, gesicht: true, axes: [...A_UNTEN, ...A_DRITT], depthDefault: 3, neg: ["no legs lying flat"] },
        { id: "as_kante", label: "Er liegt mit dem Becken über die Kante, sie steht dahinter", orte: KANTE, text: "he lies on his stomach with his pelvis over the edge, she stands behind the edge with the harness on, one hand on his lower back, her face turned to the lens", haende: 1, gesicht: true, axes: [...A_SEIT, ...A_DRITT_NAH], depthDefault: 3, neg: ["no gap between hips"] },
        { id: "as_macro", label: "Makro, Übergang Gürtel und Körper", orte: LIEG, text: "tight close-up on the point where the strap-on enters his anus, the base against her pelvis, harness strap across her hip", haende: 0, axes: ["macro"], depthDefault: 3, neg: ["no full bodies", "no gap between base and pelvis"] },
      ],
    },
  },

  anal_ihr: {
    label: "Rimming an ihr",
    personen: [1, 3],
    braucht: ["er", "sie"],
    ziel: "her anus",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_ZUNGE_HER,
    neg: ["no his tongue at the vulva instead", "no tongue in the air", "no gap between his mouth and her anus"],
    stellungen: [
      { id: "rim_ihr", label: "Sie auf allen vieren, er kniet seitlich hinter ihr", orte: LIEG, text: "she is on all fours, hips high, back arched down, knees wide apart, he kneels beside her at her hip turned in towards her, both hands spreading her cheeks, his face between them, his tongue on her anus, her vulva visible below his mouth, her cheek turned towards the lens", haende: 1, gesicht: true, axes: [...A_DRITT], depthDefault: 1, neg: ["no his tongue at the vulva instead", "no tongue in the air", "no gap between his mouth and her anus", "no her lying on her stomach", "no his cock in frame"] },
      { id: "rim_ihr_seitlich", label: "Sie liegt auf der Seite, oberes Bein angezogen, er kniet hinter ihr", orte: LIEG, text: "she lies on her side, her top knee drawn up towards her chest, the lower leg straight, he kneels behind her at her hip, one hand lifting her top cheek, his face at her anus, his tongue on her anus, her vulva between her thighs below his mouth, her head turned back over her shoulder towards the lens", haende: 1, gesicht: true, axes: [...A_DRITT], depthDefault: 1, neg: ["no his tongue at the vulva instead", "no tongue in the air", "no gap between his mouth and her anus", "no her on her back", "no second person"] },
      { id: "rim_ihr_bauch", label: "Sie auf dem Bauch, Becken auf einem Kissen, er kniet dahinter", orte: LIEG, text: "she lies flat on her stomach, her hips raised on a pillow, her knees slightly apart, her cheek on the mattress turned towards the lens, he kneels behind her between her calves, both hands spreading her cheeks, his face between them, his tongue on her anus, her vulva visible below his mouth", haende: 1, gesicht: true, axes: [...A_DRITT], depthDefault: 1, neg: ["no his tongue at the vulva instead", "no tongue in the air", "no gap between his mouth and her anus", "no her hips flat on the mattress"] },
      { id: "rim_ihr_kante", label: "Sie liegt über der Bettkante, er kniet davor", orte: KANTE, text: "she lies face down over the edge of the bed, her hips at the edge, her legs hanging down outside, her arms folded in front, her cheek turned towards the lens, he kneels on the floor in front of the edge, both hands spreading her cheeks, his face between them, his tongue on her anus, her vulva visible below his mouth", haende: 1, gesicht: true, axes: [...A_DRITT], depthDefault: 1, neg: ["no his tongue at the vulva instead", "no tongue in the air", "no gap between his mouth and her anus", "no her lying fully on the mattress"] },
      { id: "rim_ihr_stuhl", label: "Sie sitzt vornüber auf dem Stuhl, er kniet dahinter", orte: STUHL, text: "she sits on the chair facing the backrest, chest and arms folded on the backrest, hips at the seat edge, knees apart, her cheek turned to the side towards the lens, he kneels on the floor behind the chair, both hands spreading her cheeks, his face between them, his tongue on her anus, her vulva visible below his mouth", haende: 1, gesicht: true, axes: [...A_DRITT], depthDefault: 1, neg: ["no his tongue at the vulva instead", "no tongue in the air", "no gap between his mouth and her anus", "no backrest between lens and contact"] },
      { id: "rim_ihr_macro", label: "Nahaufnahme: Zunge am After", orte: LIEG, text: "extreme close-up of her anus, her cheeks spread by his hands, his mouth right at her, his tongue flat on the anus, her vulva just below in frame, wet skin, her lower back in the upper third", haende: 1, gesicht: false, axes: ["macro"], depthDefault: 1, neg: ["no his tongue at the vulva instead", "no tongue in the air", "no gap between his mouth and her anus", "no faces"] },
    ],
  },
};