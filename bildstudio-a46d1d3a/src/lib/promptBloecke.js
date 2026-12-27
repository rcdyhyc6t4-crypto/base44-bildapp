// promptBloecke.js

export const GRENZE = 1000;
export const NEG_MAX = 600;

export const ART_ORDER = [
  "solo", "fingern", "dildo", "lecken", "oral", "anal", "reiten",
  "stehen_bett", "hand", "brueste", "schenkel", "zwei_maenner", "anal_ihn",
];

export const BLOECKE = [
  { key: "refs", nr: 1, label: "Wer ist im Bild", hilfe: "Zuerst die Personen. Sie bestimmen, welche Handlungen überhaupt zur Auswahl stehen. Wechselst du sie, fällt alles darunter weg, was nicht mehr passt." },
  { key: "art", nr: 2, label: "Was passiert", hilfe: "Die Spielart bestimmt Werkzeug, Tiefe, Ort und Haltung. Alles darunter richtet sich danach." },
  { key: "werkzeug", nr: 3, label: "Womit", hilfe: "Nur wenn die Handlung Werkzeuge hat. Jedes Werkzeug bringt eigene Tiefen und ein eigenes Negativ mit." },
  { key: "tiefe", nr: 4, label: "Wie tief", hilfe: "Steht als Geometrie im Prompt und am Ende noch einmal als harte Vorgabe. Die Haltungen behaupten selbst keine Tiefe mehr." },
  { key: "ort", nr: 5, label: "Wo genau", hilfe: "Der Ort ist eine konkrete Position, kein Raum. Er filtert Haltungen und Quellen, nicht umgekehrt." },
  { key: "stellung", nr: 6, label: "Haltung", hilfe: "Nur Lagen, in denen beide an diesem Ort Platz haben. Die Lage, nicht der Kontakt." },
  { key: "quelle", nr: 7, label: "Wie wird aufgenommen", hilfe: "Aus der Hand oder aus der Ferne. Aus der Ferne heißt: niemand hält, niemand ist im Bild, die Kamera steht auf Abstand." },
  { key: "kamera", nr: 8, label: "Kamerawinkel", hilfe: "Nur Winkel, die zu Haltung und Quelle passen. Von der Totale bis dicht am Kontakt." },
  { key: "position", nr: 9, label: "Deine Position", hilfe: "Nur bei einer POV-Kamera: neben ihr, vor ihr, vor dem Bett oder hinter ihr." },
  { key: "anschnitt", nr: 10, label: "Anschnitt", hilfe: "Wie viel vom Körper im Bild ist. „Ganzer Körper“ zeigt die ganze Szene mit Raum." },
  { key: "neben", nr: 11, label: "Freie Hand", hilfe: "Was die freie Hand tut. Bei zwei belegten Händen bleibt keine." },
  { key: "fesseln", nr: 12, label: "Fesseln", hilfe: "Nur was der Ort hergibt. Handfesseln nehmen die POV-Kamera weg, aus der Ferne bleibt sie möglich." },
  { key: "kleidung", nr: 13, label: "Kleidung", hilfe: "Was sie noch anhat. Kommt nach dem Fesseln, weil Fesseln am Körper sitzt." },
  { key: "fluessig", nr: 14, label: "Flüssigkeit", hilfe: "Squirt nur, wenn die Vulva im Bild ist. Sperma nur, wenn ein Penis im Spiel ist." },
  { key: "menge", nr: 15, label: "Menge", hilfe: "Nur wenn es Flüssigkeit gibt. Standard ist wenig." },
  { key: "aufnahme", nr: 16, label: "Aufnahme", hilfe: "Heimlich heißt: sie merkt nichts, schief, zu eng, Rauschen. „Erwischt“ braucht ihr Gesicht im Bild." },
  { key: "blick", nr: 17, label: "Ihr Blick", hilfe: "In die Kamera nur, wenn sie nicht heimlich fotografiert wird und ihr Gesicht im Bild ist." },
  { key: "ausdruck", nr: 18, label: "Ausdruck", hilfe: "Nur bei erwischt." },
  { key: "look", nr: 19, label: "Licht", hilfe: "Handyoptik. Kein Blitz, wenn Flüssigkeit im Bild ist." },
  { key: "focus", nr: 20, label: "Schärfe", hilfe: "Worauf die Kamera scharf stellt. Gesicht nur, wenn es im Bild ist." },
  { key: "zusatz", nr: 21, label: "Zusatz", hilfe: "Freitext, wird wörtlich ans Ende gehängt." },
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

  "du filmst": "you yourself, in your own hand",
  "sie filmt": "her",
  "Dritter filmt": "a third person",
  "aus der Ferne": "nobody, the phone left standing at a distance",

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

export const ENG = [
  "Fahrersitz", "Beifahrersitz", "Rückbank", "Kofferraum", "Aufzug", "Dusche", "Umkleide",
];

export const OHNE_FERN = ["Dusche", "Aufzug"];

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
];

export const NEGFERN = [
  "no hand holding the phone",
  "no arm in frame",
  "no selfie angle",
  "no phone in the frame",
];

// Gilt bei jeder Stufe, in der der Schaft drin ist.
export const NEGPENIS = [
  "no shaft lying flat on his belly",
  "no glans resting against her outside",
  "no air gap between his pelvis and her body",
  "no hovering above her",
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

// ---------- Kameras ----------

export const CAMS = {
  vorn: { label: "Vorn, Kontakt mittig", winkel: "camera in front at hip height, contact centred", solo: "camera in front at hip height, contact centred" },
  vorn_tief: { label: "Vorn tief, Kontakt von unten", winkel: "camera in front near the floor, pointing up at the contact", solo: "camera in front near the floor, pointing up at the contact" },
  seitlich: { label: "Seitlich, Kontakt im Profil", winkel: "camera at hip height from the side, contact in profile", solo: "camera at hip height from the side, contact in profile" },
  seitlich_tief: { label: "Seitlich tief, Kontakt auf Augenhöhe", winkel: "camera low at the side at contact height, pointing slightly up", solo: "camera low at the side at contact height, pointing slightly up" },
  hinten: { label: "Hinten, Blick über das Becken", winkel: "camera behind at hip height, looking forward over the lower back", solo: "camera behind at hip height, looking forward over the lower back" },
  hinten_tief: { label: "Hinten tief, unter dem Steiß", winkel: "camera low behind, pointing forward and up under the tailbone", solo: "camera low behind, pointing forward and up under the tailbone" },
  oben: { label: "Oben, Kontakt von schräg oben", winkel: "camera above at shoulder height, tilted down at the contact", solo: "camera above at shoulder height, tilted down at the contact" },
  unten: { label: "Unten, Kontakt von der Matte", winkel: "camera on the floor pointing straight up at the contact", solo: "camera on the floor pointing straight up at the contact" },
  macro: { label: "Makro am Kontakt", winkel: "tight close-up, only the contact point and a hand width around it", solo: "tight close-up, only the contact point and a hand width around it" },

  pov: { label: "POV auf Augenhöhe, zu ihr gedreht", winkel: "phone in his own hand at his own eye level, lens turned to her along his line of sight, his forearm and thumb edge along the lower edge of the frame, his own body only as a dark edge", solo: "phone held just outside the frame at eye level, lens along the line of sight to her, the near forearm along the lower edge" },
  pov_low: { label: "POV tief neben deiner Hüfte, nach oben", winkel: "phone in his own hand low beside his hip, lens tilted up along his own body, his belly and thigh foreshortened in the lower third", solo: "phone held low just outside the frame beside the hip, lens tilted up along her body, the near thigh in the lower third" },
  pov_ruecken: { label: "POV über deinen Bauch nach unten", winkel: "phone in his own hand held above his stomach, lens tilted down along his own chest and belly, his belly and the edge of his chest filling the lower third, her body beyond his belly heavily foreshortened, her pelvis sitting on his base", solo: "phone held above the stomach just outside the frame, lens tilted down along the body, the belly filling the lower third" },
  pov_ueber: { label: "POV über deine Schulter", winkel: "phone held behind his own shoulder, tilted down over his back, his shoulder and upper arm along the lower edge", solo: "phone held behind the shoulder just outside the frame, tilted down over the back, the near shoulder along the edge" },
  pov_seitlich: { label: "POV seitlich an deiner Hüfte vorbei", winkel: "phone in his own hand beside his own flank at hip height, lens across his hip towards her, his hip and the top of his thigh along the near edge", solo: "phone held beside the flank at hip height just outside the frame, lens across the hip, the hip edge in the foreground" },
  pov_senkrecht: { label: "POV senkrecht von der Brust nach unten", winkel: "phone in his own hand directly above his own chest, lens pointing straight down his body, his chest, belly and both thighs radiating into the frame", solo: "phone held directly above the chest just outside the frame, lens straight down the body, belly and thighs radiating outwards" },
  pov_zwischen: { label: "POV zwischen deinen Beinen durch", winkel: "phone in his own hand between his own legs, lens running along his body towards the contact, both knees as dark edges left and right", solo: "phone held between the legs just outside the frame, lens running along the body to the contact, both knees as dark edges" },
  pov_knie: { label: "POV auf Kniehöhe, nach oben", winkel: "phone in his own hand at knee height, lens tilted up at her, his knee and shin along the lower edge", solo: "phone held at knee height just outside the frame, lens tilted up at her, the near knee along the lower edge" },
  pov_nah: { label: "POV dicht am Kontakt, Hand im Bild", winkel: "phone in his own hand very close to the contact, his fingers and knuckles along the edge of the frame, wide angle distortion at the corners", solo: "phone very close to the contact, the near fingers along the edge of the frame, wide angle distortion at the corners" },
  pov_arm: { label: "POV mit ausgestrecktem Arm, Kontakt am Rand", winkel: "phone at arm's length to his side, whole scene wider, the contact off centre, his arm visible as a line into the frame", solo: "phone at arm's length to the side, wider framing, the contact off centre" },

  cam_third: { label: "Dritter, aus der Hand auf Brusthöhe", winkel: "held by a third person at chest height, slightly off-axis, the filmer's hands not in frame", solo: "held by a third person at chest height, slightly off-axis, the filmer's hands not in frame" },
  cam_third_low: { label: "Dritter, tief gehalten", winkel: "held by a third person low near the floor, pointing up, slightly tilted", solo: "held by a third person low near the floor, pointing up, slightly tilted" },
  cam_third_hoch: { label: "Dritter, von oben stehend", winkel: "held by a third person standing above, pointing down at the scene, the floor and bodies steeply foreshortened", solo: "held by a third person standing above, pointing down, steep foreshortening" },
  cam_third_seitlich: { label: "Dritter, seitlich auf Hüfthöhe", winkel: "held by a third person at hip height from the side, contact in profile, the room behind readable", solo: "held by a third person at hip height from the side, contact in profile" },
  cam_third_hinten: { label: "Dritter, von hinten", winkel: "held by a third person behind at hip height, looking forward over the near body", solo: "held by a third person behind at hip height, looking forward" },
  cam_third_nah: { label: "Dritter, dicht am Kontakt", winkel: "held by a third person close to the contact, the contact filling the frame, room only as a blur", solo: "held by a third person close to the contact, the contact filling the frame" },

  sie_vorn: { label: "Sie filmt von vorn, Kontakt mittig", winkel: "phone in her own hand in front of her at chest height, lens back at the contact, her forearm along the lower edge", solo: "phone in her own hand in front of her at chest height, lens back at herself, her forearm along the lower edge" },
  sie_vorn_tief: { label: "Sie filmt von vorn, tief", winkel: "phone in her own hand low in front of her, lens tilted up at the contact, her forearm and wrist in the lower edge", solo: "phone in her own hand low in front of her, lens tilted up at herself, her forearm in the lower edge" },
  sie_seitlich: { label: "Sie filmt seitlich", winkel: "phone in her own hand out to the side at chest height, lens across at the contact, her upper arm along the edge", solo: "phone in her own hand out to the side, lens across at herself, her upper arm along the edge" },
  sie_seitlich_tief: { label: "Sie filmt seitlich tief", winkel: "phone in her own hand low out to the side at contact height, pointing slightly up, her arm along the lower edge", solo: "phone in her own hand low out to the side, pointing slightly up, her arm along the lower edge" },
  sie_oben: { label: "Sie filmt von oben", winkel: "phone in her own hand above her own chest, lens down along her body at the contact", solo: "phone in her own hand above her chest, lens down along her own body" },
  sie_hinten: { label: "Sie filmt von hinten", winkel: "phone in her own hand behind her own hip, lens forward at the contact, her lower back along the lower edge", solo: "phone in her own hand behind her hip, lens forward at the contact" },
  sie_hinten_tief: { label: "Sie filmt von hinten tief", winkel: "phone in her own hand low behind her, pointing forward and up, her thigh along the edge", solo: "phone in her own hand low behind her, pointing forward and up, her thigh along the edge" },
  sie_arm: { label: "Sie filmt mit ausgestrecktem Arm", winkel: "phone in her own hand at arm's length away from her, wider framing, the contact small in the middle", solo: "phone in her own hand at arm's length, wider framing, her body small in the middle" },
  sie_nah: { label: "Sie filmt dicht am Kontakt", winkel: "phone in her own hand right beside the contact, her fingers along the edge, wide angle distortion", solo: "phone in her own hand right beside the contact, her fingers along the edge" },

  fern_totale: { label: "Totale aus der Ferne, ganze Szene mit Raum", fern: "phone left standing three to four steps away, the whole scene inside the frame including the room around it, both bodies complete from head to feet, nobody holding it" },
  fern_weit_tief: { label: "Weit weg am Boden, von unten", fern: "phone left standing on the floor far away, pointing slightly up, the whole scene inside the frame, nobody holding it" },
  fern_halb: { label: "Aus der Ferne auf Hüfthöhe", fern: "phone left standing a step away on a surface at hip height, the contact centred, both bodies in frame, nobody holding it" },
  fern_vorn: { label: "Aus der Ferne von vorn", fern: "phone left standing in front of them a step away, looking back at the scene, nobody holding it" },
  fern_hinten: { label: "Aus der Ferne von hinten", fern: "phone left standing behind them a step away, looking forward over the near body, nobody holding it" },
  fern_hoch: { label: "Erhöht von oben, Übersicht", fern: "phone left standing up on a shelf or ledge above them, looking down over the whole scene, nobody holding it" },
  fern_schief: { label: "Aus der Ferne, schief aufgestellt", fern: "phone left standing propped and tilted on a surface, the frame slightly crooked, nobody holding it" },
  fern_nah: { label: "Aus der Ferne dicht am Kontakt", fern: "phone left standing right beside the contact on the same surface, close, nobody holding it" },
  fern_handy: { label: "Aus der Ferne, Handy selbst im Bild", fern: "phone left standing a step away, the phone itself small in the lower corner of the frame, nobody holding it" },
};

export const SELF_CAMERAS = [
  "pov", "pov_low", "pov_ruecken", "pov_ueber", "pov_seitlich",
  "pov_senkrecht", "pov_zwischen", "pov_knie", "pov_nah", "pov_arm",
];

export const THIRD_CAMERAS = [
  "cam_third", "cam_third_low", "cam_third_hoch",
  "cam_third_seitlich", "cam_third_hinten", "cam_third_nah",
];

export const HER_CAMERAS = [
  "vorn", "vorn_tief", "seitlich", "seitlich_tief", "oben",
  "sie_vorn", "sie_vorn_tief", "sie_seitlich", "sie_seitlich_tief",
  "sie_oben", "sie_hinten", "sie_hinten_tief", "sie_arm", "sie_nah",
];

export const FERN_CAMERAS = [
  "fern_totale", "fern_weit_tief", "fern_halb", "fern_vorn",
  "fern_hinten", "fern_hoch", "fern_schief", "fern_nah", "fern_handy",
];

export const WEIT_FERN = ["fern_totale", "fern_weit_tief", "fern_hoch"];

export const NAH_CAMS = [
  "macro", "pov_nah", "sie_nah", "cam_third_nah", "fern_nah",
  "seitlich_tief", "vorn_tief", "hinten_tief", "pov_ruecken", "pov_low",
];

export const WEIT_CAMS = [
  "pov_arm", "sie_arm", "cam_third_hoch", "oben",
  "fern_totale", "fern_weit_tief", "fern_hoch",
];

export const VON_OBEN = ["oben", "cam_third_hoch", "fern_hoch"];

export const POV_ACHSEN = SELF_CAMERAS;
export const POV_AUS = [];

export const QUELLEN = ["du filmst", "sie filmt", "Dritter filmt", "aus der Ferne"];

export const SOURCE_CAMERAS = [SELF_CAMERAS, HER_CAMERAS, THIRD_CAMERAS, FERN_CAMERAS];

export const STELLUNGEN = ["liegen", "sitzen", "kanten", "wand", "stehen"];

export const REFS = [
  "nur sie", "sie und er", "sie und zwei Männer", "nur er", "sie, er nicht im Bild",
];

export const FOCUS = ["ganz", "Gesicht", "Oberkörper", "Hände", "Vulva", "Anus", "Penis", "Füße"];
export const SCHAERFE = ["Kontakt und Gesicht", "Kontakt", "Gesicht", "Körper", "alles"];
export const LOOKS = ["Tageslicht", "Abendlicht", "Kunstlicht", "Kerze", "Dämmerung", "Blitz"];

export const ANSCHNITT = [
  { id: "ganz", label: "ganzer Körper, ganze Szene", text: "", neg: [] },
  {
    id: "oberkoerper", label: "Oberkörper und Kopf",
    text: "framed from the waist up, her face and chest fill the frame",
    neg: ["no legs in frame", "no full bodies"],
  },
  {
    id: "unterkoerper", label: "nur Unterkörper",
    text: "framed only from the navel down to the thighs, his chest and head cropped out, her face still inside the frame below the shaft",
    neg: ["no chest in frame", "no head of his in frame", "no wide room view", "no full bodies"],
  },
  {
    id: "kontakt", label: "nur Kontakt",
    text: "framed only on the contact point and a hand width around it, nothing else",
    neg: ["no full bodies", "no faces above the nose", "no wide room view"],
  },
  {
    id: "gesicht", label: "nur ihr Gesicht",
    text: "framed only on her face and the shaft at her lips, the body cropped off",
    neg: ["no bodies below the shoulders", "no wide room view"],
  },
];

export const BLICK = [
  { id: "kamera", label: "in die Kamera", text: "her eyes straight to the lens", neg: ["no eyes closed", "no looking away"] },
  { id: "ihm", label: "zu dir hoch", text: "her eyes up at him", neg: ["no eyes to the lens"] },
  { id: "selbst", label: "an sich selbst", text: "her eyes down on herself, watching", neg: ["no eyes to the lens"] },
  { id: "zu", label: "Augen zu", text: "her eyes shut", neg: ["no open eyes"] },
  { id: "weg", label: "abgewandt", text: "her face turned away, eyes off the camera", neg: ["no eyes to the lens"] },
];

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
  "einer vorn, einer hinten", "beide blasen, einer bläst, einer fickt", "doppelt in sie",
];

export const LEER = {
  refs: null, art: null, werkzeug: null, tiefe: null, ort: null, stellung: null,
  kamera: null, position: null, anschnitt: null, neben: null, fesseln: null,
  kleidung: null, fluessig: null, menge: null, aufnahme: null, blick: null,
  ausdruck: null, look: null, focus: null, zusatz: "", quelle: 0,
};

// ---------- Tiefen ----------
// Kein "liegt flach an" — die Geometrie muss in jeder Lage stimmen.

export const D_PENIS = [
  ["Eichel", "penis_eichel",
   "his glans only just touches {Z}, the rest of his shaft outside and fully visible",
   "only the glans makes contact, nothing swallowed",
   "no shaft inside her, no gap between glans and her body"],
  ["halb", "penis_halb",
   "his glans and the front half of his shaft are inside {Z}, the base and the rest of the shaft still outside and visible",
   "half the length swallowed, the base still outside and visible",
   "no upright shaft standing out of her, no air gap between her pelvis and his"],
  ["ganz", "penis_ganz",
   "his whole shaft is inside {Z}, nothing of the shaft shows between the bodies, only his base and his scrotum stay outside",
   "full length in, flesh against flesh, no shaft visible",
   "no shaft lying on his belly, no glans resting outside, no gap between the bodies"],
  ["bis zum Anschlag", "penis_anschlag",
   "his whole shaft is inside {Z} and pressed in, her flesh dents around his base, nothing of the shaft shows between the bodies",
   "full length plus pressure, skin bunched, no shaft visible",
   "no shaft lying on his belly, no glans resting outside, no floating pelvis"],
];

export const D_FINGER = [
  ["Spitze", "finger_spitze", "fingertip only at {Z}", "tip denting the entrance, nothing inside", "no penetration beyond the first joint"],
  ["ein Finger", "finger_eins", "one finger inside {Z} up to the knuckle", "one finger, knuckle at the entrance", "no second finger"],
  ["zwei Finger", "finger_zwei", "two fingers inside {Z}, slightly spread", "two fingers, opening stretched around them", "no third finger, no fist"],
  ["tief", "finger_tief", "two fingers pushed deep into {Z}, palm against her", "fingers fully in, palm contact", "no fist, no thumb"],
];

export const D_DILDO = [
  ["Spitze", "dildo_spitze", "rounded tip only at {Z}, the base and the hand outside", "tip touching, toy mostly outside", "no dildo turned around"],
  ["ein Drittel", "dildo_drittel", "first third inside {Z}, the base still in the hand outside", "one third in, shaft still long outside", "no base inside"],
  ["halb", "dildo_halb", "half the toy inside {Z}, the hand at the base outside", "half length in, hand visible at the base", "no whole toy inside"],
  ["ganz", "dildo_ganz", "toy almost fully inside {Z}, only the base and the hand outside", "full length in, base at the rim", "no suction cup inside her"],
];

export const D_ZUNGE = [
  ["Spitze", "zunge_spitze", "only the tip of her tongue touches {Z}", "tip contact, tongue otherwise visible", "no tongue inside"],
  ["flach", "zunge_flach", "flat tongue wide over {Z}, lips on her skin", "whole tongue surface, no tip-only contact", "no pointed tongue"],
  ["eingedrückt", "zunge_drueck", "tongue pressed a few millimetres into {Z}, rim dented", "slight stretch, still shallow", "no deep penetration"],
  ["tief", "zunge_tief", "tongue inside {Z} up to the middle, nose on her skin", "tongue partly inside, rim closed around it", "no whole tongue inside"],
];

export const D_ORAL = [
  ["Eichel", "oral_eichel", "only the glans between her lips, the shaft outside", "glans inside, shaft outside", "no deeper"],
  ["halb", "oral_halb", "half the shaft in her mouth, the hand at the base", "half length in, lips mid-shaft", "no full length"],
  ["ganz", "oral_ganz", "whole shaft in her mouth, her nose at his pelvis", "full length in, lips at the base", "no gap, no shaft visible"],
  ["tief in den Hals", "oral_hals", "shaft pushed past her lips into her throat, her chin pressed to his scrotum", "deep, throat visibly stretched", "no gagging face, no pulled back head"],
];

export const D_HAND = [
  ["locker", "hand_locker", "loose fist around the shaft, the glans clear above it", "fingers barely closed", "no tight grip"],
  ["fest", "hand_fest", "firm fist, skin slightly bunched in front of it", "tight grip, foreskin pushed forward", "no loose fingers"],
  ["schnell", "hand_schnell", "fast motion, the hand blurred on the shaft", "motion blur only on the hand", "no sharp hand"],
  ["Kante", "hand_kante", "palm edge pressed under the glans", "pressure point under the corona", "no full fist"],
];

export const D_BRUST = [
  ["dazwischen", "brust_dazwischen", "shaft between her breasts, the glans above them", "shaft hidden, glans out", "no deeper"],
  ["gedrückt", "brust_gedrueckt", "breasts pressed together around the shaft, skin dented", "tight, glans just at her chin", "no loose breasts"],
  ["tief", "brust_tief", "shaft pushed up to her chin, breasts squeezed hard", "deep between the breasts, glans at her lips", "no gap, no shaft visible"],
];

export const D_SCHENKEL = [
  ["dazwischen", "schenkel_dazwischen", "shaft between her closed thighs, the glans in front of them", "shaft hidden, glans out", "no penetration"],
  ["gedrückt", "schenkel_gedrueckt", "thighs pressed together, shaft squeezed between them", "tight, skin dented", "no loose legs"],
  ["bis zum Anschlag", "schenkel_anschlag", "pushed fully through, the glans far in front of her thighs", "full length through, base at her back", "no shaft visible"],
];

export const D_FINGER_HIM = [
  ["Spitze", "him_finger_spitze", "fingertip at {Z}, rim barely dented", "tip contact only", "no penetration beyond the joint"],
  ["ein Finger", "him_finger_eins", "one finger inside {Z} up to the knuckle", "one finger, knuckle at the rim", "no second finger"],
  ["zwei Finger", "him_finger_zwei", "two fingers inside {Z}, slightly spread", "opening stretched around two fingers", "no third finger"],
  ["tief", "him_finger_tief", "two fingers deep in {Z}, palm on his cheek", "fingers fully in, palm contact", "no fist"],
];

export const D_DILDO_HIM = [
  ["Spitze", "him_dildo_spitze", "rounded tip only at {Z}, suction cup pointing away", "tip touching, toy outside", "no dildo turned around"],
  ["ein Drittel", "him_dildo_drittel", "first third inside {Z}, base in her fist outside", "one third in, shaft long outside", "no base inside"],
  ["halb", "him_dildo_halb", "half the toy inside {Z}, rest in her fist", "half length in, hand at the base", "no whole toy inside"],
  ["ganz", "him_dildo_ganz", "toy almost fully in {Z}, only the base outside", "full length in, base at the rim", "no suction cup inside"],
];

export const D_STRAP = [
  ["Spitze", "strap_spitze", "tip of the strap-on at {Z}, harness on her hips", "tip touching, toy mostly outside", "no harness floating"],
  ["halb", "strap_halb", "half the strap-on inside {Z}, base at her pelvis", "half length in, base against her", "no gap between base and pelvis"],
  ["ganz", "strap_ganz", "strap-on fully inside {Z}, their pelvises touching", "full length in, no shaft visible", "no gap, no shaft showing"],
  ["bis zum Anschlag", "strap_anschlag", "full length plus pressure, his flesh dented by her pelvis", "pelvis pressed in, skin bunched", "no air gap"],
];

export const D_ZUNGE_HIM = [
  ["Zungenspitze am Anus", "zunge_spitze", "only the very tip of her tongue touches {Z}, chin and lips still off his skin", "the tongue is fully visible and only the tip makes contact", "no tongue pushed in, no open mouth, no wide wet licking"],
  ["Zunge flach darüber", "zunge_flach", "her tongue lies flat and wide across {Z}, lips resting on his skin", "flat tongue, no tip-only contact, whole surface of the tongue visible", "no pointed tongue, no penetration"],
  ["Zunge leicht eingedrückt", "zunge_drueck", "her tongue presses a few millimetres into {Z}, the rim visibly dented around it", "the sphincter slightly stretched by the tongue, still shallow", "no deep penetration, no gaping, no finger"],
  ["Zunge tief", "zunge_tief", "her tongue pushes into {Z} up to the middle, the anus closes around it, her nose pressed flat to his skin", "at most a third of her tongue length is inside, the rim wraps it", "no whole tongue disappearing, no finger inside"],
  ["Zunge und Finger", "zunge_finger", "her tongue on {Z} while one lubricated index finger works beside it", "finger and tongue both visible at the rim, the opening fully filled by them", "no second finger, no fist, no strap"],
];

// ---------- Handlungen ----------

const D_NAH = ["pov_nah", "pov_arm"];
const DRITT = ["cam_third", "cam_third_low", "cam_third_hoch", "cam_third_seitlich", "cam_third_hinten", "cam_third_nah"];
const SIE = ["sie_vorn", "sie_oben", "sie_arm", "sie_nah"];
const SIE_HINTEN = ["sie_hinten", "sie_hinten_tief", "sie_seitlich", "sie_arm"];

export const ART = {
  solo: {
    label: "Selbstbefriedigung",
    personen: [0, 4],
    braucht: ["sie"],
    ziel: "her opening",
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_FINGER,
    neg: ["no second person", "no strap-on", "no extra hands"],
    stellungen: [
      { id: "solo_sitz", label: "Sie sitzt, lehnt zurück, Beine gespreizt", orte: [...SITZ, ...BEIFAHRER], text: "she sits leaning back on one arm, legs spread wide, two fingers working between her lips, the other hand on her thigh", haende: 0, axes: ["pov", "pov_low", "pov_seitlich", "pov_knie", ...D_NAH, "vorn", "vorn_tief", "oben", "seitlich", ...DRITT, "sie_oben", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no closed legs"] },
      { id: "solo_liegen", label: "Sie liegt auf dem Rücken, ein Knie angehoben", orte: LIEG, text: "she lies on her back, one knee pulled up and out, the hand working between her legs, head turned away", haende: 0, axes: ["pov", "pov_low", "pov_ruecken", "pov_seitlich", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 2, neg: ["no flat legs"] },
      { id: "solo_wand", label: "Sie steht an der Wand, ein Bein angehoben", orte: WAND, text: "she stands with her back to the wall, one foot lifted onto something, the hand between her legs, head tipped back", haende: 0, axes: ["pov", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "vorn", ...DRITT, "sie_vorn", "sie_seitlich", "sie_nah"], depthDefault: 2, neg: ["no straight legs"] },
      { id: "solo_bauch", label: "Sie liegt auf dem Bauch, Hand darunter", orte: LIEG, text: "she lies on her stomach, hips slightly lifted, the hand pushed under herself, cheek turned to the side", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "oben", "seitlich", ...DRITT, "sie_seitlich", "sie_oben", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no lifting both hips"] },
      { id: "solo_macro", label: "Makro, Finger an der Vulva", orte: [...LIEG, ...SITZ], text: "tight close-up on her vulva and two fingers, the other hand pulling a lip open, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no full body", "no face"] },
    ],
  },

  fingern: {
    label: "Fingern",
    personen: [0, 1, 4],
    braucht: ["sie"],
    ziel: "her opening",
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_FINGER,
    neg: ["no whole hand", "no thumb inside", "no dry fingers"],
    stellungen: [
      { id: "fin_liegen", label: "Sie liegt, du kniest zwischen ihren Beinen", orte: LIEG, text: "she lies on her back, both knees up and open, he kneels between her legs, two fingers working between her lips, thumb on her clit", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no closed knees"] },
      { id: "fin_hinter", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, he kneels behind her and reaches around between her legs with two fingers", haende: 1, axes: ["pov", "pov_ueber", ...D_NAH, "hinten", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight arms"] },
      { id: "fin_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides facing the same way, he behind her, one arm under her head, two fingers between her legs", haende: 1, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, "sie_hinten", "sie_hinten_tief", "sie_arm"], depthDefault: 1, neg: ["no facing each other"] },
      { id: "fin_stehen", label: "Sie steht an der Wand, du hinter ihr", orte: WAND, text: "she stands bent forward against the wall, legs apart, he stands behind and reaches around with two fingers", haende: 1, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "hinten_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight legs"] },
      { id: "fin_auto", label: "Du am Steuer, sie auf dem Beifahrersitz, Beine zu dir", orte: FAHRER, text: "he sits in the driver's seat, she sits on the passenger seat turned towards him with her legs open over the console, he reaches across with two fingers", haende: 1, axes: ["pov", "pov_low", ...D_NAH, "seitlich", "oben", "sie_nah"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "fin_macro", label: "Makro, Finger an ihr", orte: LIEG, text: "tight close-up on her vulva and two fingers, her lips stretched around them, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no full body", "no face"] },
    ],
  },

  dildo: {
    label: "Dildo",
    personen: [0, 1, 4],
    braucht: ["sie"],
    ziel: "her opening",
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_DILDO,
    neg: ["dildo inserted base first", "no suction cup inside her", "no second toy"],
    stellungen: [
      { id: "dil_liegen", label: "Sie liegt, du führst von vorn ein", orte: LIEG, text: "she lies on her back, legs open, he holds the dildo with the rounded tip towards her, base and hand outside", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH, "seitlich", "oben", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no dildo turned around"] },
      { id: "dil_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, he kneels behind her with the rounded tip towards her, his other hand on her hip", haende: 1, axes: ["pov", "pov_ueber", ...D_NAH, "hinten", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no base hidden"] },
      { id: "dil_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both on their sides, he behind her, the dildo held from behind, base in his fist", haende: 1, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, "sie_hinten", "sie_hinten_tief", "sie_arm"], depthDefault: 2, neg: ["no facing each other"] },
      { id: "dil_sie_selbst", label: "Sie führt selbst, du filmst", orte: [...LIEG, ...SITZ], text: "she lies or sits with her legs open and guides the dildo herself, base in her own fist", haende: 0, axes: ["pov", "pov_ruecken", "pov_senkrecht", "pov_knie", ...D_NAH, "vorn", "oben", "seitlich", ...DRITT, "sie_oben", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no second pair of hands"] },
      { id: "dil_auto", label: "Du am Steuer, sie auf dem Beifahrersitz, du führst", orte: FAHRER, text: "he sits in the driver's seat, she sits on the passenger seat with her legs open towards him, he reaches over with the dildo, tip towards her", haende: 1, axes: ["pov", "pov_low", ...D_NAH, "seitlich", "oben", "sie_nah"], depthDefault: 2, neg: ["no full bodies, only from the hips up"] },
      { id: "dil_macro", label: "Makro, Dildo an ihr", orte: LIEG, text: "tight close-up on her opening around the dildo shaft, his fingers at the base, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no base first", "no full body"] },
    ],
  },

  lecken: {
    label: "Lecken",
    personen: [0, 1, 4],
    braucht: ["sie"],
    ziel: "her vulva",
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_ZUNGE,
    neg: ["no nose in her", "no closed mouth"],
    stellungen: [
      { id: "leck_liegen", label: "Sie liegt, du liegst zwischen ihren Beinen", orte: LIEG, text: "she lies on her back, both knees over his shoulders, he lies between her legs, mouth on her vulva", haende: 0, axes: ["pov_low", "pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no flat legs"] },
      { id: "leck_kante", label: "Sie sitzt auf der Kante, du kniest davor", orte: KANTE, text: "she sits on the edge leaning back on both hands, legs wide, he kneels in front of the edge, mouth on her", haende: 0, axes: ["pov_low", "pov", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no straight back"] },
      { id: "leck_stehen", label: "Sie steht an der Wand, ein Bein auf deiner Schulter", orte: WAND, text: "she stands with one foot on his shoulder, back against the wall, he kneels in front of her, mouth on her", haende: 1, axes: ["pov_low", "pov", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, "sie_vorn", "sie_seitlich", "sie_arm", "sie_nah"], depthDefault: 1, neg: ["no both feet on the floor"] },
      { id: "leck_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, he kneels behind her, both hands on her cheeks, mouth from behind", haende: 1, axes: ["pov", "pov_ueber", ...D_NAH, "hinten_tief", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no straight arms"] },
      { id: "leck_macro", label: "Makro, Zunge an ihr", orte: LIEG, text: "tight close-up on her vulva and his tongue, lips and chin in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 1, neg: ["no full body", "no eyes"] },
    ],
  },

  oral: {
    label: "Blasen",
    personen: [0, 1, 4],
    braucht: ["sie", "er"],
    ziel: "her lips",
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_ORAL,
    neg: ["no teeth visible", "no hand covering the glans"],
    stellungen: [
      { id: "oral_knien", label: "Sie kniet vor dir, du stehst", orte: STEHT, text: "he stands, she kneels in front of him, hands on his thighs, her lips on his shaft", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, "sie_vorn", "sie_seitlich", "sie_arm", "sie_nah"], depthDefault: 1, neg: ["no straight back of hers"] },
      { id: "oral_du_liegst", label: "Du liegst, sie liegt seitlich neben dir", orte: LIEG, text: "he lies on his back, she lies beside him propped on one elbow, her head turned to his hip, her lips on his shaft", haende: 0, axes: ["pov", "pov_ueber", "pov_seitlich", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no kneeling"] },
      { id: "oral_du_liegst_vorn", label: "Du liegst, sie kniet zwischen deinen Beinen", orte: LIEG, text: "he lies on his back, she kneels between his legs bent over him, her hair falling on his thigh, her lips on his shaft", haende: 0, axes: ["pov_ruecken", "pov_low", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no sitting up"] },
      { id: "oral_sie_liegt", label: "Sie liegt mit dem Kopf über die Kante, du stehst davor", orte: KANTE, text: "she lies on her back with her head over the edge, he stands in front of the edge and pushes down into her mouth from above", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "seitlich_tief", ...DRITT, "sie_oben", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no head resting flat"] },
      { id: "oral_auto_fahrer", label: "Du am Steuer, sie beugt sich vom Beifahrersitz herüber", orte: FAHRER, text: "he sits in the driver's seat, she leans over from the passenger seat with her upper body in his lap, her lips on his shaft, one hand on his thigh", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "oben", "sie_nah"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "oral_auto_beifahrer", label: "Du auf dem Beifahrersitz, sie kniet im Fußraum", orte: BEIFAHRER, text: "he sits on the passenger seat with the backrest tilted, she kneels in the footwell in front of him, her lips on his shaft, hands on his thighs", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "oben", "sie_nah"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "oral_macro", label: "Makro, Mund am Schaft", orte: [...LIEG, ...STEHT], text: "tight close-up on her lips around the shaft, her fingers at the base, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 1, neg: ["no full body", "no eyes"] },
    ],
  },

  anal: {
    label: "Anal bei ihr",
    personen: [1, 3],
    braucht: ["sie", "er"],
    ziel: "her anus",
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_PENIS,
    neg: ["no second opening used", "no dry rim", "no upright shaft outside her"],
    stellungen: [
      { id: "an_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: LIEG, text: "she is on all fours, chest low, back arched, he kneels behind her with his pelvis against her cheeks, one hand spreading her", haende: 1, axes: ["pov", "pov_ueber", ...D_NAH, "hinten", "hinten_tief", "seitlich", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no straight arms"] },
      { id: "an_ruecken", label: "Sie auf dem Rücken, Beine hoch, du über ihr", orte: LIEG, text: "she lies on her back, both knees pulled up to her chest, he kneels over her and lowers his pelvis onto hers", haende: 1, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_zwischen", "pov_knie", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no legs lying flat"] },
      { id: "an_bauch", label: "Sie auf dem Bauch, du liegst auf ihr", orte: LIEG, text: "she lies on her stomach, hips slightly lifted, he lies over her back, chest on her shoulders, his pelvis pressed down on her", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, "sie_hinten", "sie_hinten_tief", "sie_seitlich", "sie_arm"], depthDefault: 1, neg: ["no gap between bodies"] },
      { id: "an_loeffel", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, she in front with the upper knee pulled forward, he behind with his pelvis against her", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, "sie_hinten", "sie_hinten_tief", "sie_arm"], depthDefault: 1, neg: ["no lying on the back"] },
      { id: "an_macro", label: "Makro, Penis am Anus", orte: LIEG, text: "tight close-up on her anus and his glans, lubricant at the rim", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 0, neg: ["no full body"] },
    ],
  },

  reiten: {
    label: "Reiten",
    personen: [1],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no shaft lying on his belly", "no hovering above him", "no air gap between her pelvis and his", "no floating knees", "no dildo look"],
    stellungen: [
      { id: "rei_pov", label: "Du liegst, sie hockt über dir, du filmst über deinen Bauch", orte: LIEG, text: "he lies on his back, she has lowered herself down onto him with her knees wide and leans forward over him, hands on his chest, her pelvis sitting on his, his belly and the underside of his chest in the near foreground, her hips closest to the lens, the shaft disappearing into her, only his base and scrotum visible in the foreground", haende: 0, axes: ["pov_ruecken", "pov_low", "pov_senkrecht", "pov_zwischen", ...D_NAH, ...DRITT, ...SIE], depthDefault: 2, neg: ["no side view", "no upright sitting"] },
      { id: "rei_du_liegst", label: "Du liegst, sie hockt über dir", orte: LIEG, text: "he lies on his back, she has lowered herself down onto him with her knees wide, her pelvis resting on his, hands on his chest", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "oben", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no leaning back"] },
      { id: "rei_du_sitzt", label: "Du sitzt, sie reitet aufrecht auf dir", orte: [...SITZ, ...SITZ_AUTO], text: "he sits leaning back, she sits on him upright with her knees beside his hips, her pelvis down on his, hands on his shoulders", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "vorn", ...DRITT, "sie_vorn", "sie_seitlich", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no lying down"] },
      { id: "rei_rueckwaerts", label: "Du liegst, sie reitet mit dem Rücken zu dir", orte: LIEG, text: "he lies on his back, she has lowered herself down onto him facing away, her pelvis on his, hands on his knees, her back arched", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 2, neg: ["no facing him"] },
      { id: "rei_macro", label: "Makro, Vereinigung", orte: LIEG, text: "tight close-up where he enters her, her hips sitting on him, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  stehen_bett: {
    label: "Sie steht an der Kante",
    personen: [1, 3],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no bent back of hers", "no floating feet", "no shaft lying outside her"],
    stellungen: [
      { id: "st_vorgebeugt", label: "Sie steht vorgebeugt an der Kante, du stehst hinter ihr", orte: KANTE, text: "she stands bent forward with her forearms on the edge, legs apart, he stands behind her with his pelvis against her", haende: 1, axes: ["pov_ueber", "pov", "pov_senkrecht", "pov_knie", ...D_NAH, "hinten", "seitlich", "seitlich_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight legs"] },
      { id: "st_ein_bein", label: "Sie steht seitlich, ein Bein auf der Kante", orte: KANTE, text: "she stands sideways with one knee on the edge, he stands behind her with his pelvis against her", haende: 1, axes: ["pov_ueber", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "hinten", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no both feet down"] },
      { id: "st_du_sitzt", label: "Du sitzt auf der Kante, sie steht mit dem Rücken zu dir", orte: KANTE, text: "he sits on the edge, she stands with her back to him and lowers her pelvis down onto him, hands on his knees", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "vorn", ...DRITT, "sie_vorn", "sie_seitlich", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no lying down"] },
      { id: "st_macro", label: "Makro, an der Kante", orte: KANTE, text: "tight close-up where he enters her from behind, her thighs and his hands in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  hand: {
    label: "Handjob",
    personen: [0, 1, 4],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_HAND,
    neg: ["no second hand on the shaft", "no oil bottle in frame"],
    stellungen: [
      { id: "hand_du_stehst", label: "Du stehst, sie kniet vor dir", orte: STEHT, text: "he stands, she kneels in front of him with her fist on his shaft", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "oben", ...DRITT, "sie_vorn", "sie_seitlich", "sie_arm", "sie_nah"], depthDefault: 1, neg: ["no mouth on him"] },
      { id: "hand_du_liegst", label: "Du liegst, sie sitzt neben deiner Hüfte", orte: LIEG, text: "he lies on his back, she sits beside his hip turned towards him, one hand working his shaft, watching it", haende: 0, axes: ["pov", "pov_ueber", "pov_seitlich", "pov_senkrecht", "pov_knie", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no kneeling"] },
      { id: "hand_beide", label: "Ihr steht, sie greift von hinten um dich", orte: STEHT, text: "he stands, she stands behind him and reaches around with one fist on his shaft, her chest at his back", haende: 0, axes: ["pov_ueber", "pov", "pov_seitlich", ...D_NAH, "seitlich", "vorn", ...DRITT, "sie_vorn", "sie_seitlich", "sie_arm", "sie_nah"], depthDefault: 1, neg: ["no kneeling"] },
      { id: "hand_auto_fahrer", label: "Du am Steuer, sie beugt sich vom Beifahrersitz herüber", orte: FAHRER, text: "he sits in the driver's seat, she leans over from the passenger seat and closes one fist around his shaft, her head beside his shoulder", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "oben", "sie_nah"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "hand_auto_beifahrer", label: "Du auf dem Beifahrersitz, sie kniet im Fußraum", orte: BEIFAHRER, text: "he sits on the passenger seat with the backrest tilted, she kneels in the footwell in front of him with one fist on his shaft", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "oben", "sie_nah"], depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "hand_macro", label: "Makro, Faust am Schaft", orte: [...STEHT, ...LIEG], text: "tight close-up on her fist around the shaft, the glans above it, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 1, neg: ["no full body"] },
    ],
  },

  brueste: {
    label: "Tittenfick",
    personen: [0, 1],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_BRUST,
    neg: ["no shaft fully hidden", "no oil bottle"],
    stellungen: [
      { id: "br_du_liegst", label: "Du liegst, sie kniet über deiner Hüfte", orte: LIEG, text: "he lies on his back, she kneels over his hips and presses her breasts together around his shaft, the glans at her chin", haende: 0, axes: ["pov_ruecken", "pov_low", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no sitting beside"] },
      { id: "br_du_sitzt", label: "Du sitzt, sie kniet zwischen deinen Knien", orte: SITZ, text: "he sits leaning back, she kneels between his knees and takes his shaft between her breasts", haende: 0, axes: ["pov_ruecken", "pov", "pov_senkrecht", ...D_NAH, "seitlich", "vorn_tief", ...DRITT, "sie_vorn", "sie_seitlich", "sie_arm", "sie_nah"], depthDefault: 1, neg: ["no lying down"] },
      { id: "br_macro", label: "Makro, Schaft zwischen den Brüsten", orte: LIEG, text: "tight close-up on his shaft between her pressed breasts, the glans just visible, nothing else", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 1, neg: ["no face above the chin"] },
    ],
  },

  schenkel: {
    label: "Schenkelverkehr",
    personen: [0, 1],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    artig: true,
    depthDefault: 1,
    tiefe: D_SCHENKEL,
    neg: ["no penetration", "no wet look"],
    stellungen: [
      { id: "sc_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: LIEG, text: "both lie on their sides, he behind her, his shaft between her closed thighs, the glans in front of her", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", ...DRITT, "sie_hinten", "sie_hinten_tief", "sie_arm"], depthDefault: 1, neg: ["no open legs"] },
      { id: "sc_du_liegst", label: "Du liegst, sie sitzt auf deinen Schenkeln", orte: LIEG, text: "he lies on his back, she sits astride his thighs with her legs closed, his shaft between them", haende: 0, axes: ["pov_ruecken", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no penetration"] },
      { id: "sc_macro", label: "Makro, Schaft zwischen den Schenkeln", orte: LIEG, text: "tight close-up on the glans pushing out between her closed thighs, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no full body"] },
    ],
  },

  zwei_maenner: {
    label: "Zwei Männer",
    personen: [2],
    braucht: ["sie", "er", "dritter"],
    ziel: "her opening",
    werkzeuge: null,
    artig: true,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no third arm per man", "no identical men", "no shaft lying outside her"],
    stellungen: [
      { id: "zm_doppelt", label: "Sie liegt auf der Seite zwischen zwei Männern", orte: LIEG, text: "she lies on her side between them, one man pressed against her front, the other against her back, all three bodies touching", haende: 0, axes: ["cam_third", "cam_third_low", "cam_third_hoch", "cam_third_seitlich", "cam_third_hinten", "cam_third_nah", "pov", "pov_low", "pov_seitlich", "pov_nah", "pov_arm", "seitlich", "oben", ...SIE], depthDefault: 2, neg: ["no gap between bodies"] },
      { id: "zm_beide_blasen", label: "Sie kniet zwischen zwei stehenden Männern", orte: STEHT, text: "she kneels between two standing men, one shaft in her mouth, the other in her fist", haende: 0, tiefe: D_ORAL, ziel: "her lips", axes: ["cam_third", "cam_third_low", "cam_third_hoch", "cam_third_seitlich", "cam_third_hinten", "cam_third_nah", "pov", "pov_low", "pov_senkrecht", "pov_knie", "pov_nah", "pov_arm", "seitlich", "vorn", ...SIE], depthDefault: 1, neg: ["no kneeling on both knees apart"] },
      { id: "zm_einer_blaest", label: "Einer liegt, sie bläst, der andere kniet hinter ihr", orte: LIEG, text: "one man lies on his back with his shaft at her lips, the other kneels behind her with his pelvis against her", haende: 0, axes: ["cam_third", "cam_third_low", "cam_third_hoch", "cam_third_seitlich", "cam_third_hinten", "cam_third_nah", "pov_ruecken", "pov_senkrecht", "pov_nah", "pov_arm", "seitlich", "oben", ...SIE], depthDefault: 2, neg: ["no empty hands"] },
      { id: "zm_macro", label: "Makro, zwei Männer", orte: LIEG, text: "tight close-up on her stretched around one man while the second waits at her mouth, both glans in frame", haende: 0, axes: ["macro", "cam_third_low", "cam_third_nah", "pov_nah", "sie_nah"], depthDefault: 2, neg: ["no full bodies"] },
    ],
  },

  anal_ihn: {
    label: "Anal beim Mann",
    personen: [1, 3],
    braucht: ["er", "sie"],
    ziel: "his anus",
    werkzeuge: ["finger", "dildo", "strap", "zunge"],

    finger: {
      label: "Finger",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 1,
      tiefe: D_FINGER_HIM,
      neg: ["no whole hand, no fist", "no finger in the wrong opening", "no dry finger, rim must look lubricated", "no extra hands"],
      stellungen: [
        { id: "af_vier", label: "Er auf allen vieren, sie kniet hinter ihm", orte: LIEG, text: "he on all fours, chest low, back arched, she kneels behind him, one hand on his hip, the other with the lubricated index finger at his anus, his cock hanging", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no thumb"] },
        { id: "af_ruecken", label: "Er auf dem Rücken, Bein angehoben, sie kniet neben ihm", orte: LIEG, text: "he lies on his back, one knee pulled up and held open by her, hips slightly raised, she kneels beside his hip turned towards him, one finger working him, his cock soft on his belly", haende: 0, axes: ["pov", "pov_ueber", "pov_seitlich", "pov_senkrecht", ...D_NAH, "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE], depthDefault: 1, neg: ["no second hand on his cock", "no flat hips"] },
        { id: "af_bauch", label: "Er auf dem Bauch, sie liegt seitlich über ihm", orte: LIEG, text: "he lies on his stomach, cheek turned to the side, she lies half over him from the side, one hand lifting his cheek, the other reaching between his cheeks", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, "sie_seitlich", "sie_oben", "sie_arm", "sie_nah"], depthDefault: 1, neg: ["no lifting both hips off the surface"] },
        { id: "af_wand", label: "Er steht vorgebeugt an der Wand, sie steht hinter ihm", orte: WAND, text: "he stands bent forward, one palm on the wall, legs apart, she stands behind him and reaches around with one lubricated finger, her chest at his back", haende: 1, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "seitlich_tief", "hinten_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 1, neg: ["no straight legs", "no reaching from the front"] },
        { id: "af_kante", label: "Er sitzt auf der Kante, sie kniet davor", orte: KANTE, text: "he sits on the edge leaning back on one arm, legs spread, she kneels on the floor between his knees and reaches under him with one finger", haende: 1, axes: ["pov", "pov_low", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "seitlich_tief", "vorn_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no straight back", "no finger visible above his cock"] },
        { id: "af_macro", label: "Makro, Finger am Anus", orte: LIEG, text: "tight close-up on his anus and her lubricated index finger, his scrotum below in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 1, neg: ["no full body", "no face", "no blur"] },
      ],
    },

    dildo: {
      label: "Dildo",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 2,
      tiefe: D_DILDO_HIM,
      neg: ["dildo inserted base first", "no suction cup inside him", "no second toy", "no extra hands"],
      stellungen: [
        { id: "ad_vier", label: "Er auf allen vieren, sie führt von hinten ein", orte: LIEG, text: "he on all fours, back arched, she kneels behind him holding the dildo by the base, the rounded tip towards him, the suction cup pointing at the camera, one hand on his hip", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no dildo turned around", "no hand covering the base"] },
        { id: "ad_ruecken", label: "Er auf dem Rücken, Beine hoch, sie kniet zwischen seinen Beinen", orte: LIEG, text: "he lies on his back, both knees pulled up and open, she kneels between his legs with the dildo tip towards him, base in her fist, his cock on his belly", haende: 0, axes: ["pov_ruecken", "pov_low", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE], depthDefault: 2, neg: ["no dildo upside down"] },
        { id: "ad_bauch", label: "Er auf dem Bauch, sie kniet hinter seinen Schenkeln", orte: LIEG, text: "he lies on his stomach, hips slightly lifted, she kneels behind his thighs with the dildo tip towards him, base still visible in her fist", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", "hinten_tief", ...DRITT, "sie_seitlich", "sie_oben", "sie_arm", "sie_nah"], depthDefault: 2, neg: ["no flat hips", "no base hidden"] },
        { id: "ad_wand", label: "Er steht vorgebeugt an der Wand, sie steht hinter ihm", orte: WAND, text: "he stands bent forward with both palms on the wall, legs apart, she stands behind him with the dildo tip towards him, her other hand flat on his lower back", haende: 2, axes: ["seitlich", "seitlich_tief", "hinten_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight legs", "no toy from the front"] },
        { id: "ad_kante", label: "Er sitzt auf der Kante, sie kniet davor", orte: KANTE, text: "he sits on the edge leaning back on both hands, legs wide, she kneels on the floor and holds the dildo tip towards him, base in her fist", haende: 2, axes: ["seitlich", "seitlich_tief", "vorn_tief", ...DRITT, ...SIE], depthDefault: 2, neg: ["no straight torso", "no dildo above his cock"] },
        { id: "ad_macro", label: "Makro, Dildo am Anus", orte: LIEG, text: "tight close-up on his anus and the dildo shaft, her fingers on the base, lubricant at the rim", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no base first", "no full body", "no dry rim"] },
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
        { id: "as_vier", label: "Er auf allen vieren, sie steht hinter ihm", orte: LIEG, text: "he on all fours, chest low, she stands behind him with the harness on her hips, both hands on his hips, her pelvis against his, her thighs at his", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 3, neg: ["no strap-on in front of the harness", "no straight arms"] },
        { id: "as_ruecken", label: "Er auf dem Rücken, Beine über ihren Hüften", orte: LIEG, text: "he lies on his back, both legs up over her hips, she kneels between his thighs bent over him, harness straps visible on her hips, her hands beside his chest", haende: 0, axes: ["pov_ruecken", "pov_low", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE], depthDefault: 3, neg: ["no legs lying flat", "no harness hidden"] },
        { id: "as_bauch", label: "Er auf dem Bauch, sie liegt auf ihm", orte: LIEG, text: "he lies on his stomach, she lies over his back with her chest on his shoulders, hips between his legs, her hands braced beside his head", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, "sie_seitlich", "sie_oben", "sie_arm", "sie_nah"], depthDefault: 3, neg: ["no gap between their bodies", "no harness hidden"] },
        { id: "as_wand", label: "Er steht vorgebeugt an der Wand, sie steht dicht hinter ihm", orte: WAND, text: "he stands bent forward, forearms on the wall, she stands behind him pressed close, one hand on his hip, her hair on his shoulder", haende: 2, axes: ["seitlich", "seitlich_tief", "hinten_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 3, neg: ["no straight legs", "no distance between hips"] },
        { id: "as_loeffel", label: "Ihr liegt beide auf der Seite, sie hinter ihm", orte: LIEG, text: "both lie on their sides, he in front with the upper knee pulled forward, she behind him with her pelvis against his, one arm under his head", haende: 0, axes: ["seitlich", "oben", "seitlich_tief", ...DRITT, "sie_hinten", "sie_hinten_tief", "sie_arm"], depthDefault: 2, neg: ["no lying on the back", "no harness hidden"] },
        { id: "as_macro", label: "Makro, Übergang Gürtel und Körper", orte: LIEG, text: "tight close-up on the point where the strap-on enters his anus, the base of the toy against her pelvis, harness strap across her hip, her skin against his cheeks", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 3, neg: ["no full bodies", "no gap between base and pelvis"] },
      ],
    },

    zunge: {
      label: "Zunge (Rimjob)",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 2,
      tiefe: D_ZUNGE_HIM,
      neg: ["no licking the scrotum instead of the anus", "no tongue sticking far out like a spoon", "no extra hands, no third arm", "no gaping anus, no penetration beyond the tongue"],
      stellungen: [
        { id: "rim_vier", label: "Er auf allen vieren, sie kniet hinter ihm", orte: LIEG, text: "he on all fours, chest lowered, back arched down, she kneels behind him between his calves, both hands pulling his cheeks wide apart, her face between them, eyes closed, hair falling forward", haende: 2, axes: ["hinten", "hinten_tief", "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no penetration", "no hands of his in frame"] },
        { id: "rim_ruecken", label: "Er auf dem Rücken, Becken hoch, Beine über ihren Schultern", orte: LIEG, text: "he lies on his back, hips lifted, both knees pulled up over her shoulders, she kneels between his legs bent forward, one hand spreading him, his cock resting soft on his belly", haende: 0, axes: ["pov_ruecken", "pov_low", "pov_senkrecht", "pov_zwischen", ...D_NAH, "seitlich", "seitlich_tief", "oben", ...DRITT, ...SIE], depthDefault: 2, neg: ["no raised hips without support", "no feet in frame"] },
        { id: "rim_wand", label: "Er steht vorgebeugt an der Wand, sie kniet hinter ihm", orte: WAND, text: "he stands bent forward, forehead and one palm against the wall, legs apart, she kneels behind him, both hands on his cheeks, his cock hanging down", haende: 1, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "seitlich_tief", "hinten_tief", ...DRITT, ...SIE_HINTEN], depthDefault: 2, neg: ["no straight standing legs", "no wall without contact"] },
        { id: "rim_bauch", label: "Er auf dem Bauch, sie liegt seitlich über ihm", orte: LIEG, text: "he lies flat on his stomach, face turned to the side, one arm folded under his head, she lies half over him from the side, elbow propped, one hand lifting his cheek, her hair falling on his back", haende: 0, axes: ["pov_ueber", "pov_seitlich", ...D_NAH, "seitlich", "oben", "seitlich_tief", ...DRITT, "sie_seitlich", "sie_oben", "sie_arm", "sie_nah"], depthDefault: 1, neg: ["no lifting the whole hip off the surface", "no second person"] },
        { id: "rim_kante", label: "Er sitzt auf der Kante, sie kniet auf dem Boden", orte: KANTE, text: "he sits on the edge leaning back on one straight arm, legs spread wide, she kneels on the floor between his knees, head low, one hand on his thigh, his cock hanging between his legs", haende: 1, axes: ["pov", "pov_low", "pov_seitlich", "pov_knie", ...D_NAH, "seitlich", "seitlich_tief", "vorn_tief", ...DRITT, ...SIE], depthDefault: 1, neg: ["no straight back", "no feet dangling"] },
        { id: "rim_macro", label: "Makro, Zunge am Anus", orte: LIEG, text: "tight close-up on his anus and her tongue, cheeks held apart by her fingers, her chin and upper lip in frame, nothing else visible", haende: 0, axes: ["macro", "seitlich_tief", "pov_nah", "cam_third_nah", "sie_nah"], depthDefault: 2, neg: ["no full bodies", "no face above the nose", "no blur"] },
      ],
    },
  },
};