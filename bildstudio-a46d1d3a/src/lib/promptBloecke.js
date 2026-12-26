// promptBloecke.js

export const GRENZE = 1000;
export const NEG_MAX = 600;

export const ART_ORDER = [
  "solo", "fingern", "dildo", "lecken", "oral", "anal", "reiten",
  "stehen_bett", "hand", "brueste", "schenkel", "zwei_maenner", "anal_ihn",
];

export const BLOECKE = [
  { key: "art", nr: 1, label: "Was passiert", hilfe: "Die Spielart bestimmt Werkzeuge, Haltungen und Tiefen. Wechselst du sie, wird der Rest zurückgesetzt." },
  { key: "werkzeug", nr: 2, label: "Womit", hilfe: "Jedes Werkzeug hat eigene Anatomie, eigene Tiefen und ein eigenes Negativ." },
  { key: "ort", nr: 3, label: "Wo genau", hilfe: "Der Ort ist eine konkrete Position, kein Raum. Fahrersitz und Beifahrersitz sind getrennt, weil dort andere Lagen gehen." },
  { key: "stellung", nr: 4, label: "Haltung", hilfe: "Nur Lagen, in denen beide an dieser Position Platz haben. Die Haltung beschreibt die Lage, die Tiefe steht in Feld 5." },
  { key: "tiefe", nr: 5, label: "Wie tief", hilfe: "Steht als Geometrie vorne und am Ende noch einmal als harte Vorgabe. Keine Haltung behauptet selbst eine Tiefe." },
  { key: "kleidung", nr: 6, label: "Kleidung", hilfe: "Was sie noch anhat. „Slip beiseite“ braucht Hautkontakt, nicht bei Fesselungen am ganzen Körper." },
  { key: "fesseln", nr: 7, label: "Fesseln", hilfe: "Nur was der Ort hergibt. Ans Bett gebunden geht nicht im Aufzug, Hände auf dem Rücken überall." },
  { key: "fluessig", nr: 8, label: "Flüssigkeit", hilfe: "Squirt nur, wenn die Vulva im Bild ist. Sperma nur, wenn ein Penis im Spiel ist. Alles bleibt knapp." },
  { key: "menge", nr: 9, label: "Menge", hilfe: "Standard ist wenig. Nur bei Bedarf steigern." },
  { key: "quelle", nr: 10, label: "Wer hält das Handy", hilfe: "Ein Dritter kann jede Stellung. Sie nur von vorn oder nah. POV bleibt, solange eine Hand frei ist." },
  { key: "ausdruck", nr: 11, label: "Ausdruck", hilfe: "Nur bei erwischt. Überrascht, ertappt, lachend oder halb weggedreht." },
  { key: "kamera", nr: 12, label: "Kamerawinkel", hilfe: "Nur Winkel, die zur Haltung und zur Quelle passen. Der Blick über den Bauch geht nur, wenn sie jenseits deines Bauchs liegt." },
  { key: "aufnahme", nr: 13, label: "Aufnahme", hilfe: "Heimlich heißt: sie merkt nichts, schief, zu eng, Motiv am Rand, Rauschen. „Erwischt“ dreht es um." },
  { key: "position", nr: 14, label: "Deine Position", hilfe: "Nur bei eigener Hand: neben ihr, vor ihr, vor dem Bett oder hinter ihr." },
  { key: "neben", nr: 15, label: "Nebenhandlung", hilfe: "Was die freie Hand tut. Bei zwei belegten Händen bleibt keine." },
  { key: "refs", nr: 16, label: "Wer ist im Bild", hilfe: "Bestimmt, welche Handlungen überhaupt gehen. Ohne Mann fallen alle Handlungen weg, die seinen Penis brauchen." },
  { key: "look", nr: 17, label: "Licht", hilfe: "Handyoptik. Kein Studio, kein Blitzlicht-Set." },
  { key: "focus", nr: 18, label: "Schärfe", hilfe: "Worauf die Kamera scharf stellt. Alles andere wird weicher." },
  { key: "zusatz", nr: 19, label: "Zusatz", hilfe: "Freitext, wird wörtlich ans Ende gehängt." },
];

export const EN = {
  "Selbstbefriedigung": "she masturbates",
  "Fingern": "fingering",
  "Dildo": "dildo",
  "Lecken": "cunnilingus",
  "Blasen": "blowjob",
  "Anal bei ihr": "anal sex",
  "Reiten": "riding",
  "Sie steht an der Kante": "standing at the edge",
  "Handjob": "handjob",
  "Tittenfick": "titfuck",
  "Schenkelverkehr": "thighjob",
  "Zwei Männer": "two men",
  "Anal beim Mann": "anal on him",
  "Finger": "finger",
  "Umschnallgürtel": "strap-on",
  "Zunge (Rimjob)": "tongue, rimming",

  "Bett": "on the bed",
  "Couch": "on the couch",
  "Sessel": "in the armchair",
  "Küche": "in the kitchen",
  "Arbeitsplatte": "on the counter",
  "Treppe": "on the stairs",
  "Bad": "in the bathroom",
  "Dusche": "in the shower",
  "Waschmaschine": "on the washing machine",
  "Keller": "in the basement",
  "Balkon": "on the balcony",
  "Terrasse": "on the terrace",
  "Garten": "in the garden",
  "Fahrersitz": "on the driver's seat",
  "Beifahrersitz": "on the passenger seat",
  "Rückbank": "on the back seat",
  "Kofferraum": "in the open trunk",
  "Hotelzimmer": "in a hotel room",
  "Pornokino": "in a porn cinema",
  "Swingerclub": "in a swingers club",
  "Sauna": "in the sauna",
  "Umkleide": "in a changing room",
  "Aufzug": "in an elevator",

  "nackt": "nude",
  "BH": "wearing only a bra",
  "Dessous": "wearing lingerie",
  "Slip beiseite": "panties pulled to the side",
  "halb bekleidet": "partly dressed",
  "T-Shirt hochgeschoben": "t-shirt pulled up",
  "Kleid hochgeschoben": "dress pulled up",
  "Strümpfe": "wearing stockings",
  "Strapse": "wearing a garter belt",
  "Bademantel offen": "open bathrobe",

  "keine": "none",
  "Hände über dem Kopf": "hands tied above the head",
  "Hände festgebunden": "hands tied down",
  "Hände auf dem Rücken": "hands tied behind the back",
  "Fußfesseln": "ankles tied together",
  "Halsband": "wearing a collar",
  "Augen verbunden": "blindfolded",
  "an den Stuhl": "tied to a chair",
  "gespreizt": "legs spread and tied",

  "kein": "none",
  "Squirt": "squirt",
  "Sperma": "cum",
  "beides": "squirt and cum",
  "wenig": "a little",
  "mittel": "a moderate amount",
  "viel": "a lot",

  "er filmt": "him",
  "sie filmt": "her",
  "Dritter filmt": "a third person",

  "überrascht": "surprised",
  "ertappt": "caught",
  "lachend": "laughing",
  "halb weggedreht": "half turned away",

  "neben ihr": "beside her",
  "vor ihr": "in front of her",
  "vor dem Bett": "in front of the bed",
  "hinter ihr": "behind her",

  "Hand frei": "free, resting",
  "Hand an ihrer Hüfte": "on her hip",
  "Hand an ihrem Kopf": "on her head",
  "Hand an ihrer Brust": "on her breast",
  "Hand an ihrem Hals": "on her neck",
  "Hand stützt ab": "bracing",
  "Hand am eigenen Körper": "on his own body",

  "Kontakt und Gesicht": "the contact point and the face",
  "Kontakt": "the contact point",
  "Gesicht": "the face",
  "Körper": "the body",
  "alles": "the whole scene",

  "Tageslicht": "daylight",
  "Abendlicht": "evening light",
  "Kunstlicht": "indoor lamp light",
  "Kerze": "candlelight",
  "Dämmerung": "dusk",
  "Blitz": "phone flash",
};

export const ORTE = [
  "Bett", "Couch", "Sessel", "Küche", "Arbeitsplatte", "Treppe", "Bad",
  "Dusche", "Waschmaschine", "Keller", "Balkon", "Terrasse", "Garten",
  "Fahrersitz", "Beifahrersitz", "Rückbank", "Kofferraum", "Hotelzimmer",
  "Pornokino", "Swingerclub", "Sauna", "Umkleide", "Aufzug",
];

const LIEG = [
  "Bett", "Couch", "Sessel", "Bad", "Arbeitsplatte", "Waschmaschine",
  "Treppe", "Keller", "Balkon", "Terrasse", "Garten", "Rückbank",
  "Kofferraum", "Hotelzimmer", "Pornokino", "Swingerclub", "Sauna", "Umkleide",
];
const WAND = [
  "Küche", "Bad", "Dusche", "Keller", "Balkon", "Terrasse", "Garten",
  "Aufzug", "Umkleide", "Hotelzimmer", "Pornokino", "Swingerclub",
];
const KANTE = [
  "Bett", "Couch", "Sessel", "Arbeitsplatte", "Waschmaschine", "Treppe",
  "Kofferraum", "Sauna", "Umkleide", "Hotelzimmer", "Swingerclub",
];
const SITZ = [
  "Bett", "Couch", "Sessel", "Arbeitsplatte", "Waschmaschine", "Rückbank",
  "Kofferraum", "Sauna", "Umkleide", "Hotelzimmer", "Pornokino", "Swingerclub",
];
const STEHT = [
  "Küche", "Bad", "Dusche", "Keller", "Balkon", "Terrasse", "Garten",
  "Aufzug", "Umkleide", "Sauna", "Hotelzimmer", "Pornokino", "Swingerclub", "Treppe",
];
const FAHRER = ["Fahrersitz"];
const BEIFAHRER = ["Beifahrersitz"];
const SITZ_AUTO = ["Fahrersitz", "Beifahrersitz"];

export const TIE = [
  "Bett", "Couch", "Sessel", "Arbeitsplatte", "Waschmaschine", "Treppe",
  "Kofferraum", "Sauna", "Umkleide", "Keller", "Hotelzimmer", "Swingerclub",
];

export const STUHL = ["Küche", "Hotelzimmer", "Pornokino", "Swingerclub", "Umkleide"];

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

export const NEGERWISCHT = [
  "no posed look into the lens",
  "no centred framing",
  "no perfect horizon",
];

export const CAMS = {
  vorn: { label: "Vorn, Kontakt mittig", winkel: "camera in front at hip height, contact centred" },
  vorn_tief: { label: "Vorn tief, Kontakt von unten", winkel: "camera in front near the floor, pointing up at the contact" },
  seitlich: { label: "Seitlich, Kontakt im Profil", winkel: "camera at hip height from the side, contact in profile" },
  seitlich_tief: { label: "Seitlich tief, Kontakt auf Augenhöhe", winkel: "camera low at the side at contact height, pointing slightly up" },
  hinten: { label: "Hinten, Blick über das Becken", winkel: "camera behind at hip height, looking forward over the lower back" },
  hinten_tief: { label: "Hinten tief, unter dem Steiß", winkel: "camera low behind, pointing forward and up under the tailbone" },
  oben: { label: "Oben, Kontakt von schräg oben", winkel: "camera above at shoulder height, tilted down at the contact" },
  unten: { label: "Unten, Kontakt von der Matte", winkel: "camera on the floor pointing straight up at the contact" },
  macro: { label: "Makro am Kontakt", winkel: "tight close-up, only the contact point and a hand width around it" },
  pov: { label: "POV aus deiner Hand, zu ihr gedreht", winkel: "phone in his own hand at his own eye level, lens turned to her along his line of sight, his forearm and thumb edge along the lower edge of the frame, his own body only as a dark edge" },
  pov_low: { label: "POV tief, über den Bauch nach oben", winkel: "phone in his own hand low beside his hip, lens tilted up along his own body, his belly and thigh foreshortened in the lower third, everything above runs away from the lens" },
  pov_ruecken: { label: "POV über deinen Bauch nach unten", winkel: "phone in his own hand held above his stomach, lens tilted down along his own chest and belly, his belly and the edge of his chest filling the lower third of the frame, her body beyond his belly heavily foreshortened, her nearest part almost touching the lens" },
  pov_ueber: { label: "POV über deine Schulter", winkel: "phone held behind his own shoulder, tilted down over his back, his shoulder and upper arm along the lower edge, everything else behind him in the line of sight" },
  cam_third: { label: "Dritter, aus der Hand", winkel: "held by a third person at chest height, slightly off-axis, filmer's hands not in frame" },
  cam_third_low: { label: "Dritter, tief gehalten", winkel: "held by a third person low near the floor, pointing up, slightly tilted" },
};

export const SELF_CAMERAS = ["pov", "pov_low", "pov_ruecken", "pov_ueber"];
export const THIRD_CAMERAS = ["cam_third", "cam_third_low"];
export const POV_ACHSEN = ["pov", "pov_low", "pov_ruecken", "pov_ueber"];
export const POV_AUS = [];

export const QUELLEN = ["er filmt", "sie filmt", "Dritter filmt"];

export const SOURCE_CAMERAS = [
  ["pov", "pov_low", "pov_ruecken", "pov_ueber"],
  ["vorn", "vorn_tief", "seitlich", "seitlich_tief", "oben"],
  ["cam_third", "cam_third_low"],
];

export const STELLUNGEN = ["liegen", "sitzen", "kanten", "wand", "stehen"];

export const REFS = [
  "nur sie", "sie und er", "sie und zwei Männer", "nur er", "sie, er nicht im Bild",
];

export const FOCUS = ["ganz", "Gesicht", "Oberkörper", "Hände", "Vulva", "Anus", "Penis", "Füße"];
export const SCHAERFE = ["Kontakt und Gesicht", "Kontakt", "Gesicht", "Körper", "alles"];
export const LOOKS = ["Tageslicht", "Abendlicht", "Kunstlicht", "Kerze", "Dämmerung", "Blitz"];

export const KLEIDUNG = [
  "nackt", "BH", "Dessous", "Slip beiseite", "halb bekleidet",
  "T-Shirt hochgeschoben", "Kleid hochgeschoben", "Strümpfe", "Strapse", "Bademantel offen",
];

export const FESSELN = [
  "keine", "Hände über dem Kopf", "Hände festgebunden", "Hände auf dem Rücken",
  "Fußfesseln", "Halsband", "Augen verbunden", "an den Stuhl", "gespreizt",
];

export const FESSELN_OHNE_HALT = [
  "keine", "Hände auf dem Rücken", "Fußfesseln", "Halsband", "Augen verbunden",
];

export const FLUESSIG = ["kein", "Squirt", "Sperma", "beides"];
export const FLUESSIG_OHNE_SIE = ["kein", "Sperma"];
export const FLUESSIG_OHNE_VULVA = ["kein", "Sperma"];
export const MENGE = ["wenig", "mittel", "viel"];

export const AUFNAHME = [
  "normal", "heimlich", "heimlich schief", "heimlich eng", "heimlich verwackelt", "erwischt",
];

export const AUSDRUCK = ["überrascht", "ertappt", "lachend", "halb weggedreht"];
export const POSITIONEN = ["neben ihr", "vor ihr", "vor dem Bett", "hinter ihr"];

export const NEBEN = [
  "Hand frei", "Hand an ihrer Hüfte", "Hand an ihrem Kopf", "Hand an ihrer Brust",
  "Hand an ihrem Hals", "Hand stützt ab", "Hand am eigenen Körper",
];

export const ZWEI_MANN = [
  "einer vorn, einer hinten", "beide blasen", "einer bläst, einer fickt", "doppelt in sie",
];

export const LEER = {
  art: null, werkzeug: null, ort: null, stellung: null, tiefe: null,
  kleidung: null, fesseln: null, fluessig: null, menge: null, quelle: 0,
  ausdruck: null, kamera: null, aufnahme: null, position: null, neben: null,
  refs: null, look: null, focus: null, zusatz: "",
};

// ---------- Tiefen ----------
// Jede Stufe nennt den Winkel mit, damit nichts senkrecht herausragt.

export const D_PENIS = [
  ["Eichel", "penis_eichel",
   "his glans touches her opening, his shaft angled up towards her and fully visible",
   "only the glans makes contact, nothing swallowed",
   "no shaft inside her, no gap between glans and her body"],
  ["halb", "penis_halb",
   "his glans and the front half of his shaft are inside her, her pelvis sits low over his, the rest of the shaft runs angled towards her",
   "half the length swallowed, the base still outside and visible",
   "no upright shaft standing out of her, no air gap between her pelvis and his"],
  ["ganz", "penis_ganz",
   "his whole shaft is inside her, her pelvis rests on his base, nothing of the shaft shows",
   "full length in, flesh against flesh",
   "no visible shaft, no gap between the bodies"],
  ["bis zum Anschlag", "penis_anschlag",
   "his whole shaft is inside and pressed in, her flesh dents around his base, her pelvis sits hard on his",
   "full length plus pressure, skin bunched",
   "no gap, no visible shaft, no floating pelvis"],
];

export const D_FINGER = [
  ["Spitze", "finger_spitze", "fingertip only at her opening", "tip denting the entrance, nothing inside", "no penetration beyond the first joint"],
  ["ein Finger", "finger_eins", "one finger inside up to the knuckle", "one finger, knuckle at the entrance", "no second finger"],
  ["zwei Finger", "finger_zwei", "two fingers inside, slightly spread", "two fingers, opening stretched around them", "no third finger, no fist"],
  ["tief", "finger_tief", "two fingers pushed in deep, palm against her", "fingers fully in, palm contact", "no fist, no thumb"],
];

export const D_DILDO = [
  ["Spitze", "dildo_spitze", "rounded tip at her opening, suction cup outside", "tip touching, toy mostly outside", "no dildo turned around"],
  ["ein Drittel", "dildo_drittel", "first third inside, base and fist outside", "one third in, shaft still long outside", "no base inside"],
  ["halb", "dildo_halb", "half the toy inside, the rest in her fist", "half length in, hand visible at the base", "no whole toy inside"],
  ["ganz", "dildo_ganz", "toy almost fully inside, only the base and her fist outside", "full length in, base at the rim", "no suction cup inside her"],
];

export const D_ZUNGE = [
  ["Spitze", "zunge_spitze", "only the tip of her tongue touches her", "tip contact, tongue otherwise visible", "no tongue inside"],
  ["flach", "zunge_flach", "flat tongue wide over her, lips on her skin", "whole tongue surface, no tip-only contact", "no pointed tongue"],
  ["eingedrückt", "zunge_drueck", "tongue pressed a few millimetres in, rim dented", "slight stretch, still shallow", "no deep penetration"],
  ["tief", "zunge_tief", "tongue inside up to the middle, nose on her skin", "tongue partly inside, rim closed around it", "no whole tongue inside"],
];

export const D_ORAL = [
  ["Eichel", "oral_eichel", "only the glans in her mouth, lips behind the corona", "glans inside, shaft outside", "no deeper"],
  ["halb", "oral_halb", "half the shaft in her mouth, hand at the base", "half length in, lips mid-shaft", "no full length"],
  ["ganz", "oral_ganz", "whole shaft in her mouth, nose at his pelvis", "full length in, lips at the base", "no gap, no shaft visible"],
  ["tief in den Hals", "oral_hals", "shaft pushed into her throat, her chin pressed to his scrotum", "deep, throat visibly stretched", "no gagging face, no pulled back head"],
];

export const D_HAND = [
  ["locker", "hand_locker", "loose fist around the shaft, glans free", "fingers barely closed", "no tight grip"],
  ["fest", "hand_fest", "firm fist, skin slightly bunched in front of it", "tight grip, foreskin pushed forward", "no loose fingers"],
  ["schnell", "hand_schnell", "fast motion, hand blurred on the shaft", "motion blur only on the hand", "no sharp hand"],
  ["Kante", "hand_kante", "palm edge pressed under the glans", "pressure point under the corona", "no full fist"],
];

export const D_BRUST = [
  ["dazwischen", "brust_dazwischen", "shaft between her breasts, glans visible above", "shaft hidden, glans out", "no deeper"],
  ["gedrückt", "brust_gedrueckt", "breasts pressed together around the shaft, skin dented", "tight, glans just at her chin", "no loose breasts"],
  ["tief", "brust_tief", "shaft pushed up to her chin, breasts squeezed hard", "deep between the breasts, glans at her lips", "no gap, no shaft visible"],
];

export const D_SCHENKEL = [
  ["dazwischen", "schenkel_dazwischen", "shaft between her closed thighs, glans in front", "shaft hidden, glans out", "no penetration"],
  ["gedrückt", "schenkel_gedrueckt", "thighs pressed together, shaft squeezed between them", "tight, skin dented", "no loose legs"],
  ["bis zum Anschlag", "schenkel_anschlag", "pushed fully through, glans far in front of her thighs", "full length through, base at her back", "no shaft visible"],
];

export const D_FINGER_HIM = [
  ["Spitze", "him_finger_spitze", "fingertip at his anus, rim barely dented", "tip contact only", "no penetration beyond the joint"],
  ["ein Finger", "him_finger_eins", "one finger inside up to the knuckle", "one finger, knuckle at the rim", "no second finger"],
  ["zwei Finger", "him_finger_zwei", "two fingers inside, slightly spread", "opening stretched around two fingers", "no third finger"],
  ["tief", "him_finger_tief", "two fingers deep, palm on his cheek", "fingers fully in, palm contact", "no fist"],
];

export const D_DILDO_HIM = [
  ["Spitze", "him_dildo_spitze", "rounded tip at his anus, suction cup pointing away", "tip touching, toy outside", "no dildo turned around"],
  ["ein Drittel", "him_dildo_drittel", "first third inside, base in her fist outside", "one third in, shaft long outside", "no base inside"],
  ["halb", "him_dildo_halb", "half the toy inside, rest in her fist", "half length in, hand at the base", "no whole toy inside"],
  ["ganz", "him_dildo_ganz", "toy almost fully in, only the base outside", "full length in, base at the rim", "no suction cup inside"],
];

export const D_STRAP = [
  ["Spitze", "strap_spitze", "tip of the strap-on at his anus, harness on her hips", "tip touching, toy mostly outside", "no harness floating"],
  ["halb", "strap_halb", "half the strap-on inside, base at her pelvis", "half length in, base against her", "no gap between base and pelvis"],
  ["ganz", "strap_ganz", "strap-on fully inside, their pelvises touching", "full length in, no shaft visible", "no gap, no shaft showing"],
  ["bis zum Anschlag", "strap_anschlag", "full length plus pressure, his flesh dented by her pelvis", "pelvis pressed in, skin bunched", "no air gap"],
];

export const D_ZUNGE_HIM = [
  ["Zungenspitze am Anus", "zunge_spitze", "only the very tip of her tongue touches his anus, chin and lips still off his skin", "the tongue is fully visible and only the tip makes contact", "no tongue pushed in, no open mouth, no wide wet licking"],
  ["Zunge flach darüber", "zunge_flach", "her tongue lies flat and wide across his anus, lips resting on his skin", "flat tongue, no tip-only contact, whole surface of the tongue visible", "no pointed tongue, no penetration"],
  ["Zunge leicht eingedrückt", "zunge_drueck", "her tongue presses a few millimetres into his anus, the rim visibly dented around it", "the sphincter slightly stretched by the tongue, still shallow", "no deep penetration, no gaping, no finger"],
  ["Zunge tief", "zunge_tief", "her tongue pushes in up to the middle, the anus closes around it, her nose pressed flat to his skin", "at most a third of her tongue length is inside, the rim wraps it", "no whole tongue disappearing, no finger inside"],
  ["Zunge und Finger", "zunge_finger", "her tongue on his anus while one lubricated index finger works beside it", "finger and tongue both visible at the rim, the opening fully filled by them", "no second finger, no fist, no strap"],
];

// ---------- Handlungen ----------
// Haltungen beschreiben nur die Lage. Keine Tiefe, keine Matratze, kein Kissen.
// pov_ruecken nur, wenn sie jenseits deines Bauchs liegt.

export const ART = {
  solo: {
    label: "Selbstbefriedigung",
    personen: [0, 4],
    braucht: ["sie"],
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_FINGER,
    neg: ["no second person", "no strap-on", "no extra hands"],
    stellungen: [
      { id: "solo_sitz", label: "Sie sitzt, lehnt zurück, Beine gespreizt", orte: [...SITZ, ...BEIFAHRER], text: "she sits leaning back on one arm, legs spread wide, the other hand between her legs, two fingers on her vulva", haende: 0, axes: ["pov", "vorn", "vorn_tief", "oben", "seitlich"], depthDefault: 1, neg: ["no closed legs"] },
      { id: "solo_liegen", label: "Sie liegt auf dem Rücken, ein Knie angehoben", orte: LIEG, text: "she lies on her back, one knee pulled up and out, hand working between her legs, head turned away", haende: 0, axes: ["pov", "pov_low", "pov_ruecken", "seitlich", "oben"], depthDefault: 1, neg: ["no flat legs"] },
      { id: "solo_wand", label: "Sie steht an der Wand, ein Bein angehoben", orte: WAND, text: "she stands with her back to the wall, one foot lifted onto something, hand between her legs, head tipped back", haende: 0, axes: ["pov", "seitlich", "vorn"], depthDefault: 1, neg: ["no straight legs"] },
      { id: "solo_bauch", label: "Sie liegt auf dem Bauch, Hand darunter", orte: LIEG, text: "she lies on her stomach, hips slightly lifted, hand pushed under herself, cheek turned to the side", haende: 0, axes: ["pov_ueber", "oben", "seitlich"], depthDefault: 1, neg: ["no lifting both hips"] },
      { id: "solo_macro", label: "Makro, Finger an der Vulva", orte: [...LIEG, ...SITZ], text: "tight close-up on her vulva and two fingers, the other hand pulling a lip open, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 1, neg: ["no full body", "no face"] },
    ],
  },

  fingern: {
    label: "Fingern",
    personen: [0, 1, 4],
    braucht: ["sie"],
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_FINGER,
    neg: ["no whole hand", "no thumb inside", "no dry fingers"],
    stellungen: [
      { id: "fin_liegen", label: "Sie liegt, du kniest zwischen ihren Beinen", orte: LIEG, text: "she lies on her back, both knees up and open, he kneels between her legs, two fingers at her vulva, thumb on her clit", haende: 1, axes: ["pov_ruecken", "pov", "seitlich", "oben", "seitlich_tief"], depthDefault: 2, neg: ["no closed knees"] },
      { id: "fin_hinter", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, he kneels behind her and reaches around between her legs with two fingers", haende: 1, axes: ["pov", "hinten", "seitlich", "oben"], depthDefault: 2, neg: ["no straight arms"] },
      { id: "fin_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides facing the same way, he behind her, one arm under her head, fingers between her legs", haende: 1, axes: ["pov_ueber", "seitlich", "oben"], depthDefault: 1, neg: ["no facing each other"] },
      { id: "fin_stehen", label: "Sie steht an der Wand, du hinter ihr", orte: WAND, text: "she stands bent forward against the wall, legs apart, he stands behind and reaches around with two fingers", haende: 1, axes: ["pov_ueber", "seitlich", "hinten_tief"], depthDefault: 2, neg: ["no straight legs"] },
      { id: "fin_auto", label: "Du am Steuer, sie auf dem Beifahrersitz, Beine zu dir", orte: FAHRER, text: "he sits in the driver's seat, she sits on the passenger seat turned towards him with her legs open over the console, he reaches across and fingers her", haende: 1, axes: ["pov", "seitlich", "oben"], depthDefault: 2, neg: ["no full bodies, only from the hips up"] },
      { id: "fin_macro", label: "Makro, Finger an ihr", orte: LIEG, text: "tight close-up on her vulva and two fingers, her lips stretched around them, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 2, neg: ["no full body", "no face"] },
    ],
  },

  dildo: {
    label: "Dildo",
    personen: [0, 1, 4],
    braucht: ["sie"],
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_DILDO,
    neg: ["dildo inserted base first", "no suction cup inside her", "no second toy"],
    stellungen: [
      { id: "dil_liegen", label: "Sie liegt, du führst von vorn ein", orte: LIEG, text: "she lies on her back, legs open, he holds the dildo with the rounded tip at her opening, base and fist outside", haende: 1, axes: ["pov_ruecken", "pov", "seitlich", "oben", "vorn_tief"], depthDefault: 2, neg: ["no dildo turned around"] },
      { id: "dil_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, he kneels behind her with the dildo tip at her opening, his other hand on her hip", haende: 1, axes: ["pov", "hinten", "seitlich", "oben"], depthDefault: 2, neg: ["no base hidden"] },
      { id: "dil_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both on their sides, he behind her, the dildo pushed in from behind, base in his fist", haende: 1, axes: ["pov_ueber", "seitlich", "oben"], depthDefault: 2, neg: ["no facing each other"] },
      { id: "dil_sie_selbst", label: "Sie führt selbst, du filmst", orte: [...LIEG, ...SITZ], text: "she lies or sits with her legs open and guides the dildo herself, base in her own fist", haende: 0, axes: ["pov", "pov_ruecken", "vorn", "oben", "seitlich"], depthDefault: 2, neg: ["no second pair of hands"] },
      { id: "dil_auto", label: "Du am Steuer, sie auf dem Beifahrersitz, du führst", orte: FAHRER, text: "he sits in the driver's seat, she sits on the passenger seat with her legs open towards him, he reaches over with the dildo tip at her opening", haende: 1, axes: ["pov", "seitlich", "oben"], depthDefault: 2, neg: ["no full bodies, only from the hips up"] },
      { id: "dil_macro", label: "Makro, Dildo an ihr", orte: LIEG, text: "tight close-up on her stretched opening around the dildo shaft, his fingers at the base, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 2, neg: ["no base first", "no full body"] },
    ],
  },

  lecken: {
    label: "Lecken",
    personen: [0, 1, 4],
    braucht: ["sie"],
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_ZUNGE,
    neg: ["no nose in her", "no closed mouth"],
    stellungen: [
      { id: "leck_liegen", label: "Sie liegt, du liegst zwischen ihren Beinen", orte: LIEG, text: "she lies on her back, both knees over his shoulders, he lies between her legs, tongue flat on her vulva", haende: 0, axes: ["pov_low", "seitlich", "oben", "seitlich_tief"], depthDefault: 1, neg: ["no flat legs"] },
      { id: "leck_kante", label: "Sie sitzt auf der Kante, du kniest davor", orte: KANTE, text: "she sits on the edge leaning back on both hands, legs wide, he kneels in front of the edge, mouth on her", haende: 0, axes: ["pov_low", "seitlich", "vorn_tief"], depthDefault: 1, neg: ["no straight back"] },
      { id: "leck_stehen", label: "Sie steht an der Wand, ein Bein auf deiner Schulter", orte: WAND, text: "she stands with one foot on his shoulder, back against the wall, he kneels and licks her", haende: 1, axes: ["pov_low", "seitlich", "vorn_tief"], depthDefault: 1, neg: ["no both feet on the floor"] },
      { id: "leck_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, he kneels behind her, both hands on her cheeks, tongue from behind", haende: 1, axes: ["pov", "hinten_tief", "seitlich", "oben"], depthDefault: 1, neg: ["no straight arms"] },
      { id: "leck_macro", label: "Makro, Zunge an ihr", orte: LIEG, text: "tight close-up on her vulva and his tongue, lips and chin in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 1, neg: ["no full body", "no eyes"] },
    ],
  },

  oral: {
    label: "Blasen",
    personen: [0, 1, 4],
    braucht: ["sie", "er"],
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_ORAL,
    neg: ["no teeth visible", "no hand covering the glans"],
    stellungen: [
      { id: "oral_knien", label: "Sie kniet vor dir, du stehst", orte: STEHT, text: "he stands, she kneels in front of him, hands on his thighs, his shaft at her lips", haende: 0, axes: ["pov_ruecken", "pov", "seitlich", "oben", "seitlich_tief"], depthDefault: 1, neg: ["no straight back of hers"] },
      { id: "oral_du_liegst", label: "Du liegst, sie liegt seitlich neben dir", orte: LIEG, text: "he lies on his back, she lies beside him propped on one elbow, her head turned to his hip, shaft at her lips", haende: 0, axes: ["pov", "pov_ueber", "seitlich", "oben"], depthDefault: 1, neg: ["no kneeling"] },
      { id: "oral_du_liegst_vorn", label: "Du liegst, sie kniet zwischen deinen Beinen", orte: LIEG, text: "he lies on his back, she kneels between his legs bent over him, her hair falling on his thigh", haende: 0, axes: ["pov_ruecken", "pov_low", "seitlich", "vorn_tief"], depthDefault: 1, neg: ["no sitting up"] },
      { id: "oral_sie_liegt", label: "Sie liegt mit dem Kopf über die Kante, du stehst davor", orte: KANTE, text: "she lies on her back with her head over the edge, he stands in front of the edge and pushes into her mouth from above", haende: 0, axes: ["pov_ruecken", "seitlich", "seitlich_tief"], depthDefault: 2, neg: ["no head resting flat"] },
      { id: "oral_auto_fahrer", label: "Du am Steuer, sie beugt sich vom Beifahrersitz herüber", orte: FAHRER, text: "he sits in the driver's seat, she leans over from the passenger seat with her upper body in his lap, her lips at his shaft, one hand on his thigh", haende: 0, axes: ["pov_ruecken", "pov", "seitlich", "oben"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "oral_auto_beifahrer", label: "Du auf dem Beifahrersitz, sie kniet im Fußraum", orte: BEIFAHRER, text: "he sits on the passenger seat with the backrest tilted, she kneels in the footwell in front of him, her lips at his shaft, hands on his thighs", haende: 0, axes: ["pov_ruecken", "pov", "seitlich", "oben"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "oral_macro", label: "Makro, Mund am Schaft", orte: [...LIEG, ...STEHT], text: "tight close-up on her lips around the shaft, her fingers at the base, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 1, neg: ["no full body", "no eyes"] },
    ],
  },

  anal: {
    label: "Anal bei ihr",
    personen: [1, 3],
    braucht: ["sie", "er"],
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_PENIS,
    neg: ["no second opening used", "no dry rim", "no upright shaft outside her"],
    stellungen: [
      { id: "an_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, back arched, he kneels behind her with his glans at her anus, one hand spreading her", haende: 1, axes: ["pov", "hinten", "hinten_tief", "seitlich", "oben"], depthDefault: 1, neg: ["no straight arms"] },
      { id: "an_ruecken", label: "Sie auf dem Rücken, Beine hoch, du über ihr", orte: LIEG, text: "she lies on her back, both knees pulled up to her chest, he kneels over her, his glans at her anus", haende: 1, axes: ["pov_ruecken", "pov", "seitlich", "oben", "seitlich_tief"], depthDefault: 1, neg: ["no legs lying flat"] },
      { id: "an_bauch", label: "Sie auf dem Bauch, du liegst auf ihr", orte: LIEG, text: "she lies on her stomach, hips slightly lifted, he lies over her back, chest on her shoulders, his glans at her anus", haende: 0, axes: ["pov_ueber", "seitlich", "oben"], depthDefault: 1, neg: ["no gap between bodies"] },
      { id: "an_loeffel", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, she in front with the upper knee pulled forward, he behind with his hips against her, glans at her anus", haende: 0, axes: ["pov_ueber", "seitlich", "oben"], depthDefault: 1, neg: ["no lying on the back"] },
      { id: "an_macro", label: "Makro, Penis am Anus", orte: LIEG, text: "tight close-up on her anus stretched around his glans, lubricant at the rim", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 0, neg: ["no full body"] },
    ],
  },

  reiten: {
    label: "Reiten",
    personen: [1],
    braucht: ["sie", "er"],
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no upright shaft standing out of her", "no air gap between her pelvis and his", "no floating knees", "no dildo look"],
    stellungen: [
      { id: "rei_pov", label: "Du liegst, sie hockt über dir, du filmst über deinen Bauch", orte: LIEG, text: "he lies on his back, she squats over his hips with her knees wide and leans forward over him, hands on his chest, her vulva over his shaft, his belly and the underside of his chest in the near foreground, her hips closest to the lens and her body running away above", haende: 0, axes: ["pov_ruecken", "pov_low"], depthDefault: 2, neg: ["no side view", "no upright sitting"] },
      { id: "rei_du_liegst", label: "Du liegst, sie hockt über dir", orte: LIEG, text: "he lies on his back, she squats over his hips with her knees wide, her vulva over his shaft, hands on his chest", haende: 0, axes: ["pov_ruecken", "seitlich", "oben", "vorn_tief"], depthDefault: 2, neg: ["no leaning back"] },
      { id: "rei_du_sitzt", label: "Du sitzt, sie reitet aufrecht auf dir", orte: [...SITZ, ...SITZ_AUTO], text: "he sits leaning back, she sits on him upright with her knees beside his hips, hands on his shoulders, her vulva on his shaft", haende: 0, axes: ["pov_ruecken", "pov", "seitlich", "vorn"], depthDefault: 2, neg: ["no lying down"] },
      { id: "rei_rueckwaerts", label: "Du liegst, sie reitet mit dem Rücken zu dir", orte: LIEG, text: "he lies on his back, she sits on him facing away, hands on his knees, her back arched", haende: 0, axes: ["pov_ruecken", "seitlich", "oben"], depthDefault: 2, neg: ["no facing him"] },
      { id: "rei_macro", label: "Makro, Vereinigung", orte: LIEG, text: "tight close-up where he enters her, her hips above, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  stehen_bett: {
    label: "Sie steht an der Kante",
    personen: [1, 3],
    braucht: ["sie", "er"],
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no bent back of hers", "no floating feet", "no upright shaft outside her"],
    stellungen: [
      { id: "st_vorgebeugt", label: "Sie steht vorgebeugt an der Kante, du stehst hinter ihr", orte: KANTE, text: "she stands bent forward with her forearms on the edge, legs apart, he stands behind her, his glans at her opening", haende: 1, axes: ["pov_ueber", "hinten", "seitlich", "seitlich_tief"], depthDefault: 2, neg: ["no straight legs"] },
      { id: "st_ein_bein", label: "Sie steht seitlich, ein Bein auf der Kante", orte: KANTE, text: "she stands sideways with one knee on the edge, he stands behind her and pushes in", haende: 1, axes: ["pov_ueber", "seitlich", "hinten"], depthDefault: 2, neg: ["no both feet down"] },
      { id: "st_du_sitzt", label: "Du sitzt auf der Kante, sie steht mit dem Rücken zu dir", orte: KANTE, text: "he sits on the edge, she stands with her back to him and lowers herself onto him, hands on his knees", haende: 0, axes: ["pov_ruecken", "pov", "seitlich", "vorn"], depthDefault: 2, neg: ["no lying down"] },
      { id: "st_macro", label: "Makro, an der Kante", orte: KANTE, text: "tight close-up where he enters her from behind, her thighs and his hands in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  hand: {
    label: "Handjob",
    personen: [0, 1, 4],
    braucht: ["sie", "er"],
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_HAND,
    neg: ["no second hand on the shaft", "no oil bottle in frame"],
    stellungen: [
      { id: "hand_du_stehst", label: "Du stehst, sie kniet vor dir", orte: STEHT, text: "he stands, she kneels in front of him, fist around his shaft, glans free", haende: 0, axes: ["pov_ruecken", "pov", "seitlich", "oben"], depthDefault: 1, neg: ["no mouth on him"] },
      { id: "hand_du_liegst", label: "Du liegst, sie sitzt neben deiner Hüfte", orte: LIEG, text: "he lies on his back, she sits beside his hip turned towards him, one hand working his shaft, watching it", haende: 0, axes: ["pov", "pov_ueber", "seitlich", "oben"], depthDefault: 1, neg: ["no kneeling"] },
      { id: "hand_beide", label: "Ihr steht, sie greift von hinten um dich", orte: STEHT, text: "he stands, she stands behind him and reaches around with one fist on his shaft, her chest at his back", haende: 0, axes: ["pov_ueber", "seitlich", "vorn"], depthDefault: 1, neg: ["no kneeling"] },
      { id: "hand_auto_fahrer", label: "Du am Steuer, sie beugt sich vom Beifahrersitz herüber", orte: FAHRER, text: "he sits in the driver's seat, she leans over from the passenger seat and closes one fist around his shaft, her head beside his shoulder", haende: 0, axes: ["pov_ruecken", "pov", "seitlich", "oben"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "hand_auto_beifahrer", label: "Du auf dem Beifahrersitz, sie kniet im Fußraum", orte: BEIFAHRER, text: "he sits on the passenger seat with the backrest tilted, she kneels in the footwell in front of him, one fist on his shaft", haende: 0, axes: ["pov_ruecken", "pov", "seitlich", "oben"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "hand_macro", label: "Makro, Faust am Schaft", orte: [...STEHT, ...LIEG], text: "tight close-up on her fist around the shaft, glans above it, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 1, neg: ["no full body"] },
    ],
  },

  brueste: {
    label: "Tittenfick",
    personen: [0, 1],
    braucht: ["sie", "er"],
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_BRUST,
    neg: ["no shaft fully hidden", "no oil bottle"],
    stellungen: [
      { id: "br_du_liegst", label: "Du liegst, sie kniet über deiner Hüfte", orte: LIEG, text: "he lies on his back, she kneels over his hips and presses her breasts around his shaft, glans at her chin", haende: 0, axes: ["pov_ruecken", "pov_low", "seitlich", "oben"], depthDefault: 1, neg: ["no sitting beside"] },
      { id: "br_du_sitzt", label: "Du sitzt, sie kniet zwischen deinen Knien", orte: SITZ, text: "he sits leaning back, she kneels between his knees and takes his shaft between her breasts", haende: 0, axes: ["pov_ruecken", "pov", "seitlich", "vorn_tief"], depthDefault: 1, neg: ["no lying down"] },
      { id: "br_macro", label: "Makro, Schaft zwischen den Brüsten", orte: LIEG, text: "tight close-up on his shaft between her pressed breasts, glans just visible, nothing else", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 1, neg: ["no face above the chin"] },
    ],
  },

  schenkel: {
    label: "Schenkelverkehr",
    personen: [0, 1],
    braucht: ["sie", "er"],
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_SCHENKEL,
    neg: ["no penetration", "no wet look"],
    stellungen: [
      { id: "sc_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, he behind her, his shaft pushed between her closed thighs, glans in front of her", haende: 0, axes: ["pov_ueber", "seitlich", "oben"], depthDefault: 1, neg: ["no open legs"] },
      { id: "sc_du_liegst", label: "Du liegst, sie sitzt auf deinen Schenkeln", orte: LIEG, text: "he lies on his back, she sits astride his thighs with her legs closed, his shaft between them", haende: 0, axes: ["pov_ruecken", "seitlich", "oben"], depthDefault: 1, neg: ["no penetration"] },
      { id: "sc_macro", label: "Makro, Schaft zwischen den Schenkeln", orte: LIEG, text: "tight close-up on the glans pushing out between her closed thighs, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  zwei_maenner: {
    label: "Zwei Männer",
    personen: [2],
    braucht: ["sie", "er", "dritter"],
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no third arm per man", "no identical men", "no upright shaft outside her"],
    stellungen: [
      { id: "zm_doppelt", label: "Sie liegt auf der Seite zwischen zwei Männern", orte: LIEG, text: "she lies on her side between them, one man in front in her, the other behind her, all three bodies close", haende: 0, axes: ["cam_third", "cam_third_low", "seitlich", "oben"], depthDefault: 2, neg: ["no gap between bodies"] },
      { id: "zm_beide_blasen", label: "Sie kniet zwischen zwei stehenden Männern", orte: STEHT, text: "she kneels between two standing men, one shaft at her lips, the other in her fist", haende: 0, axes: ["cam_third", "cam_third_low", "seitlich", "vorn"], depthDefault: 1, neg: ["no kneeling on both knees apart"] },
      { id: "zm_einer_blaest", label: "Einer liegt, sie bläst, der andere kniet hinter ihr", orte: LIEG, text: "one man lies on his back with his shaft at her lips, the other kneels behind her inside her", haende: 0, axes: ["cam_third", "cam_third_low", "seitlich", "oben"], depthDefault: 2, neg: ["no empty hands"] },
      { id: "zm_macro", label: "Makro, zwei Männer", orte: LIEG, text: "tight close-up on her stretched around one man while the second waits at her mouth, both glans in frame", haende: 0, axes: ["macro", "cam_third_low"], depthDefault: 2, neg: ["no full bodies"] },
    ],
  },

  anal_ihn: {
    label: "Anal beim Mann",
    personen: [1, 3],
    braucht: ["er", "sie"],
    werkzeuge: ["finger", "dildo", "strap", "zunge"],

    finger: {
      label: "Finger",
      braucht: ["er", "sie"],
      depthDefault: 1,
      tiefe: D_FINGER_HIM,
      neg: ["no whole hand, no fist", "no finger in the wrong opening", "no dry finger, rim must look lubricated", "no extra hands"],
      stellungen: [
        { id: "af_vier", label: "Er auf allen vieren, sie kniet hinter ihm", orte: LIEG, text: "he on all fours, chest low, back arched, she kneels behind him, one hand on his hip, the other with the lubricated index finger at his anus, his cock hanging", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben"], depthDefault: 1, neg: ["no thumb"] },
        { id: "af_ruecken", label: "Er auf dem Rücken, Bein angehoben, sie kniet neben ihm", orte: LIEG, text: "he lies on his back, one knee pulled up and held open by her, hips slightly raised, she kneels beside his hip turned towards him, one finger at his anus, his cock soft on his belly", haende: 0, axes: ["pov", "pov_ueber", "seitlich", "seitlich_tief", "oben"], depthDefault: 1, neg: ["no second hand on his cock", "no flat hips"] },
        { id: "af_bauch", label: "Er auf dem Bauch, sie liegt seitlich über ihm", orte: LIEG, text: "he lies on his stomach, cheek turned to the side, she lies half over him from the side, one hand lifting his cheek, the other reaching between his cheeks", haende: 0, axes: ["pov_ueber", "seitlich", "oben", "seitlich_tief"], depthDefault: 1, neg: ["no lifting both hips off the surface"] },
        { id: "af_wand", label: "Er steht vorgebeugt an der Wand, sie steht hinter ihm", orte: WAND, text: "he stands bent forward, one palm on the wall, legs apart, she stands behind him and reaches around with one lubricated finger, her chest at his back", haende: 1, axes: ["seitlich", "seitlich_tief", "hinten_tief", "pov_ueber"], depthDefault: 1, neg: ["no straight legs", "no reaching from the front"] },
        { id: "af_kante", label: "Er sitzt auf der Kante, sie kniet davor", orte: KANTE, text: "he sits on the edge leaning back on one arm, legs spread, she kneels on the floor between his knees and reaches under him with one finger", haende: 1, axes: ["seitlich", "seitlich_tief", "vorn_tief", "pov"], depthDefault: 1, neg: ["no straight back", "no finger visible above his cock"] },
        { id: "af_macro", label: "Makro, Finger am Anus", orte: LIEG, text: "tight close-up on his anus and her lubricated index finger, his scrotum below in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 1, neg: ["no full body", "no face", "no blur"] },
      ],
    },

    dildo: {
      label: "Dildo",
      braucht: ["er", "sie"],
      depthDefault: 2,
      tiefe: D_DILDO_HIM,
      neg: ["dildo inserted base first", "no suction cup inside him", "no second toy", "no extra hands"],
      stellungen: [
        { id: "ad_vier", label: "Er auf allen vieren, sie führt von hinten ein", orte: LIEG, text: "he on all fours, back arched, she kneels behind him holding the dildo by the base, rounded tip at his anus, suction cup pointing at the camera, one hand on his hip", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben"], depthDefault: 2, neg: ["no dildo turned around", "no hand covering the base"] },
        { id: "ad_ruecken", label: "Er auf dem Rücken, Beine hoch, sie kniet zwischen seinen Beinen", orte: LIEG, text: "he lies on his back, both knees pulled up and open, she kneels between his legs with the dildo tip at his anus, base in her fist, his cock on his belly", haende: 0, axes: ["pov_ruecken", "pov_low", "seitlich", "seitlich_tief", "oben"], depthDefault: 2, neg: ["no dildo upside down"] },
        { id: "ad_bauch", label: "Er auf dem Bauch, sie kniet hinter seinen Schenkeln", orte: LIEG, text: "he lies on his stomach, hips slightly lifted, she kneels behind his thighs with the dildo tip at his anus, base still visible in her fist", haende: 0, axes: ["pov_ueber", "seitlich", "oben", "hinten_tief"], depthDefault: 2, neg: ["no flat hips", "no base hidden"] },
        { id: "ad_wand", label: "Er steht vorgebeugt an der Wand, sie steht hinter ihm", orte: WAND, text: "he stands bent forward with both palms on the wall, legs apart, she stands behind him with the dildo tip at his anus, her other hand flat on his lower back", haende: 2, axes: ["seitlich", "seitlich_tief", "hinten_tief"], depthDefault: 2, neg: ["no straight legs", "no toy from the front"] },
        { id: "ad_kante", label: "Er sitzt auf der Kante, sie kniet davor", orte: KANTE, text: "he sits on the edge leaning back on both hands, legs wide, she kneels on the floor and holds the dildo tip at his anus, base in her fist", haende: 2, axes: ["seitlich", "seitlich_tief", "vorn_tief"], depthDefault: 2, neg: ["no straight torso", "no dildo above his cock"] },
        { id: "ad_macro", label: "Makro, Dildo am Anus", orte: LIEG, text: "tight close-up on his anus stretched around the dildo shaft, her fingers on the base, lubricant at the rim", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 2, neg: ["no base first", "no full body", "no dry rim"] },
      ],
    },

    strap: {
      label: "Umschnallgürtel",
      braucht: ["er", "sie"],
      depthDefault: 3,
      tiefe: D_STRAP,
      neg: ["no strap-on floating, harness must sit on her hips", "no second toy", "no rubber look on the harness"],
      stellungen: [
        { id: "as_vier", label: "Er auf allen vieren, sie steht hinter ihm", orte: LIEG, text: "he on all fours, chest low, she stands behind him with the harness on her hips, both hands on his hips, the strap-on tip at his anus, her thighs against his", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben"], depthDefault: 3, neg: ["no strap-on in front of the harness", "no straight arms"] },
        { id: "as_ruecken", label: "Er auf dem Rücken, Beine über ihren Hüften", orte: LIEG, text: "he lies on his back, both legs up over her hips, she kneels between his thighs bent over him, harness straps visible on her hips, her hands beside his chest", haende: 0, axes: ["pov_ruecken", "pov_low", "seitlich", "seitlich_tief", "oben"], depthDefault: 3, neg: ["no legs lying flat", "no harness hidden"] },
        { id: "as_bauch", label: "Er auf dem Bauch, sie liegt auf ihm", orte: LIEG, text: "he lies on his stomach, she lies over his back with her chest on his shoulders, hips between his legs, her hands braced beside his head", haende: 0, axes: ["pov_ueber", "seitlich", "oben", "seitlich_tief"], depthDefault: 3, neg: ["no gap between their bodies", "no harness hidden"] },
        { id: "as_wand", label: "Er steht vorgebeugt an der Wand, sie steht dicht hinter ihm", orte: WAND, text: "he stands bent forward, forearms on the wall, she stands behind him pressed close, one hand on his hip, her hair on his shoulder", haende: 2, axes: ["seitlich", "seitlich_tief", "hinten_tief"], depthDefault: 3, neg: ["no straight legs", "no distance between hips"] },
        { id: "as_loeffel", label: "Ihr liegt beide auf der Seite, sie hinter ihm", orte: LIEG, text: "both lie on their sides, he in front with the upper knee pulled forward, she behind him with her hips against his, one arm under his head", haende: 0, axes: ["seitlich", "oben", "seitlich_tief"], depthDefault: 3, neg: ["no lying on the back", "no harness hidden"] },
        { id: "as_macro", label: "Makro, Übergang Gürtel und Körper", orte: LIEG, text: "tight close-up on the point where the strap-on enters his anus, the base of the toy against her pelvis, harness strap across her hip, her skin against his cheeks", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 3, neg: ["no full bodies", "no gap between base and pelvis"] },
      ],
    },

    zunge: {
      label: "Zunge (Rimjob)",
      braucht: ["er", "sie"],
      depthDefault: 2,
      tiefe: D_ZUNGE_HIM,
      neg: ["no licking the scrotum instead of the anus", "no tongue sticking far out like a spoon", "no extra hands, no third arm", "no gaping anus, no penetration beyond the tongue"],
      stellungen: [
        { id: "rim_vier", label: "Er auf allen vieren, sie kniet hinter ihm", orte: LIEG, text: "he on all fours, chest lowered, back arched down, she kneels behind him between his calves, both hands pulling his cheeks wide apart, her face between them, eyes closed, hair falling forward", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben"], depthDefault: 2, neg: ["no penetration", "no hands of his in frame"] },
        { id: "rim_ruecken", label: "Er auf dem Rücken, Becken hoch, Beine über ihren Schultern", orte: LIEG, text: "he lies on his back, hips lifted, both knees pulled up over her shoulders, she kneels between his legs bent forward, one hand spreading him, his cock resting soft on his belly", haende: 0, axes: ["pov_ruecken", "pov_low", "seitlich", "seitlich_tief", "oben"], depthDefault: 2, neg: ["no raised hips without support", "no feet in frame"] },
        { id: "rim_wand", label: "Er steht vorgebeugt an der Wand, sie kniet hinter ihm", orte: WAND, text: "he stands bent forward, forehead and one palm against the wall, legs apart, she kneels behind him, both hands on his cheeks, his cock hanging down", haende: 1, axes: ["seitlich", "seitlich_tief", "hinten_tief", "pov_ueber"], depthDefault: 2, neg: ["no straight standing legs", "no wall without contact"] },
        { id: "rim_bauch", label: "Er auf dem Bauch, sie liegt seitlich über ihm", orte: LIEG, text: "he lies flat on his stomach, face turned to the side, one arm folded under his head, she lies half over him from the side, elbow propped, one hand lifting his cheek, her hair falling on his back", haende: 0, axes: ["pov_ueber", "seitlich", "oben", "seitlich_tief"], depthDefault: 1, neg: ["no lifting the whole hip off the surface", "no second person"] },
        { id: "rim_kante", label: "Er sitzt auf der Kante, sie kniet auf dem Boden", orte: KANTE, text: "he sits on the edge leaning back on one straight arm, legs spread wide, she kneels on the floor between his knees, head low, one hand on his thigh, his cock hanging between his legs", haende: 1, axes: ["seitlich", "seitlich_tief", "vorn_tief", "pov"], depthDefault: 1, neg: ["no straight back", "no feet dangling"] },
        { id: "rim_macro", label: "Makro, Zunge am Anus", orte: LIEG, text: "tight close-up on his anus and her tongue, cheeks held apart by her fingers, her chin and upper lip in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief"], depthDefault: 2, neg: ["no full bodies", "no face above the nose", "no blur"] },
      ],
    },
  },
};
