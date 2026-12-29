// promptBloecke.js

export const GRENZE = 1000;
export const NEG_MAX = 600;

export const ORTE = [
  "Bett", "Couch", "Couch-Lehne", "Sessel", "Stuhl", "Gartenstuhl", "Liegestuhl", "Bank",
  "Boden", "Tisch", "Arbeitsplatte", "Waschmaschine", "Treppe", "Treppengeländer",
  "Fensterbrett", "Heizung", "Wand", "Tür", "Mauer", "Baum", "Balkongeländer",
  "Dusche", "Badewanne", "Badewannenrand", "Sauna", "Balkon", "Terrasse", "Poolrand",
  "Draußen", "Garten", "Wald", "Strand", "Wiese", "Motorhaube",
  "Fahrersitz", "Beifahrersitz", "Rückbank", "Kofferraum",
];

const K = {
  lie: ["Bett", "Boden", "Couch", "Wiese", "Strand", "Garten", "Draußen", "Terrasse", "Balkon", "Sauna", "Kofferraum", "Motorhaube", "Bank"],
  vier: ["Bett", "Boden", "Couch", "Wiese", "Strand", "Garten", "Draußen", "Terrasse", "Balkon", "Sauna"],
  kante: ["Bett", "Couch", "Couch-Lehne", "Tisch", "Arbeitsplatte", "Waschmaschine", "Treppe", "Treppengeländer", "Mauer", "Poolrand", "Balkongeländer", "Fensterbrett", "Badewannenrand", "Motorhaube", "Heizung"],
  sitz: ["Bett", "Couch", "Sessel", "Stuhl", "Gartenstuhl", "Liegestuhl", "Boden", "Bank", "Wiese", "Strand", "Garten", "Draußen", "Terrasse", "Balkon", "Sauna", "Rückbank", "Kofferraum", "Fahrersitz", "Beifahrersitz"],
  sitz_hoch: ["Bett", "Tisch", "Arbeitsplatte", "Waschmaschine", "Couch-Lehne"],
  steh: ["Boden", "Wand", "Dusche", "Treppe", "Draußen", "Garten", "Wald", "Strand", "Wiese", "Terrasse", "Balkon", "Poolrand", "Mauer"],
  wand: ["Wand", "Dusche", "Baum", "Mauer", "Tür", "Treppe", "Fensterbrett"],
  auto: ["Fahrersitz", "Beifahrersitz", "Rückbank", "Kofferraum"],
};

const RANG = new Map(ORTE.map((o, i) => [o, i]));

function orte(...klassen) {
  const s = new Set();
  for (const k of klassen) for (const o of K[k] ?? []) s.add(o);
  return [...s].sort((a, b) => RANG.get(a) - RANG.get(b));
}

export const ENG = ["Fahrersitz", "Beifahrersitz", "Rückbank", "Kofferraum", "Dusche", "Badewanne"];
export const OHNE_FERN = ["Dusche", "Badewanne"];
export const DRAUSSEN = ["Draußen", "Garten", "Wald", "Strand", "Wiese", "Balkon", "Terrasse", "Poolrand"];

export const TIE = ["Bett", "Couch", "Sessel", "Treppe", "Kofferraum", "Liegestuhl", "Gartenstuhl", "Baum", "Stuhl", "Heizung", "Treppengeländer"];
export const STUHL = ["Sessel", "Gartenstuhl", "Liegestuhl", "Stuhl"];

export const ART_ORDER = [
  "kuss", "nippel", "trocken",
  "vag", "reiten", "doggy", "anal", "stehen_bett", "tragen",
  "oral", "lecken", "sechzig_neun",
  "fingern", "hand", "fuss", "brueste", "schenkel",
  "dildo", "doppelt", "solo", "show",
  "anal_ihm", "zwei_maenner",
];

export const BLOECKE = [
  { key: "art", nr: 1, label: "Was passiert", hilfe: "Die Handlung bestimmt alles darunter." },
  { key: "werkzeug", nr: 2, label: "Womit", hilfe: "Nur bei Handlungen mit Werkzeug." },
  { key: "toy", nr: 3, label: "Welches Toy", hilfe: "Form, Farbe, Größe. Halteregel steht fest: rund voran, Saugfuß weg, Basis in der Faust." },
  { key: "tiefe", nr: 4, label: "Wie tief", hilfe: "Stufe des Kontakts. Steht als harte Geometrie mit Anker im Prompt." },
  { key: "bild", nr: 5, label: "Was zeigt das Bild", hilfe: "Personen und Gesichter. Nur, was diese Achse sehen kann." },
  { key: "anschnitt", nr: 6, label: "Ausschnitt", hilfe: "Überschreibt den Ausschnitt, der im Bild steckt." },
  { key: "ort", nr: 7, label: "Wo", hilfe: "Eine Fläche, keine Stadt. Filtert die Haltungen nach Platz." },
  { key: "stellung", nr: 8, label: "Haltung", hilfe: "Nur Lagen, die auf dieser Fläche Platz haben." },
  { key: "haende", nr: 9, label: "Hände", hilfe: "Frei, an ihr oder gefesselt. Bei Fesselung bleibt nur frei." },
  { key: "fesseln", nr: 10, label: "Fesselung", hilfe: "Getrennt von den Händen, damit die Vorgabe übersteuert werden kann." },
  { key: "quelle", nr: 11, label: "Wie wird aufgenommen", hilfe: "Aus der Hand oder mit stehender Kamera." },
  { key: "kamera", nr: 12, label: "Kamerawinkel", hilfe: "Nur Winkel, die Kontakt und Gesicht wirklich sehen." },
  { key: "winkel", nr: 13, label: "Winkelfilter", hilfe: "Passend hält die Achse sauber, alle gibt jeden Winkel der Quelle frei." },
  { key: "aufnahme", nr: 14, label: "Aufnahme", hilfe: "Heimlich heißt: schief, eng, Rauschen, kein Blick in die Linse." },
  { key: "gesicht", nr: 15, label: "Ihr Gesicht", hilfe: "Miene und Augenrichtung. Nur, wenn die Achse ihr Gesicht sehen kann." },
  { key: "kleidung", nr: 16, label: "Kleidung", hilfe: "Was sie noch anhat." },
  { key: "fluessigkeit", nr: 17, label: "Flüssigkeit", hilfe: "Squirt nur mit Vulva im Bild, Sperma nur mit Penis im Spiel." },
  { key: "licht", nr: 18, label: "Licht", hilfe: "Handyoptik, kein Blitz bei Flüssigkeit." },
  { key: "koerper", nr: 19, label: "Körperbau und Haut", hilfe: "Gilt für beide. Hält die Vorlage fest." },
  { key: "zusatz", nr: 20, label: "Zusatz", hilfe: "Freitext, wird wörtlich ans Ende gehängt." },
];

export const TOYS = [
  { id: "dildo_haut", label: "Dildo, Hautton", form: "realistic skin-toned dildo with a veined shaft and a rounded tip, one hand width long", art: "dildo" },
  { id: "dildo_dunkel", label: "Dildo, dunkel", form: "realistic dark dildo with a veined shaft and a rounded tip, one hand width long", art: "dildo" },
  { id: "dildo_rosa", label: "Dildo, rosa", form: "smooth glossy pink dildo with a rounded tip, one hand width long", art: "dildo" },
  { id: "dildo_lila", label: "Dildo, lila", form: "smooth glossy purple dildo with a rounded tip, one hand width long", art: "dildo" },
  { id: "dildo_klar", label: "Dildo, transparent", form: "clear jelly dildo with a rounded tip, one hand width long", art: "dildo" },
  { id: "dildo_kurve", label: "Dildo, gebogen", form: "curved pink g-spot dildo with a rounded tip and a bent shaft", art: "dildo" },
  { id: "dildo_dick", label: "Dildo, dick", form: "thick realistic skin-toned dildo, one and a half hand widths long, rounded tip", art: "dildo" },
  { id: "vib_schlank", label: "Vibrator, schlank", form: "slim matte silicone vibrator with a rounded tip, one hand width long", art: "dildo" },
  { id: "vib_ei", label: "Vibrator, Ei", form: "small egg vibrator with a thin cord", art: "dildo" },
  { id: "plug_metall", label: "Plug, Metall", form: "polished weighted metal plug with a round base and a tapered tip", art: "plug" },
  { id: "plug_silikon", label: "Plug, Silikon", form: "black silicone plug with a tapered tip and a round base", art: "plug" },
  { id: "kette", label: "Kugelkette", form: "string of five graduated silicone balls on a thin cord", art: "kette" },
  { id: "strap_haut", label: "Strap-on, Hautton", form: "realistic skin-toned strap-on with a harness on her hips", art: "strap" },
  { id: "strap_schwarz", label: "Strap-on, schwarz", form: "black strap-on with a harness on her hips", art: "strap" },
];

export const EN = {
  "Küssen und Petting": "kissing and petting",
  "Brustwarzen": "breast play",
  "Trockenficken": "grinding, no penetration",
  "Normal, Missionar": "missionary",
  "Reiten": "riding",
  "Doggy": "from behind",
  "Anal bei ihr": "anal sex",
  "Sie steht vorn übergebeugt": "standing bent forward",
  "Im Stehen getragen": "carried, standing",
  "Blasen": "blowjob",
  "Lecken": "cunnilingus",
  "69": "sixty-nine",
  "Fingern": "fingering",
  "Handjob": "handjob",
  "Fußjob": "footjob",
  "Tittenfick": "titfuck",
  "Schenkelverkehr": "thighjob",
  "Toy bei ihr": "toy on her",
  "Penis und Toy": "penis and toy together",
  "Selbstbefriedigung": "she masturbates",
  "Show vor ihm": "she plays with herself in front of him",
  "Anal bei ihm": "anal on him",
  "Zwei Männer": "two men",

  "Finger": "finger",
  "Dildo": "dildo",
  "Zunge": "tongue",
  "Umschnallgürtel": "strap-on",
  "vaginal": "vaginally",
  "anal": "anally",
  "oral": "in her mouth",
  "Toy vorn, Penis hinten": "toy in front, penis behind",
  "Penis vorn, Toy hinten": "penis in front, toy behind",

  "Bett": "on the bed",
  "Couch": "on the couch",
  "Couch-Lehne": "over the armrest",
  "Sessel": "in the armchair",
  "Stuhl": "on a chair",
  "Gartenstuhl": "on a garden chair",
  "Liegestuhl": "on a lounger",
  "Bank": "on a bench",
  "Boden": "on the floor",
  "Tisch": "on the table",
  "Arbeitsplatte": "on the counter",
  "Waschmaschine": "on the washing machine",
  "Treppe": "on the stairs",
  "Treppengeländer": "on the stair railing",
  "Fensterbrett": "on the windowsill",
  "Heizung": "on the radiator",
  "Wand": "against the wall",
  "Tür": "against the door",
  "Mauer": "against a low wall",
  "Baum": "against a tree",
  "Balkongeländer": "against the balcony rail",
  "Dusche": "in the shower",
  "Badewanne": "in the bathtub",
  "Badewannenrand": "on the bath rim",
  "Sauna": "in the sauna",
  "Balkon": "on the balcony",
  "Terrasse": "on the terrace",
  "Poolrand": "at the pool edge",
  "Draußen": "outdoors",
  "Garten": "in the garden",
  "Wald": "in the forest",
  "Strand": "on the beach",
  "Wiese": "on the grass",
  "Motorhaube": "on the car bonnet",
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

export const NEGREF = [
  "no different face",
  "no changed hairline",
  "no beard, no stubble",
  "no changed body weight",
  "no extra tattoos",
  "no other skin tone",
  "no plastic skin",
];

export const NEGEINZEL = [
  "no second man",
  "no extra pair of legs behind her",
  "no third hand",
  "no second penis",
  "no body of a third person",
  "no person standing behind the bed",
];

export const NEGTOY = [
  "no real penis instead of toy",
  "no second toy",
  "no toy with two tips",
  "no suction cup towards the body",
  "no hand covering the tip",
  "no toy in the wrong hand",
  "no toy floating",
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
  "no shaft standing upright in front of his belly",
  "no shaft lying flat on his belly",
  "no glans resting against her outside",
  "no air gap between his pelvis and her body",
  "no hovering above her",
  "no second glans",
];

export const NEGACHSE = [
  "no bent axis",
  "no tilted insertion",
  "no inserted part visible outside",
  "no part outside that should be inside",
];

export const NEGDILDO = [
  "no penis instead of dildo",
  "no balls on the toy",
  "no second toy",
  "no dildo base towards the body",
  "no tip pointing away from the body",
  "no toy at an angle",
];

export const NEGARM = [
  "no man in frame except one hand and forearm",
  "no erect cock at her butt",
];

export const NEGFLUID = [
  "no fluid from the mouth",
  "no spit strands, no drool",
  "no fountain, no jet across the room",
  "no puddle under the whole body",
  "no strings longer than a hand width",
  "no foam, no bubbles",
  "no wet hair",
];

export const NEGHEIMLICH = [
  "no eye contact with the lens",
  "no centred framing",
  "no perfect horizon",
  "no studio light",
  "no posed smile",
];

export const NEGGESICHT = [
  "no face turned into the frame",
  "no visible face",
];

export const CAMS = {
  pov: {
    label: "POV, Handy an deinem Auge nach vorn",
    gruppe: "gleich",
    gesicht: "ja",
    winkel: "phone in his own right hand at his own eye height, lens pointing away from him along his line of sight, his forearm and thumb edge along the lower edge of the frame, his own body only a dark edge at the bottom",
    solo: "phone just outside the frame at his own eye height, lens pointing away from him along his line of sight",
    neg: ["no side view"],
  },
  pov_bauch: {
    label: "POV, über deinen Körper steil nach unten",
    gruppe: "abwaerts",
    gesicht: "ja",
    winkel: "phone in his own right hand held above his own body, lens tilted steeply down along his own body, his belly and pubic hair in the lower third of the frame, the contact directly beyond it, her body above that, her face at the very top edge of the frame, her body strongly foreshortened and running away from the lens",
    hinten: "phone in his own hand above his own hip, lens tilted down along her back, her spine running up the frame, the contact just below it, her face turned back over her shoulder at the top, his forearm a dark edge at the bottom",
    solo: "phone just outside the frame above his own body, lens tilted steeply down along his own body, his belly in the lower third, her body beyond it foreshortened, her face at the top edge",
    neg: ["no side view", "no her head at the bottom edge", "no her face below the contact", "no body lying across the frame"],
  },
  pov_tief: {
    label: "POV, tief neben deiner Hüfte nach oben",
    gruppe: "aufwaerts",
    gesicht: "ja",
    winkel: "phone in his own hand low beside his hip, lens tilted up along her body, the contact in the lower third, her belly and breasts above, her face at the top edge, everything heavily foreshortened",
    solo: "phone just outside the frame low beside his hip, lens tilted up along her body",
    neg: ["no side view", "no her head at the bottom edge"],
  },
  pov_hinten: {
    label: "POV, von hinten über deine Hüfte",
    gruppe: "gleich",
    gesicht: "nein",
    winkel: "phone in his own hand beside his own hip, lens forward past his hip at her back, her spine and the back of her head along the frame, his hip as a dark edge, the contact just beyond it",
    schulter: "phone in his own hand beside his own hip, lens forward past his hip at her back, her head turned back over her shoulder so her face is turned towards the lens, her spine along the frame, his hip a dark edge, the contact just beyond it",
    solo: "phone just outside the frame beside his hip, lens forward at her back",
    neg: ["no side view", "no her face to the lens"],
  },
  pov_zurueck: {
    label: "POV, rückwärts über deine eigene Hüfte",
    gruppe: "gleich",
    gesicht: "ja",
    winkel: "phone in his own hand beside his hip, lens pointing backwards past his own body, his own hip and thigh as a dark edge in the foreground, the contact and her face just beyond it",
    solo: "phone just outside the frame beside his hip, lens pointing backwards past his body",
    neg: ["no side view", "no forward view past his own belly"],
  },
  pov_nah: {
    label: "POV, dicht am Kontakt",
    gruppe: "kontakt",
    gesicht: "nein",
    winkel: "phone in his own hand a hand width from the contact, wide angle, the contact filling the frame, her skin around it, nothing else",
    solo: "phone just outside the frame a hand width from the contact, wide angle",
    neg: ["no full bodies", "no faces above the nose", "no side view"],
  },
  macro: {
    label: "Makro am Kontakt",
    gruppe: "kontakt",
    gesicht: "nein",
    winkel: "tight close-up, only the contact point and a hand width around it",
    solo: "tight close-up, only the contact point and a hand width around it",
    neg: ["no full bodies", "no faces above the nose"],
  },
  cam_third: {
    label: "Jemand hält das Handy, seitlich versetzt",
    gruppe: "gleich",
    gesicht: "ja",
    winkel: "held by a second person at chest height, one step off-axis, slightly crooked, the holder's hands not in frame",
    hinten: "held by a second person standing behind her, camera a little above her hips, looking down along her back, slightly off-axis, slightly crooked, the holder's hands not in frame",
    schulter: "held by a second person standing behind her, camera a little above her hips, looking down along her back, her head turned back over her shoulder towards the lens, slightly crooked",
    rim: "held by a second person behind her, low over her shoulder, looking past her head at what her hands do, her hair and shoulder dark at the frame edge, slightly crooked",
    solo: "held by a second person at chest height, one step off-axis, slightly crooked",
    neg: ["no centred framing"],
  },
  cam_third_tief: {
    label: "Jemand hält das Handy tief, auf Kontakt und Gesicht",
    gruppe: "aufwaerts",
    gesicht: "ja",
    winkel: "held by a second person low near the floor, pointing slightly up at the contact and her face at the same time, both inside the frame, slightly crooked",
    hinten: "held by a second person low behind her, pointing slightly up at the contact from below her hip, her cheeks above it, her face turned back over her shoulder into the frame, slightly crooked",
    schulter: "held by a second person low behind her, pointing slightly up at the contact from below her hip, her face turned back over her shoulder into the frame, slightly crooked",
    solo: "held by a second person low near the floor, pointing slightly up, slightly crooked",
    neg: ["no centred framing", "no her head out of frame"],
  },
  cam_third_hoch: {
    label: "Jemand hält das Handy hoch, von oben",
    gruppe: "abwaerts",
    gesicht: "ja",
    winkel: "held by a second person standing above, pointing down at the contact from shoulder height, slightly crooked",
    hinten: "held by a second person standing above and behind her, pointing straight down her back at the contact, her spine running up the frame, slightly crooked",
    schulter: "held by a second person standing above and behind her, pointing down her back at the contact, her face turned back over her shoulder into the frame, slightly crooked",
    solo: "held by a second person standing above, pointing down from shoulder height, slightly crooked",
    neg: ["no centred framing"],
  },
  cam_rueck: {
    label: "Jemand filmt von hinten über deinen Rücken",
    gruppe: "gleich",
    gesicht: "nein",
    winkel: "held by a second person behind him, looking over his back at her, his back and shoulder dark in the foreground, her face and the contact beyond it, slightly crooked",
    hinten: "held by a second person behind him and above her hips, looking down over his back at the contact, his back only a dark edge at the bottom, her head turned back over her shoulder, slightly crooked",
    schulter: "held by a second person behind him and above her hips, looking down over his back at the contact, his back only a dark edge at the bottom, her head turned back over her shoulder into the frame, slightly crooked",
    rim: "held by a second person behind her, low over her shoulder at what her hands do, slightly crooked",
    solo: "held by a second person behind him, looking over his back, slightly crooked",
    neg: ["no centred framing", "no her face hidden behind his shoulder"],
  },
  fern: {
    label: "Handy liegt, frontal versetzt",
    gruppe: "gleich",
    gesicht: "ja",
    winkel: "phone propped at hip height on whatever stands there, a shelf, a stone, a bag or the floor, whole scene in frame, slightly crooked, nobody holding it",
    solo: "phone propped at hip height, whole scene in frame, slightly crooked, nobody holding it",
    fern: "phone propped at hip height on whatever stands there, a shelf, a stone, a bag or the floor, whole scene in frame including the surroundings, both bodies complete from head to feet, slightly crooked, nobody holding it",
    neg: ["no centred framing"],
  },
  fern_seitlich: {
    label: "Handy liegt, seitlich",
    gruppe: "gleich",
    gesicht: "ja",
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
  pov_bauch: "pov_bauch",
  pov_tief: "pov_tief",
  pov_hinten: "pov_hinten",
  pov_zurueck: "pov_zurueck",
  pov_nah: "pov_nah",
  macro: "macro",
  cam_third: "cam_third",
  cam_third_tief: "cam_third_tief",
  cam_third_hoch: "cam_third_hoch",
  cam_rueck: "cam_rueck",
  fern: "fern",
  fern_seitlich: "fern_seitlich",
};

export const WEIT_FERN = ["fern"];
export const NAH_CAMS = ["macro", "pov_nah", "pov_bauch", "pov_tief", "cam_third_tief"];
export const WEIT_CAMS = ["cam_third", "cam_rueck", "fern", "fern_seitlich"];
export const VON_OBEN = ["pov_bauch", "cam_third_hoch", "fern"];

export const GESICHT_VORN = ["pov", "pov_bauch", "pov_tief", "pov_zurueck", "cam_third", "cam_third_tief", "cam_third_hoch", "fern", "fern_seitlich"];
export const GESICHT_SCHULTER = ["pov_bauch", "pov_hinten", "cam_third", "cam_third_tief", "cam_rueck", "fern", "fern_seitlich"];

export const BILD = [
  { id: "sie_ganz", label: "sie, ganz", refs: 0, crop: "ganz", ihr: true, sein: false, neg: [] },
  { id: "sie_oberkoerper", label: "sie, Oberkörper", refs: 0, crop: "oberkoerper", ihr: true, sein: false, neg: ["no legs in frame"] },
  { id: "sie_gesicht", label: "sie, nur Gesicht", refs: 0, crop: "gesicht", ihr: true, sein: false, neg: ["no bodies below the shoulders"] },
  { id: "sie_er", label: "sie und er, beide Gesichter", refs: 1, crop: "ganz", ihr: true, sein: true, neg: ["no second man"] },
  { id: "sie_er_kopf", label: "sie und sein Körper, sein Kopf draußen", refs: 1, crop: "ganz", ihr: true, sein: false, neg: ["no his own head in frame", "no second man"] },
  { id: "sie_er_ohne", label: "sie und er, ohne Gesichter", refs: 1, crop: "ganz", ihr: false, sein: false, neg: ["no faces", "no second man"] },
  { id: "sie_kontakt", label: "nur Kontakt", refs: 1, crop: "kontakt", ihr: false, sein: false, neg: ["no full bodies", "no faces", "no second man"] },
  { id: "sie_kontakt_allein", label: "nur Kontakt, sie allein", refs: 0, crop: "kontakt", ihr: false, sein: false, neg: ["no full bodies", "no faces", "no man in frame"] },
  { id: "nur_er", label: "nur sein Körper, ohne Kopf", refs: 3, crop: "ganz", ihr: false, sein: false, neg: ["no woman in frame", "no his head in frame"] },
  { id: "sie_ohne_ihn", label: "sie, er nicht im Bild", refs: 4, crop: "ganz", ihr: true, sein: false, neg: ["no second person beside her", "no man in frame"] },
  { id: "zwei_maenner", label: "sie und zwei Männer", refs: 2, crop: "ganz", ihr: true, sein: false, neg: ["no third man"] },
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

export const HANDFESSELN = ["Hände über dem Kopf", "Hände auf dem Rücken", "ans Bett", "an den Stuhl"];
export const HAENDE = ["frei", "eine Hand an ihrer Hüfte", "eine Hand an ihrem Kopf", "eine Hand an ihrer Brust", "eine Hand stützt ab", ...HANDFESSELN];
export const FESSELN = ["keine", ...HANDFESSELN, "Fußfesseln"];

export const KOERPER = ["schlank", "normal gebaut", "weich", "sportlich", "kräftig", "helle Haut", "olive Haut", "gebräunte Haut"];

export const WINKEL = [
  { id: "passend", label: "nur passende Winkel" },
  { id: "alle", label: "alle Winkel der Quelle" },
];

export const GESICHT = [
  { id: "ruhig", label: "ruhig", text: "relaxed, mouth closed", neg: ["no open mouth"] },
  { id: "leicht_offen", label: "Mund leicht offen", text: "mouth slightly open", neg: ["no closed mouth"] },
  { id: "atmet", label: "Lippen geöffnet, schwer atmend", text: "lips parted, breathing hard", neg: ["no closed mouth"] },
  { id: "stoehnt", label: "stöhnt", text: "moaning, mouth open", neg: ["no closed mouth, no calm face"] },
  { id: "stoehnt_laut", label: "stöhnt laut", text: "moaning loudly, mouth wide", neg: ["no closed mouth, no quiet face"] },
  { id: "lippe", label: "Zähne an der Lippe", text: "teeth on her lower lip", neg: ["no open mouth"] },
  { id: "augen_zu_lust", label: "Augen zugekniffen", text: "eyes squeezed shut with pleasure", neg: ["no wide open eyes"] },
  { id: "orgasmus", label: "Orgasmus", text: "orgasm face, features pulled tight, mouth open but dry", neg: ["no calm face, no closed mouth"] },
  { id: "schrei", label: "kurzer Schrei", text: "short cry, mouth wide open and dry", neg: ["no closed mouth, no small mouth"] },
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
  "kein",
  "Squirt, wenig", "Squirt, viel",
  "Sperma, wenig", "Sperma, viel",
  "Sperma aufs Gesicht", "Sperma auf den Bauch", "Sperma auf die Brüste",
  "beides, wenig",
];

export const LOOKS = ["Tageslicht", "Sonne", "goldene Stunde", "bedeckt", "Abendlicht", "Kunstlicht", "Kerze", "Dämmerung", "Blitz"];

export const ZWEI_MANN = ["einer vorn, einer hinten", "beide blasen, einer bläst, einer fickt", "doppelt in sie"];

export const LEER = {
  art: null, werkzeug: null, toy: null, tiefe: null, bild: null, anschnitt: null, ort: null, stellung: null,
  haende: null, fesseln: null, quelle: 0, kamera: null, winkel: "passend", aufnahme: null,
  gesicht: null, kleidung: null, fluessigkeit: null, licht: null, koerper: null, zusatz: "",
};

export const D_PENIS = [
  ["Eichel", "penis_eichel",
   "his glans leads into {Z} and just breaks the entrance, the shaft in one straight line back to his pelvis, base and scrotum outside",
   "the rim of her opening visibly closed around the corona, the corona half swallowed",
   "the glans and the stretched rim are the sharpest point in the frame",
   "no shaft inside, no glans outside her, no gap between glans and her body"],
  ["halb", "penis_halb",
   "his glans and the front half of his shaft are inside {Z}, the shaft in one straight line back to his pelvis, her pelvis against his",
   "exactly one ring of her flesh around the shaft, that ring brighter and sharper than the shaft",
   "the shaft disappears into her at a clearly visible point, nothing of the shaft stands free in front of her body",
   "no free-standing shaft, no upright shaft in front of the belly, no shaft bending"],
  ["ganz", "penis_ganz",
   "his whole shaft is inside {Z} in one straight line from his pelvis, his pelvis flat against hers, only his base and scrotum outside",
   "no shaft visible between the bodies, her flesh meets his base",
   "the two pelvises read as one shape, only his base and scrotum hang free below",
   "no shaft lying on his belly, no glans outside her, no gap between the pelvises"],
  ["bis zum Anschlag", "penis_anschlag",
   "his whole shaft is inside {Z} in one straight line and pressed in, her flesh dents around his base, nothing of the shaft shows",
   "skin bunched around his base, the dent visible",
   "the bodies pressed flat into each other, the dent at his base the sharpest point",
   "no floating pelvis, no shaft visible, no gap between the pelvises"],
];

export const D_FINGER = [
  ["Spitze", "finger_spitze",
   "her fingertip leads onto {Z}, the finger in one straight line back to her wrist, the palm facing her body",
   "the tip denting the entrance, nothing inside, the finger straight",
   "fingertip and dented entrance are the sharpest point",
   "no penetration beyond the first joint, no bent fingertip"],
  ["ein Finger", "finger_eins",
   "one finger inside {Z} up to the knuckle, straight from her wrist, the palm towards her body",
   "one finger, knuckle at the entrance, the finger straight",
   "the finger disappears at the knuckle, one ring of flesh around it",
   "no second finger, no bent finger"],
  ["zwei Finger", "finger_zwei",
   "two fingers inside {Z} together, straight from her wrist, only the tips slightly spread",
   "two fingers, the opening stretched around them, the fingers straight",
   "both fingers visible up to the knuckles, the stretched rim sharp",
   "no third finger, no fist, no fingers entering sideways"],
  ["tief", "finger_tief",
   "two fingers pushed deep into {Z}, straight from her wrist, the palm against her",
   "fingers fully in, palm contact, the fingers straight",
   "only the knuckles and her palm outside, no finger shaft visible",
   "no fist, no thumb, no bent fingers"],
];

export const D_DILDO = [
  ["Spitze", "dildo_spitze",
   "the rounded tip leads into {Z}, the toy in one straight line out from her body, the base and her fist behind it, the suction cup pointing away from her",
   "tip touching, the toy mostly outside, the tip at her body",
   "the rounded tip and the dented entrance are the sharpest point",
   "no dildo turned around, no base towards her, no tip pointing away"],
  ["ein Drittel", "dildo_drittel",
   "the first third inside {Z}, the toy in one straight line out from her body, the shaft and her fist outside",
   "one third in, the shaft long outside and straight",
   "the shaft disappears at a clear point, the rest of the shaft and the fist outside",
   "no base inside, no toy at an angle"],
  ["halb", "dildo_halb",
   "half the toy inside {Z}, the toy in one straight line out from her body, the hand at the base outside",
   "half length in, the base in the hand outside, the toy straight",
   "the toy disappears at mid-length, the hand at the base clear",
   "no whole toy inside, no toy at an angle"],
  ["ganz", "dildo_ganz",
   "the toy almost fully inside {Z}, the toy in one straight line out from her body, only the base and the hand outside",
   "full length in, base at the rim, no shaft visible",
   "only base and fist outside, no shaft between",
   "no suction cup inside her, no tip outside, no toy at an angle"],
];

export const D_PLUG = [
  ["Spitze", "plug_spitze",
   "the tapered tip leads into {Z}, the plug in one straight line out from her body, the round base still outside",
   "only the tip inside, the base clearly outside",
   "the tapered tip and the stretched rim",
   "no base inside, no plug at an angle"],
  ["eingedrückt", "plug_drueck",
   "the plug pressed in up to the widest point, {Z} stretched around it, the round base just outside",
   "the widest point at the rim, the base just outside",
   "the stretched rim around the widest point, the base outside",
   "no base swallowed, no plug turned"],
  ["ganz", "plug_ganz",
   "the plug fully seated, only the round base outside, the stem visible between the cheeks",
   "base flat against her, the stem visible",
   "only the round base outside, the stem short and clear",
   "no plug hanging half out, no plug turned"],
];

export const D_KETTE = [
  ["erste Kugel", "kette_eins",
   "only the first ball inside {Z}, the cord hanging out in a soft line, the remaining balls outside",
   "one ball in, the cord visible, the rest outside",
   "the cord leaving her, the balls outside",
   "no whole string inside, no rigid toy"],
  ["zwei Kugeln", "kette_zwei",
   "the first two balls inside {Z}, the cord hanging out, the rest outside",
   "two balls in, the cord visible",
   "the cord and the outside balls",
   "no whole string inside, no rigid shaft"],
  ["ganz", "kette_ganz",
   "the whole string inside {Z} except the last ball, the cord hanging out, that ball resting outside",
   "last ball outside at the rim, the cord visible",
   "only the last ball and the cord outside",
   "no cord swallowed, no rigid shaft"],
];

export const D_ZUNGE = [
  ["Spitze", "zunge_spitze",
   "only the very tip of her tongue touches {Z}, the tongue coming in one line out of her mouth, her chin below it",
   "tip contact, the tongue visible and straight out of her mouth",
   "tongue tip and the touched point both sharp",
   "no tongue inside, no tongue bent sideways"],
  ["flach", "zunge_flach",
   "her tongue lies flat and wide across {Z}, coming in a straight line from her mouth, her lips on his skin",
   "whole tongue surface, no tip-only contact, the tongue straight",
   "the full tongue width across the spot, her lips on skin",
   "no pointed tongue, no tongue from the side"],
  ["eingedrückt", "zunge_drueck",
   "her tongue presses a few millimetres into {Z}, straight from her mouth, the rim dented around it",
   "slight stretch, still shallow, the tongue straight",
   "the dented rim around the tongue, the tongue short and straight",
   "no deep penetration, no tongue at an angle"],
  ["tief", "zunge_tief",
   "her tongue inside {Z} up to the middle, straight from her mouth, her nose on her skin",
   "tongue partly inside, rim closed around it, the tongue straight",
   "the tongue disappears at the rim, only the back of the tongue visible",
   "no whole tongue inside, no tongue entering from the side"],
];

export const D_ORAL = [
  ["Eichel", "oral_eichel",
   "his glans leads between her lips, the shaft in one straight line back to his pelvis, her lips behind the glans",
   "glans inside, the shaft outside and straight",
   "the glans is between the lips, the shaft outside and sharp",
   "no deeper, no glans outside her lips, no shaft at an angle"],
  ["halb", "oral_halb",
   "half the shaft in her mouth, the shaft in one straight line back to his pelvis, her hand at the base outside",
   "half length in, lips mid-shaft, the shaft straight",
   "the shaft disappears between her lips at mid-length",
   "no full length, no shaft bending"],
  ["ganz", "oral_ganz",
   "his whole shaft in her mouth, in one straight line from his pelvis, her nose at his base",
   "full length in, lips at the base, no shaft visible",
   "her nose at his base, no shaft between",
   "no gap, no shaft visible, no shaft at an angle"],
  ["tief in den Hals", "oral_hals",
   "the shaft pushed past her lips into her throat, in one straight line from his pelvis, her chin on his scrotum",
   "deep, throat visibly stretched, the shaft straight",
   "her chin on his scrotum, the throat wide, no shaft outside",
   "no gagging face, no pulled back head, no shaft at an angle"],
];

export const D_HAND = [
  ["locker", "hand_locker",
   "loose fist at mid-shaft, the shaft running in one straight line through her fist, the glans clear above the fist, the corona facing down towards her knuckles, the frenulum on the underside",
   "fist below the corona, the shaft between fist and base straight, the glans above the fist",
   "the glans is above the fist and fully readable",
   "no bent glans, no glans at an angle to the shaft, no second corona"],
  ["fest", "hand_fest",
   "firm fist at mid-shaft, skin slightly bunched in front of it, the shaft running in one straight line, the glans above the fist with the corona facing down",
   "tight grip, foreskin pushed forward, the glans still clear of the fist",
   "the glans above the tight fist, the bunched skin behind the corona",
   "no loose fingers, no glans swallowed by the fist, no bent glans"],
  ["schnell", "hand_schnell",
   "fast motion, the fist blurred on the shaft, the glans sharp above it, the shaft running in one straight line",
   "motion blur only on the hand, the glans readable and above the fist",
   "sharp glans, blurred fist, the shaft straight between them",
   "no sharp hand, no bent glans"],
  ["Kante", "hand_kante",
   "palm edge pressed under the glans, the shaft below it in one straight line, the glans above the palm edge with the corona facing down",
   "pressure point under the corona, the glans clear above the palm edge",
   "the palm edge under the corona, the glans above it",
   "no full fist, no bent glans"],
];

export const D_BRUST = [
  ["dazwischen", "brust_dazwischen",
   "the shaft lies between her breasts in one straight line from his pelvis, the glans out above them",
   "shaft hidden between the breasts, glans out, the shaft straight",
   "only the glans above her breasts, the shaft gone between them",
   "no deeper, no shaft at an angle"],
  ["gedrückt", "brust_gedrueckt",
   "her breasts pressed together around the shaft, the shaft in one straight line from his pelvis, skin dented, the glans at her chin",
   "tight, glans just at her chin, the shaft straight",
   "the glans at her chin, her breasts dented around the shaft",
   "no loose breasts, no shaft bending"],
  ["tief", "brust_tief",
   "the shaft pushed up to her chin in one straight line from his pelvis, her breasts squeezed hard",
   "deep between the breasts, glans at her lips, no shaft visible",
   "only the glans at her lips, nothing of the shaft visible",
   "no gap, no shaft visible, no shaft at an angle"],
];

export const D_SCHENKEL = [
  ["dazwischen", "schenkel_dazwischen",
   "the shaft between her closed thighs in one straight line from his pelvis, the glans out in front of them",
   "shaft hidden, glans out, the shaft straight",
   "only the glans in front of her thighs",
   "no penetration, no shaft at an angle"],
  ["gedrückt", "schenkel_gedrueckt",
   "her thighs pressed together around the shaft, the shaft in one straight line from his pelvis, skin dented, the glans in front",
   "tight, glans out in front, the shaft straight",
   "the dented inner thighs, the glans in front of them",
   "no loose legs, no shaft bending"],
  ["bis zum Anschlag", "schenkel_anschlag",
   "pushed fully through between her thighs in one straight line, the glans far in front of her, his base at her back",
   "full length through, no shaft visible between the thighs",
   "the glans clear of her thighs, his base at her back",
   "no shaft visible, no shaft at an angle"],
];

export const D_FUSS = [
  ["Sohle", "fuss_sohle",
   "her sole pressed flat against the underside of his shaft, the shaft in one straight line from his pelvis, the glans above her toes",
   "sole flat, the glans clear above her toes",
   "her sole and the glans above it, both sharp",
   "no toes curled around the shaft, no bent shaft"],
  ["Zehen", "fuss_zehen",
   "her toes curled around the shaft just under the corona, the shaft in one straight line from his pelvis, the glans free above her toes",
   "toes under the corona, the glans above them, the shaft straight",
   "the toes under the corona, the glans readable above",
   "no full foot on the shaft, no glans between the toes"],
  ["beide Füße", "fuss_beide",
   "both soles pressed against the shaft from both sides, the shaft in one straight line from his pelvis, the glans free between her toes",
   "both soles on the shaft, the glans free",
   "the glans between both feet, the shaft hidden",
   "no one-sided grip, no bent shaft"],
];

export const D_KUSS = [
  ["Lippen", "kuss_lippen",
   "their mouths closed on each other, lips meeting, noses slightly off to the side so nothing presses flat",
   "closed lips meeting, one clear contact line",
   "the meeting lips are the sharpest point in the frame",
   "no open mouths, no noses pressed flat"],
  ["offen", "kuss_offen",
   "their mouths open against each other, lips overlapping, tongues just touching",
   "open mouths, both lips overlapping, tongues visible",
   "the overlapping lips and the tongues between them",
   "no closed mouths, no tongue far outside"],
  ["Zunge", "kuss_zunge",
   "her tongue in his mouth, her mouth open over his, his lower lip between her lips",
   "her tongue inside his mouth, his lip caught",
   "her tongue disappearing into his mouth, his lip between her lips",
   "no closed mouths, no tongue outside the mouths"],
];

export const D_NIPPEL = [
  ["Lippen", "nippel_lippen",
   "his lips closed around her nipple, the breast lifted slightly by his mouth, his tongue behind the lip line",
   "the nipple swallowed by his lips, the areola drawn in",
   "the nipple is inside his lips, the areola stretched",
   "no open mouth, no nipple outside the lips"],
  ["Zunge", "nippel_zunge",
   "his tongue flat over her nipple, the nipple pressed into the tongue, his lips beside it",
   "the nipple flattened under the tongue, the tongue visible",
   "the tongue over the pressed nipple",
   "no closed lips, no nipple free of the tongue"],
  ["Saugen", "nippel_saugen",
   "her nipple pulled into his mouth, the areola drawn in with it, his cheeks hollow",
   "areola pulled in, the nipple deep in his mouth, his cheeks hollow",
   "the drawn-in areola and hollow cheeks",
   "no flat lips, no nipple outside"],
];

export const D_TROCKEN = [
  ["aneinander", "trocken_aneinander",
   "her vulva lies on the upper side of his shaft, skin on skin, his glans out above her pubis, nothing inside",
   "full contact along the shaft, no penetration, the glans clear above",
   "the glans above her pubis, the shaft under her, both sharp",
   "no penetration, no gap between skin and skin"],
  ["gerieben", "trocken_gerieben",
   "her vulva sliding along his shaft, her lips spread over the shaft, the glans out above her pubis, nothing inside",
   "her lips spread on the shaft, the glans free above",
   "the spread lips on the shaft, the glans above",
   "no penetration, no dry contact"],
  ["gedrückt", "trocken_gedrueckt",
   "her vulva pressed down on his shaft, the shaft dented into her, the glans out above her pubis, nothing inside",
   "the shaft pressed flat under her, the glans free above",
   "the flattened shaft under her, the glans above her pubis",
   "no penetration, no hovering"],
];

export const D_FINGER_HIM = [
  ["Spitze", "him_finger_spitze",
   "her fingertip leads onto {Z}, the finger in one straight line back to her wrist, the palm facing his body",
   "tip contact only, the finger straight",
   "the fingertip and the dented rim",
   "no penetration beyond the joint, no bent fingertip"],
  ["ein Finger", "him_finger_eins",
   "one finger inside {Z} up to the knuckle, straight from her wrist",
   "one finger, knuckle at the rim, the finger straight",
   "the finger disappearing at the knuckle",
   "no second finger, no bent finger"],
  ["zwei Finger", "him_finger_zwei",
   "two fingers inside {Z} together, straight from her wrist, only the tips slightly spread",
   "opening stretched around two fingers, the fingers straight",
   "both fingers to the knuckles, the stretched rim",
   "no third finger, no fingers entering sideways"],
  ["tief", "him_finger_tief",
   "two fingers pushed deep in {Z}, straight from her wrist, the palm on his cheek",
   "fingers fully in, palm contact, the fingers straight",
   "only her knuckles and palm outside",
   "no fist, no bent fingers"],
];

export const D_DILDO_HIM = [
  ["Spitze", "him_dildo_spitze",
   "the rounded tip leads into {Z}, the toy in one straight line out from his body, the base in her fist behind it, the suction cup pointing away from him",
   "tip touching, the toy outside, the tip at his body",
   "the rounded tip and the dented rim",
   "no dildo turned around, no base towards him, no tip pointing away"],
  ["ein Drittel", "him_dildo_drittel",
   "the first third inside {Z}, the toy in one straight line out from his body, the shaft and her fist outside",
   "one third in, the shaft long outside and straight",
   "the shaft disappearing at a clear point",
   "no base inside, no toy at an angle"],
  ["halb", "him_dildo_halb",
   "half the toy inside {Z}, the toy in one straight line out from his body, the base in her fist outside",
   "half length in, her hand at the base outside, the toy straight",
   "the toy disappearing at mid-length, her hand at the base",
   "no whole toy inside, no toy at an angle"],
  ["ganz", "him_dildo_ganz",
   "the toy almost fully in {Z}, the toy in one straight line out from his body, only the base in her fist outside",
   "full length in, base at the rim, no shaft visible",
   "only base and fist outside",
   "no suction cup inside him, no tip outside, no toy at an angle"],
];

export const D_STRAP = [
  ["Spitze", "strap_spitze",
   "the tip of the strap-on leads into {Z}, the toy in one straight line out from her pelvis, the base flat against her pelvis, harness on her hips",
   "tip touching, the toy mostly outside, the tip at his body",
   "the tip at his rim, the harness on her hips",
   "no harness floating, no toy at an angle"],
  ["halb", "strap_halb",
   "half the strap-on inside {Z}, the toy in one straight line out from her pelvis, the base against her pelvis",
   "half length in, base against her, the toy straight",
   "the toy disappearing at mid-length, the base on her pelvis",
   "no gap between base and pelvis, no toy at an angle"],
  ["ganz", "strap_ganz",
   "the strap-on fully inside {Z}, in one straight line from her pelvis, their pelvises touching",
   "full length in, no shaft visible, no bend",
   "their pelvises touching, the base pressed in",
   "no gap, no shaft showing, no bent toy"],
  ["bis zum Anschlag", "strap_anschlag",
   "full length plus pressure in one straight line, his flesh dented by her pelvis",
   "pelvis pressed in, skin bunched, no bend",
   "the dented flesh at her pelvis",
   "no air gap, no bent toy"],
];

export const D_ZUNGE_HIM = [
  ["Spitze", "zunge_spitze",
   "only the very tip of her tongue touches {Z}, the tongue coming in one line out of her mouth, chin and lips still off his skin",
   "the tongue is fully visible and only the tip makes contact, straight out of her mouth",
   "her tongue fully visible, only the tip touching",
   "no tongue pushed in, no open mouth, no tongue bent sideways"],
  ["flach", "zunge_flach",
   "her tongue lies flat and wide across {Z}, coming in a straight line from her mouth, her lips resting on his skin",
   "flat tongue, whole surface visible, the tongue straight",
   "the full tongue width across the spot",
   "no pointed tongue, no tongue from the side"],
  ["eingedrückt", "zunge_drueck",
   "her tongue presses a few millimetres into {Z}, straight from her mouth, the rim visibly dented around it",
   "the sphincter slightly stretched by the tongue, still shallow",
   "the dented rim around the tongue",
   "no deep penetration, no gaping, no tongue at an angle"],
  ["tief", "zunge_tief",
   "her tongue pushes into {Z} up to the middle, straight from her mouth, the anus closes around it, her nose flat on his skin",
   "at most a third of her tongue length is inside, the rim wraps it",
   "the tongue disappears at the rim, her nose on skin",
   "no whole tongue disappearing, no tongue from the side"],
];

function cams(self, third) {
  const fern = ["fern", "fern_seitlich", "macro"].filter((c) => c === "macro" || third.includes(c));
  return { self, third, fern };
}

const KUSS = cams(["pov", "pov_nah", "macro"], ["cam_third", "cam_third_tief", "fern_seitlich", "macro"]);
const VORN = cams(["pov_bauch", "pov_nah", "macro"], ["cam_third", "cam_third_tief", "cam_third_hoch", "cam_rueck", "fern", "fern_seitlich", "macro"]);
const VORN_NAH = cams(["pov_bauch", "pov_nah", "macro"], ["cam_third", "cam_third_tief", "fern_seitlich", "macro"]);
const HINTEN = cams(["pov_hinten", "pov_bauch", "pov_nah", "macro"], ["cam_third", "cam_third_tief", "cam_third_hoch", "cam_rueck", "fern", "fern_seitlich", "macro"]);
const HINTEN_NAH = cams(["pov_hinten", "pov_bauch", "pov_nah", "macro"], ["cam_third", "cam_third_tief", "fern_seitlich", "macro"]);
const HINTEN_FREI = cams([], ["cam_third", "cam_third_tief", "cam_third_hoch", "cam_rueck", "fern", "fern_seitlich", "macro"]);
const UNTEN = cams(["pov_tief", "pov_bauch", "pov_nah", "macro"], ["cam_third_tief", "cam_third", "fern", "fern_seitlich", "macro"]);
const SEIT = cams(["pov_zurueck", "pov_nah", "macro"], ["cam_third", "cam_third_tief", "fern_seitlich", "fern", "macro"]);
const MUND = cams(["pov_bauch", "pov_nah", "macro"], ["cam_third_tief", "cam_third_hoch", "cam_rueck", "fern_seitlich", "macro"]);
const HAND = cams(["pov_bauch", "pov_nah", "macro", "pov_zurueck"], ["cam_third_tief", "cam_rueck", "fern_seitlich", "macro"]);
const FUSS = cams(["pov_bauch", "pov_nah", "macro"], ["cam_third_tief", "cam_third_hoch", "fern_seitlich", "macro"]);
const MAKRO = cams(["macro"], ["macro"]);

// steht: true heißt, er steht aufrecht, nur sein Becken reicht über die Kante.
// Dann darf kein Körper auf ihr liegen.
export const ART = {
  kuss: {
    label: "Küssen und Petting",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "her lips",
    werkzeuge: null,
    depthDefault: 0,
    tiefe: D_KUSS,
    neg: ["no genitals as the main subject", "no stiff pose"],
    stellungen: [
      { id: "ku_wand", label: "Sie steht an der Wand, du gegen sie", orte: orte("wand"), text: "she stands with her back against the wall, one leg bent up around his hip, he leans into her with his hand at her jaw, their mouths on each other, her hand in his hair", gesicht: "vorn", cams: KUSS, haende: 1, depthDefault: 1, neg: ["no gap between the mouths"] },
      { id: "ku_liegen", label: "Ihr liegt, du halb über ihr", orte: orte("lie"), text: "she lies on her back, he lies half over her propped on one elbow, one leg between hers, their mouths on each other, his hand flat on her belly", gesicht: "vorn", cams: VORN, haende: 0, depthDefault: 1, neg: ["no straight bodies side by side"] },
      { id: "ku_sitz", label: "Sie sitzt auf deinem Schoß", orte: orte("sitz", "kante"), text: "he sits leaning back, she sits across his lap facing him with her knees beside his hips, her arms on his shoulders, their mouths on each other", gesicht: "vorn", cams: VORN_NAH, haende: 0, depthDefault: 1, neg: ["no space between the bodies"] },
      { id: "ku_auto", label: "Ihr sitzt nebeneinander im Auto", orte: orte("auto"), text: "both sit in the front seats turned towards each other, his hand at her neck, their mouths on each other, seatbelts off", gesicht: "vorn", cams: VORN_NAH, haende: 0, depthDefault: 1, neg: ["no seatbelt in frame"] },
      { id: "ku_macro", label: "Makro, Münder", orte: orte("lie"), text: "tight close-up on their meeting mouths, both lips in frame, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 1, neg: ["no bodies"] },
    ],
  },

  nippel: {
    label: "Brustwarzen",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "her nipple",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_NIPPEL,
    neg: ["no second mouth on her", "no nipple hidden by his hand"],
    stellungen: [
      { id: "ni_liegen", label: "Sie liegt, du über ihr", orte: orte("lie"), text: "she lies on her back, he lies beside her propped on one elbow and bends over her chest, his lips on her nipple, his hand flat on her other breast", gesicht: "vorn", cams: VORN, haende: 1, depthDefault: 1, neg: ["no flat tongue only"] },
      { id: "ni_sitz", label: "Sie sitzt, du kniet davor", orte: orte("sitz", "kante"), text: "she sits leaning back, he kneels in front of her between her knees and bends to her chest, his lips on her nipple, both hands at her ribs", gesicht: "vorn", cams: VORN_NAH, haende: 0, depthDefault: 1, neg: ["no straight back of hers"] },
      { id: "ni_wand", label: "Sie steht an der Wand", orte: orte("wand"), text: "she stands with her back against the wall, chest pushed forward, he stands bent over her chest with his lips on her nipple", gesicht: "vorn", cams: KUSS, haende: 1, depthDefault: 1, neg: ["no kneeling"] },
      { id: "ni_macro", label: "Makro, Mund an der Brust", orte: orte("lie"), text: "tight close-up on his lips around her nipple, the areola in frame, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 1, neg: ["no face above the nose"] },
    ],
  },

  trocken: {
    label: "Trockenficken",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    depthDefault: 0,
    tiefe: D_TROCKEN,
    neg: ["no penetration", "no dry look", "no glans buried"],
    stellungen: [
      { id: "tr_oben", label: "Sie liegt auf dir und reibt", orte: orte("lie"), text: "he lies on his back, she lies over him propped on her elbows, her vulva on the upper side of his shaft, her hips rocking, his glans out above her pubis", gesicht: "vorn", cams: VORN, haende: 0, depthDefault: 1, neg: ["no insertion", "no gap between the bodies"] },
      { id: "tr_sitz", label: "Sie sitzt auf deinem Schoß und reibt", orte: orte("sitz"), text: "he sits leaning back, she sits on his lap facing him, her vulva on his shaft, her hips rolling, his glans out above her pubis", gesicht: "vorn", cams: VORN_NAH, haende: 0, depthDefault: 1, neg: ["no insertion"] },
      { id: "tr_steh", label: "Ihr steht, sie reibt an dir", orte: orte("wand", "steh"), text: "she stands pressed against him, one leg lifted around his hip, her vulva on his shaft, her hips moving, his glans out above her pubis", gesicht: "vorn", cams: KUSS, haende: 0, depthDefault: 1, neg: ["no insertion"] },
      { id: "tr_macro", label: "Makro, Vulva auf dem Schaft", orte: orte("lie"), text: "tight close-up on her vulva lying on his shaft, the glans out above, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 1, neg: ["no bodies"] },
    ],
  },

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
      { id: "vag_missionar", label: "Sie liegt auf dem Rücken, du über ihr", orte: orte("lie"), text: "she lies on her back, both knees up and open, he kneels over her and lowers his pelvis onto hers, his weight on his forearms beside her", gesicht: "vorn", cams: VORN, haende: 1, depthDefault: 2, neg: ["no legs lying flat", "no gap between the bodies"] },
      { id: "vag_kante", label: "Sie liegt mit dem Becken über die Kante, du stehst davor", orte: orte("kante"), text: "she lies on her back with her pelvis over the edge and her legs open, he stands upright in front of the edge, only his pelvis reaches over her, his hands on her thighs", steht: true, gesicht: "vorn", cams: UNTEN, haende: 0, depthDefault: 2, neg: ["no flat legs", "no man lying on her"] },
      { id: "vag_sitz_hoch", label: "Sie sitzt auf der Kante, du stehst dazwischen", orte: orte("sitz_hoch"), text: "she sits on the edge leaning back on both hands, legs open around him, he stands upright between her knees with only his pelvis against hers", steht: true, gesicht: "vorn", cams: UNTEN, haende: 0, depthDefault: 2, neg: ["no straight legs of hers", "no man lying on her"] },
      { id: "vag_treppe", label: "Sie liegt auf der Treppe, du über ihr", orte: ["Treppe"], text: "she lies on her back across the steps, hips at the edge of one step, both knees up, he kneels two steps lower and leans over her, his pelvis against hers", gesicht: "vorn", cams: VORN, haende: 1, depthDefault: 2, neg: ["no flat legs"] },
      { id: "vag_auto", label: "Sie liegt auf der Rückbank, du über ihr", orte: orte("auto"), text: "she lies on her back on the seat with one knee against the backrest, he kneels over her in the narrow space, his pelvis against hers", gesicht: "vorn", cams: VORN_NAH, haende: 1, depthDefault: 2, neg: ["no room around them"] },
      { id: "vag_macro", label: "Makro, Vereinigung", orte: orte("lie"), text: "tight close-up where he enters her, her hips and his pelvis in frame, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full body"] },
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
    neg: ["no hovering above him", "no air gap between her pelvis and his", "no floating knees", "no shaft outside her"],
    stellungen: [
      { id: "rei_liegend_vorn", label: "Du liegst, sie reitet auf dir, Gesicht zu dir", orte: orte("lie"), text: "he lies on his back, she sits on him with her knees wide beside his hips, leaning forward with her hands on his chest, her face over his, her pelvis pressed down on his", gesicht: "vorn", gesichtPflicht: true, cams: VORN, haende: 0, depthDefault: 2, neg: ["no upright sitting", "no back to him"] },
      { id: "rei_liegend_hinten", label: "Du liegst, sie reitet auf dir, Rücken zu dir", orte: orte("lie"), text: "he lies on his back, she sits on him with her back to him, her knees beside his hips, hands on his knees, her spine arched towards the lens, her head turned back over her shoulder, her pelvis pressed down on his", gesicht: "schulter", gesichtPflicht: true, cams: HINTEN, haende: 0, depthDefault: 2, neg: ["no facing him"] },
      { id: "rei_sitz_vorn", label: "Du sitzt, sie reitet auf dir, Gesicht zu dir", orte: orte("sitz"), text: "he sits leaning back, she sits on him facing him with her knees beside his hips, her arms on his shoulders, her face over his, her pelvis pressed down on his", gesicht: "vorn", gesichtPflicht: true, cams: VORN_NAH, haende: 0, depthDefault: 2, neg: ["no lying down", "no back to him"] },
      { id: "rei_sitz_hinten", label: "Du sitzt, sie reitet auf dir, Rücken zu dir", orte: orte("sitz"), text: "he sits leaning back, she sits on him with her back to him, her feet beside his hips, her hands on his knees, her head turned back over her shoulder, her pelvis pressed down on his", gesicht: "schulter", gesichtPflicht: true, cams: HINTEN_NAH, haende: 0, depthDefault: 2, neg: ["no lying down", "no facing him"] },
      { id: "rei_kante", label: "Du sitzt auf der Kante, sie senkt sich auf dich", orte: orte("kante"), text: "he sits on the edge, she stands in front of him with her back to the room and lowers her pelvis down onto him, her hands on his shoulders, her face over his", gesicht: "vorn", gesichtPflicht: true, cams: UNTEN, haende: 0, depthDefault: 2, neg: ["no lying down"] },
      { id: "rei_macro", label: "Makro, Vereinigung", orte: orte("lie"), text: "tight close-up where he enters her, her hips sitting on him, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full body"] },
    ],
  },

  doggy: {
    label: "Doggy",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    werkzeuge: ["vaginal", "anal"],
    depthDefault: 2,
    neg: ["no shaft outside her", "no gap between the bodies"],

    vaginal: {
      label: "vaginal",
      braucht: ["sie", "er"],
      ziel: "her opening",
      depthDefault: 2,
      tiefe: D_PENIS,
      neg: ["no anal", "no dry"],
      stellungen: [
        { id: "dg_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: orte("vier"), text: "she is on all fours on the surface, chest low, back arched, head turned back over her shoulder, he kneels behind her with his pelvis against her cheeks, both hands on her hips", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 1, depthDefault: 2, neg: ["no straight arms", "no head hanging down"] },
        { id: "dg_kante", label: "Sie steht vorgebeugt an der Kante, du stehst hinter ihr", orte: orte("kante", "wand"), text: "she stands bent forward with her forearms on the surface, legs apart, head turned back over her shoulder, he stands upright behind her, only his pelvis against her, one hand on her hip", steht: true, gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 1, depthDefault: 2, neg: ["no straight legs", "no man lying on her back"] },
        { id: "dg_bauch", label: "Sie liegt flach auf dem Bauch, du kniest hinter ihr", orte: orte("lie"), text: "she lies flat on her stomach, hips slightly lifted, cheek on the surface turned towards the lens, he kneels behind her thighs with his pelvis against her", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 1, depthDefault: 2, neg: ["no raised chest", "no head buried"] },
        { id: "dg_auto", label: "Sie kniet auf der Rückbank, du hinter ihr", orte: orte("auto"), text: "she kneels on the back seat with her chest on the seat, head turned back, he kneels behind her in the footwell with his pelvis against her", gesicht: "schulter", cams: HINTEN_NAH, lage: "hinten", haende: 1, depthDefault: 2, neg: ["no room around them"] },
        { id: "dg_macro", label: "Makro, von hinten", orte: orte("lie"), text: "tight close-up where he enters her from behind, her cheeks and his base in frame, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full body"] },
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
        { id: "dga_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: orte("vier"), text: "she is on all fours, chest low, back arched, head turned back over her shoulder, he kneels behind her with his pelvis against her cheeks, one hand spreading her", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 1, depthDefault: 1, neg: ["no straight arms", "no head hanging down"] },
        { id: "dga_kante", label: "Sie steht vorgebeugt an der Kante, du stehst hinter ihr", orte: orte("kante", "wand"), text: "she stands bent forward with her forearms on the surface, legs apart, head turned back, he stands upright behind her, only his pelvis against her, one hand on her hip", steht: true, gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 1, depthDefault: 1, neg: ["no straight legs", "no man lying on her back"] },
        { id: "dga_bauch", label: "Sie liegt flach auf dem Bauch, du kniest hinter ihr", orte: orte("lie"), text: "she lies flat on her stomach, hips slightly lifted, cheek turned towards the lens, he kneels behind her thighs with his pelvis against her", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 1, depthDefault: 1, neg: ["no raised chest"] },
        { id: "dga_macro", label: "Makro, Penis am Anus", orte: orte("lie"), text: "tight close-up on her anus and his glans, lubricant at the rim, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 0, neg: ["no full body", "no dry rim"] },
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
      { id: "an_ruecken", label: "Sie auf dem Rücken, Beine hoch, du über ihr", orte: orte("lie"), text: "she lies on her back, both knees pulled up to her chest, he kneels over her and lowers his pelvis onto hers, his glans at her anus", gesicht: "vorn", cams: VORN, haende: 1, depthDefault: 1, neg: ["no legs lying flat"] },
      { id: "an_bauch", label: "Sie auf dem Bauch, du liegst auf ihr", orte: orte("lie"), text: "she lies on her stomach, hips slightly lifted, cheek turned towards the lens, he lies over her back with his chest on her shoulders, his pelvis pressed down on her", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 0, depthDefault: 1, neg: ["no gap between the bodies"] },
      { id: "an_seit", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: orte("lie"), text: "both lie on their sides, she in front with the upper knee pulled forward and her head turned back, he behind with his pelvis against her", gesicht: "schulter", cams: SEIT, haende: 0, depthDefault: 1, neg: ["no lying on the back"] },
      { id: "an_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: orte("vier"), text: "she is on all fours, chest low, back arched, head turned back, he kneels behind her with his pelvis against her cheeks, one hand spreading her", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 1, depthDefault: 1, neg: ["no straight arms"] },
      { id: "an_kante", label: "Sie liegt mit dem Becken über die Kante, du stehst dahinter", orte: orte("kante"), text: "she lies on her stomach with her pelvis over the edge, legs apart, head turned back, he stands upright behind the edge, only his pelvis against her", steht: true, gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 1, depthDefault: 1, neg: ["no legs closed", "no man lying on her back"] },
      { id: "an_macro", label: "Makro, Penis am Anus", orte: orte("lie"), text: "tight close-up on her anus and his glans, lubricant at the rim, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 0, neg: ["no full body"] },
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
      { id: "st_vorgebeugt", label: "Sie steht vorgebeugt an der Kante, du stehst hinter ihr", orte: orte("kante"), text: "she stands bent forward with her forearms on the edge, legs apart, head turned back over her shoulder, he stands upright behind her, only his pelvis against her", steht: true, gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 1, depthDefault: 2, neg: ["no straight legs", "no man lying on her back"] },
      { id: "st_ein_bein", label: "Sie steht seitlich, ein Bein auf der Kante", orte: orte("kante"), text: "she stands sideways with one knee on the edge, torso turned to the lens, he stands upright behind her, only his pelvis against her", steht: true, gesicht: "vorn", cams: SEIT, haende: 1, depthDefault: 2, neg: ["no both feet down", "no man lying on her"] },
      { id: "st_wand", label: "Sie steht an der Wand, du hinter ihr", orte: orte("wand"), text: "she stands facing the wall with both palms on it, legs apart, head turned back, he stands upright behind her, only his pelvis against her", steht: true, gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 0, depthDefault: 2, neg: ["no gap between her and the wall", "no man lying on her back"] },
      { id: "st_du_sitzt", label: "Du sitzt auf der Kante, sie steht mit dem Rücken zu dir", orte: orte("kante"), text: "he sits on the edge, she stands with her back to him and lowers her pelvis down onto him, hands on his knees, head turned to the lens", gesicht: "schulter", cams: HINTEN, haende: 0, depthDefault: 2, neg: ["no lying down"] },
      { id: "st_macro", label: "Makro, an der Kante", orte: orte("kante"), text: "tight close-up where he enters her from behind, her thighs and his hands in frame, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full body"] },
    ],
  },

  tragen: {
    label: "Im Stehen getragen",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no hovering without arms", "no shaft outside her", "no floating feet of his"],
    stellungen: [
      { id: "tg_steh", label: "Du trägst sie, ihre Beine um dich", orte: orte("steh"), text: "he stands with his feet apart and carries her, her legs locked around his hips, her arms around his neck, her back against the wall for balance, his hands under her thighs, his pelvis against hers", gesicht: "vorn", cams: KUSS, haende: 2, depthDefault: 2, neg: ["no her feet on the floor", "no bent knees of his"] },
      { id: "tg_wand", label: "Sie hängt an der Wand, du hältst sie", orte: orte("wand"), text: "he presses her against the wall and holds her by the thighs, her legs around his hips, her back flat on the wall, her arms around his neck, his pelvis against hers", gesicht: "vorn", cams: SEIT, haende: 2, depthDefault: 2, neg: ["no gap between her and the wall"] },
      { id: "tg_macro", label: "Makro, getragen", orte: orte("steh"), text: "tight close-up where he enters her while carrying her, her thighs around his hips, his forearms under them, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full bodies"] },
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
    neg: ["no teeth visible", "no hand covering the glans", "no second man behind her head"],
    stellungen: [
      { id: "oral_knien", label: "Sie kniet vor dir, du stehst", orte: orte("steh"), text: "he stands upright, she kneels in front of him, hands on his thighs, her lips on his shaft, eyes up, behind her head only floor and furniture", steht: true, gesicht: "vorn", cams: MUND, haende: 0, depthDefault: 1, neg: ["no straight back of hers"] },
      { id: "oral_du_liegst", label: "Du liegst, sie liegt seitlich neben dir", orte: orte("lie"), text: "he lies on his back, she lies beside him propped on one elbow, her head turned to his hip, her lips on his shaft, nothing behind her but mattress", gesicht: "vorn", cams: VORN, haende: 0, depthDefault: 1, neg: ["no kneeling"] },
      { id: "oral_zwischen", label: "Du liegst, sie kniet zwischen deinen Beinen", orte: orte("lie"), text: "he lies on his back, she kneels between his legs bent over him, her hair falling on his thigh, her lips on his shaft, only the mattress behind her", gesicht: "vorn", cams: VORN, haende: 0, depthDefault: 2, neg: ["no sitting up"] },
      { id: "oral_kante", label: "Sie liegt mit dem Kopf über die Kante, du stehst davor", orte: orte("kante"), text: "she lies on her back with her head over the edge, tipped back, mouth open, he stands upright in front of the edge, only his pelvis and the shaft reach over her, his hands on the mattress beside her head, beyond her head only the bed edge and the floor, nobody else", steht: true, gesicht: "vorn", cams: VORN, haende: 0, depthDefault: 2, neg: ["no head resting flat", "no man lying on her chest", "no second man at the bed edge"] },
      { id: "oral_auto", label: "Du am Steuer, sie beugt sich herüber", orte: orte("auto"), text: "he sits in the driver's seat, she leans over from the passenger seat with her upper body in his lap, her lips on his shaft, one hand on his thigh", gesicht: "vorn", cams: VORN_NAH, haende: 0, depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "oral_macro", label: "Makro, Mund am Schaft", orte: orte("lie", "steh"), text: "tight close-up on her lips around the shaft, her fingers at the base, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 1, neg: ["no full body", "no eyes"] },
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
    neg: ["no nose in her", "no closed mouth"],
    stellungen: [
      { id: "leck_liegen", label: "Sie liegt, du liegst zwischen ihren Beinen", orte: orte("lie"), text: "she lies on her back, both knees over his shoulders, he lies on his stomach between her legs, mouth on her vulva", gesicht: "vorn", cams: VORN, haende: 0, depthDefault: 1, neg: ["no flat legs"] },
      { id: "leck_kante", label: "Sie sitzt auf der Kante, du kniest davor", orte: orte("kante"), text: "she sits on the edge leaning back on both hands, legs wide, he kneels in front of the edge, mouth on her", gesicht: "vorn", cams: VORN_NAH, haende: 0, depthDefault: 1, neg: ["no straight back"] },
      { id: "leck_wand", label: "Sie steht an der Wand, ein Bein auf deiner Schulter", orte: orte("wand"), text: "she stands with one foot on his shoulder, back against the wall, he kneels in front of her, mouth on her", gesicht: "vorn", cams: KUSS, haende: 1, depthDefault: 1, neg: ["no both feet on the floor"] },
      { id: "leck_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: orte("vier"), text: "she is on all fours, chest low, head turned back, he kneels behind her, both hands on her cheeks, mouth from behind", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 1, depthDefault: 1, neg: ["no straight arms", "no mouth on the outside only"] },
      { id: "leck_macro", label: "Makro, Zunge an ihr", orte: orte("lie"), text: "tight close-up on her vulva and his tongue, lips and chin in frame, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 1, neg: ["no full body", "no eyes"] },
    ],
  },

  sechzig_neun: {
    label: "69",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "her lips",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_ORAL,
    neg: ["no both heads on the same side", "no body lying straight"],
    stellungen: [
      { id: "sn_ueber", label: "Du liegst, sie liegt über dir", orte: orte("lie"), text: "he lies on his back, she lies over him the other way round, her knees beside his head, her lips on his shaft, his hands on her hips, his mouth on her", gesicht: "vorn", cams: SEIT, haende: 2, depthDefault: 1, neg: ["no her back to the lens without her head turned"] },
      { id: "sn_seit", label: "Ihr liegt beide auf der Seite, Kopf an Kopf", orte: orte("lie"), text: "both lie on their sides facing opposite directions, heads at each other's hips, her lips on his shaft, his mouth on her", gesicht: "schulter", cams: SEIT, haende: 0, depthDefault: 1, neg: ["no heads on the same side"] },
      { id: "sn_kante", label: "Du liegst auf der Kante, sie über dir", orte: orte("kante"), text: "he lies on his back on the edge with his head at the rim, she kneels over his chest and lowers her vulva onto his mouth, her lips on his shaft", gesicht: "vorn", cams: UNTEN, haende: 0, depthDefault: 1, neg: ["no sitting beside"] },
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
      { id: "fin_liegen", label: "Sie liegt, du kniest zwischen ihren Beinen", orte: orte("lie"), text: "she lies on her back, both knees up and open, he kneels between her legs, two fingers working between her lips, thumb on her clit", gesicht: "vorn", cams: VORN, haende: 1, depthDefault: 2, neg: ["no closed knees"] },
      { id: "fin_hinter", label: "Sie auf allen vieren, du kniest hinter ihr", orte: orte("vier"), text: "she is on all fours, chest low, head turned back, he kneels behind her and reaches around between her legs with two fingers", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 1, arm: true, depthDefault: 2, neg: ["no straight arms"] },
      { id: "fin_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: orte("lie"), text: "both lie on their sides facing the same way, he behind her, one arm under her head, two fingers between her legs", gesicht: "schulter", cams: SEIT, haende: 1, depthDefault: 1, neg: ["no facing each other"] },
      { id: "fin_kante", label: "Sie sitzt auf der Kante, du kniest davor", orte: orte("kante"), text: "she sits on the edge leaning back, legs open, he kneels in front of her with two fingers inside her, his other hand on her thigh", gesicht: "vorn", cams: VORN_NAH, haende: 1, depthDefault: 2, neg: ["no closed legs"] },
      { id: "fin_macro", label: "Makro, Finger an ihr", orte: orte("lie"), text: "tight close-up on her vulva and two fingers, her lips stretched around them, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full body", "no face"] },
    ],
  },

  hand: {
    label: "Handjob",
    personen: [0, 1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_HAND,
    neg: ["no second hand on the shaft", "no oil bottle in frame", "no glans bent sideways", "no shaft swelling below the fist", "no missing thumb", "no second corona"],
    stellungen: [
      { id: "hand_du_stehst", label: "Du stehst, sie kniet vor dir", orte: orte("steh"), text: "he stands, she kneels in front of him with her fist closed at mid-shaft, thumb on the upper side, the glans clear above her hand, his base below it", steht: true, gesicht: "vorn", cams: HAND, haende: 0, depthDefault: 1, neg: ["no mouth on him"] },
      { id: "hand_du_liegst", label: "Du liegst, sie sitzt neben deiner Hüfte", orte: orte("lie"), text: "he lies on his back, she sits beside his hip turned towards him, one fist at mid-shaft, thumb on the upper side, the glans clear above her hand, watching it", gesicht: "vorn", cams: HAND, haende: 0, depthDefault: 1, neg: ["no kneeling"] },
      { id: "hand_beide", label: "Ihr steht, sie greift von hinten um dich", orte: orte("steh"), text: "he stands, she stands behind him and reaches around with one fist at mid-shaft, thumb on the upper side, the glans clear above her hand, her chest at his back", steht: true, gesicht: "vorn", cams: SEIT, haende: 0, depthDefault: 1, neg: ["no kneeling"] },
      { id: "hand_sitz", label: "Du sitzt, sie kniet zwischen deinen Knien", orte: orte("sitz"), text: "he sits leaning back, she kneels between his knees with one fist at mid-shaft, thumb on the upper side, the glans clear above her hand", gesicht: "vorn", cams: HAND, haende: 0, depthDefault: 1, neg: ["no lying down"] },
      { id: "hand_auto", label: "Du auf dem Beifahrersitz, sie kniet im Fußraum", orte: orte("auto"), text: "he sits on the passenger seat with the backrest tilted, she kneels in the footwell in front of him with one fist at mid-shaft, thumb on the upper side, the glans clear above her hand", gesicht: "vorn", cams: HAND, haende: 0, depthDefault: 1, neg: ["no full bodies, only from the hips up"] },
      { id: "hand_macro", label: "Makro, Faust am Schaft", orte: orte("steh", "lie"), text: "tight close-up on her fist around the shaft, the glans above it, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 1, neg: ["no full body"] },
    ],
  },

  fuss: {
    label: "Fußjob",
    personen: [0, 1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "his shaft",
    werkzeuge: null,
    depthDefault: 1,
    tiefe: D_FUSS,
    neg: ["no hand on the shaft", "no shoe", "no sock", "no bent toes"],
    stellungen: [
      { id: "fu_sitz", label: "Du sitzt, sie sitzt vor dir auf dem Boden", orte: orte("sitz"), text: "he sits leaning back, she sits on the floor in front of him propped on her hands, one sole pressed against his shaft, her toes under the corona, the glans free above", gesicht: "vorn", cams: FUSS, haende: 0, depthDefault: 1, neg: ["no lying down"] },
      { id: "fu_liegen", label: "Du liegst, sie sitzt an deinen Füßen", orte: orte("lie"), text: "he lies on his back, she sits at his hip turned towards his feet, both soles on his shaft from both sides, the glans free between her toes", gesicht: "vorn", cams: FUSS, haende: 0, depthDefault: 2, neg: ["no kneeling"] },
      { id: "fu_steh", label: "Du stehst, sie sitzt davor", orte: orte("sitz"), text: "he stands upright in front of the seat, she sits and works his shaft with one sole, her toes under the corona, the glans clear above", steht: true, gesicht: "vorn", cams: FUSS, haende: 0, depthDefault: 1, neg: ["no kneeling", "no man lying on her"] },
      { id: "fu_macro", label: "Makro, Sohle am Schaft", orte: orte("sitz"), text: "tight close-up on her sole under his glans, the shaft below, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 1, neg: ["no full bodies"] },
    ],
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
      { id: "br_du_liegst", label: "Du liegst, sie kniet über deiner Hüfte", orte: orte("lie"), text: "he lies on his back, she kneels over his hips and presses her breasts together around his shaft, the glans at her chin", gesicht: "vorn", cams: VORN, haende: 0, depthDefault: 1, neg: ["no sitting beside"] },
      { id: "br_du_sitzt", label: "Du sitzt, sie kniet zwischen deinen Knien", orte: orte("sitz"), text: "he sits leaning back, she kneels between his knees and takes his shaft between her breasts", gesicht: "vorn", cams: VORN_NAH, haende: 0, depthDefault: 1, neg: ["no lying down"] },
      { id: "br_kante", label: "Du stehst an der Kante, sie liegt davor", orte: orte("kante"), text: "she lies on her back with her head over the edge, her breasts around his shaft, her hands pressing them together, he stands upright at the edge, only his pelvis reaches over her", steht: true, gesicht: "vorn", cams: UNTEN, haende: 0, depthDefault: 1, neg: ["no head flat", "no man lying on her"] },
      { id: "br_macro", label: "Makro, Schaft zwischen den Brüsten", orte: orte("lie"), text: "tight close-up on his shaft between her pressed breasts, the glans just visible, nothing else", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 1, neg: ["no face above the chin"] },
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
    neg: ["no penetration", "no dry look"],
    stellungen: [
      { id: "sc_seitlich", label: "Ihr liegt beide auf der Seite, du hinter ihr", orte: orte("lie"), text: "both lie on their sides, he behind her, his shaft between her closed thighs, the glans in front of her", gesicht: "schulter", cams: SEIT, haende: 0, depthDefault: 1, neg: ["no open legs"] },
      { id: "sc_du_liegst", label: "Du liegst, sie sitzt auf deinen Schenkeln", orte: orte("lie"), text: "he lies on his back, she sits astride his thighs with her legs closed, his shaft between them", gesicht: "vorn", cams: VORN, haende: 0, depthDefault: 1, neg: ["no penetration"] },
      { id: "sc_sitz", label: "Du sitzt, sie sitzt auf deinen Schenkeln", orte: orte("sitz"), text: "he sits leaning back, she sits astride his thighs facing him with her legs closed, his shaft between them, her hands on his shoulders", gesicht: "vorn", cams: VORN_NAH, haende: 0, depthDefault: 1, neg: ["no penetration"] },
      { id: "sc_macro", label: "Makro, Schaft zwischen den Schenkeln", orte: orte("lie"), text: "tight close-up on the glans pushing out between her closed thighs, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full body"] },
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
      neg: ["no base hidden behind his fist", "no second toy"],
      stellungen: [
        { id: "dv_liegen", label: "Sie liegt, du führst von vorn ein", orte: orte("lie"), text: "she lies on her back, legs open, he holds the toy with the tip towards her, base in his fist, his other hand flat on her thigh, his forearm in frame", gesicht: "vorn", cams: VORN, haende: 2, arm: true, depthDefault: 2, neg: ["no gap between tip and her"] },
        { id: "dv_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: orte("vier"), text: "she is on all fours, chest low, head turned back, he kneels behind her, the tip at her opening, base in his fist, his other hand flat on her hip, his forearm in frame", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 2, arm: true, depthDefault: 2, neg: ["no base hidden", "no tip outside her"] },
        { id: "dv_kante", label: "Sie liegt über der Kante, du stehst dahinter", orte: orte("kante"), text: "she lies on her stomach with her pelvis over the edge, he stands upright behind the edge, only his arm reaches over her, the tip at her opening, base in his fist", steht: true, gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 2, arm: true, depthDefault: 2, neg: ["no toy turned around", "no man lying on her back"] },
        { id: "dv_sie_selbst", label: "Sie führt selbst, du filmst", orte: orte("lie", "sitz"), text: "she lies or sits with her legs open and holds the toy herself, base in her own fist, the tip towards her", gesicht: "vorn", cams: UNTEN, haende: 0, depthDefault: 2, neg: ["no second pair of hands"] },
        { id: "dv_macro", label: "Makro, Toy an ihr", orte: orte("lie"), text: "tight close-up on her opening around the toy, fingers at the base, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no base first", "no full body"] },
      ],
    },

    oral: {
      label: "oral",
      braucht: ["sie", "er"],
      ziel: "her lips",
      depthDefault: 2,
      tiefe: D_DILDO,
      neg: ["no suction cup in her mouth", "no second toy"],
      stellungen: [
        { id: "do_knien", label: "Sie kniet vor dir, du hältst das Toy", orte: orte("lie"), text: "she kneels in front of him, head tipped back, he guides the tip between her lips, base in his fist, his other hand in her hair, his forearm in frame", gesicht: "vorn", cams: MUND, haende: 2, arm: true, depthDefault: 2, neg: ["no toy turned around"] },
        { id: "do_liegend", label: "Sie liegt, Kopf zu dir, du hältst das Toy", orte: orte("lie"), text: "she lies on her back with her head tipped towards him, mouth open, he guides the tip in from above, base in his fist, his other hand under her neck", gesicht: "vorn", cams: VORN, haende: 2, arm: true, depthDefault: 2, neg: ["no head resting flat"] },
        { id: "do_sie_selbst", label: "Sie führt es selbst in den Mund, du filmst", orte: orte("lie", "steh"), text: "she holds the toy herself with the tip at her lips, base in her own fist, eyes up", gesicht: "vorn", cams: KUSS, haende: 0, depthDefault: 2, neg: ["no second pair of hands"] },
        { id: "do_macro", label: "Makro, Toy am Mund", orte: orte("lie"), text: "tight close-up on her lips around the tip, his fingers at the base, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full body"] },
      ],
    },

    anal: {
      label: "anal",
      braucht: ["sie", "er"],
      ziel: "her anus",
      depthDefault: 1,
      tiefe: D_DILDO,
      neg: ["no dry rim", "no base hidden behind his fist", "no second toy"],
      stellungen: [
        { id: "da_vier", label: "Sie auf allen vieren, du kniest hinter ihr", orte: orte("vier"), text: "she is on all fours, chest low, back arched, head turned back, he kneels behind her, one hand spreading her cheek, the tip at her anus, base in his fist, his forearm in frame", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 2, arm: true, depthDefault: 1, neg: ["no straight arms", "no tip outside her"] },
        { id: "da_ruecken", label: "Sie auf dem Rücken, Beine hoch, du kniest davor", orte: orte("lie"), text: "she lies on her back, both knees up and open, he kneels between her legs, one hand steadying her thigh, the tip at her anus, base in his fist, her vulva free below", gesicht: "vorn", cams: VORN, haende: 2, arm: true, depthDefault: 1, neg: ["no legs lying flat", "no tip outside her"] },
        { id: "da_sie_selbst", label: "Sie führt selbst ein, du filmst", orte: orte("lie"), text: "she lies on her side with the upper knee pulled up and holds the toy herself, base in her own fist, eyes down on it", gesicht: "vorn", cams: UNTEN, haende: 0, depthDefault: 1, neg: ["no second pair of hands"] },
        { id: "da_macro", label: "Makro, Toy am Anus", orte: orte("lie"), text: "tight close-up on her anus and the tip, lubricant at the rim, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 1, neg: ["no full body", "no dry rim"] },
      ],
    },
  },

  doppelt: {
    label: "Penis und Toy",
    personen: [1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "her anus",
    werkzeuge: ["vaginal_toy", "anal_toy"],
    depthDefault: 2,

    vaginal_toy: {
      label: "Toy vorn, Penis hinten",
      braucht: ["sie", "er"],
      ziel: "her anus",
      depthDefault: 2,
      tiefe: D_PENIS,
      neg: ["no toy and penis in the same opening", "no second toy"],
      stellungen: [
        { id: "dpv_ruecken", label: "Sie auf dem Rücken, du über ihr, Toy vorn", orte: orte("lie"), text: "she lies on her back with both knees up, he kneels over her with his pelvis against her anus, her own hand holds the toy in her vagina, the base in her fist", gesicht: "vorn", cams: VORN, haende: 1, depthDefault: 2, neg: ["no two hands of his"] },
        { id: "dpv_vier", label: "Sie auf allen vieren, du hinter ihr, Toy vorn", orte: orte("vier"), text: "she is on all fours, head turned back, he kneels behind her with his pelvis against her anus, she reaches under herself with the toy in her vagina, base in her fist", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 1, depthDefault: 2, neg: ["no toy in the same opening as him"] },
        { id: "dpv_macro", label: "Makro, beide Öffnungen", orte: orte("lie"), text: "tight close-up on both openings, his shaft in the upper one, the toy in the lower one, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full body"] },
      ],
    },

    anal_toy: {
      label: "Penis vorn, Toy hinten",
      braucht: ["sie", "er"],
      ziel: "her opening",
      depthDefault: 2,
      tiefe: D_PENIS,
      neg: ["no toy and penis in the same opening", "no second toy"],
      stellungen: [
        { id: "dpa_ruecken", label: "Sie auf dem Rücken, du über ihr, Toy hinten", orte: orte("lie"), text: "she lies on her back with both knees up, he kneels over her with his pelvis against her vulva, her own hand holds the toy in her anus, base in her fist", gesicht: "vorn", cams: VORN, haende: 1, depthDefault: 2, neg: ["no two hands of his"] },
        { id: "dpa_vier", label: "Sie auf allen vieren, du hinter ihr, Toy hinten", orte: orte("vier"), text: "she is on all fours, head turned back, he kneels behind her with his pelvis against her vulva, she reaches back with the toy in her anus, base in her fist", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 1, depthDefault: 2, neg: ["no toy in the same opening as him"] },
        { id: "dpa_kante", label: "Sie liegt über der Kante, du dahinter, Toy hinten", orte: orte("kante"), text: "she lies on her stomach with her pelvis over the edge, he stands upright behind, only his pelvis against her vulva, she reaches back with the toy in her anus", steht: true, gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 1, depthDefault: 2, neg: ["no gap between the bodies", "no man lying on her back"] },
        { id: "dpa_macro", label: "Makro, beide Öffnungen", orte: orte("lie"), text: "tight close-up on both openings, the toy in the upper one, his shaft in the lower one, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full body"] },
      ],
    },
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
        { id: "so_f_sitz", label: "Sie sitzt, lehnt zurück, Beine gespreizt", orte: orte("sitz"), text: "she sits leaning back on one arm, legs spread wide, two fingers working between her lips, the other hand on her thigh", gesicht: "vorn", cams: UNTEN, haende: 0, depthDefault: 2, neg: ["no closed legs"] },
        { id: "so_f_liegen", label: "Sie liegt auf dem Rücken, ein Knie angehoben", orte: orte("lie"), text: "she lies on her back, one knee pulled up and out, the hand working between her legs, head turned to the lens", gesicht: "vorn", cams: VORN, haende: 0, depthDefault: 2, neg: ["no flat legs"] },
        { id: "so_f_wand", label: "Sie steht an der Wand, ein Bein angehoben", orte: orte("wand"), text: "she stands with her back to the wall, one foot lifted onto something, the hand between her legs, head tipped back", gesicht: "vorn", cams: UNTEN, haende: 0, depthDefault: 2, neg: ["no straight legs"] },
        { id: "so_f_auto", label: "Sie sitzt im Beifahrersitz, Beine gespreizt", orte: orte("auto"), text: "she sits in the passenger seat with the backrest tilted, legs wide on the dashboard edge, two fingers working between her lips", gesicht: "vorn", cams: UNTEN, haende: 0, depthDefault: 2, neg: ["no closed legs"] },
        { id: "so_f_macro", label: "Makro, Finger an der Vulva", orte: orte("lie"), text: "tight close-up on her vulva and two fingers, the other hand pulling a lip open, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full body", "no face"] },
      ],
    },

    toy: {
      label: "Toy",
      braucht: ["sie"],
      ziel: "her opening",
      depthDefault: 2,
      tiefe: D_DILDO,
      neg: ["no second person", "no second toy"],
      stellungen: [
        { id: "so_t_liegen", label: "Sie liegt, führt selbst ein", orte: orte("lie"), text: "she lies on her back, legs open, holding the toy herself with the tip towards her, base in her own fist", gesicht: "vorn", cams: VORN, haende: 0, depthDefault: 2, neg: ["no second pair of hands"] },
        { id: "so_t_sitz", label: "Sie sitzt, Beine gespreizt", orte: orte("sitz"), text: "she sits leaning back on one arm, legs open, the toy in her other hand with the tip towards her", gesicht: "vorn", cams: UNTEN, haende: 0, depthDefault: 2, neg: ["no closed legs"] },
        { id: "so_t_macro", label: "Makro, Toy an ihr", orte: orte("lie"), text: "tight close-up on her opening around the toy, her fingers at the base, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full body"] },
      ],
    },
  },

  show: {
    label: "Show vor ihm",
    personen: [0, 1, 3, 4],
    braucht: ["sie", "er"],
    ziel: "her opening",
    werkzeuge: ["finger", "toy"],
    depthDefault: 2,

    finger: {
      label: "Finger",
      braucht: ["sie", "er"],
      ziel: "her opening",
      depthDefault: 2,
      tiefe: D_FINGER,
      neg: ["no penetration by him", "no second pair of hands"],
      stellungen: [
        { id: "sh_f_liegen", label: "Sie liegt vor dir und macht es sich", orte: orte("lie"), text: "she lies on her back with her legs open towards him, two fingers inside herself, watching him, he sits beside her hip with his hand on her knee", gesicht: "vorn", cams: VORN, haende: 0, depthDefault: 2, neg: ["no his fingers inside her"] },
        { id: "sh_f_sitz", label: "Sie sitzt vor dir und macht es sich", orte: orte("sitz"), text: "she sits leaning back with her legs wide towards him, two fingers working, eyes on him, he sits across from her", gesicht: "vorn", cams: UNTEN, haende: 0, depthDefault: 2, neg: ["no closed legs"] },
        { id: "sh_f_steh", label: "Sie steht vor dir an der Wand", orte: orte("wand"), text: "she stands with her back to the wall and one foot lifted, the hand between her legs, eyes on him, he stands in front of her", steht: true, gesicht: "vorn", cams: KUSS, haende: 0, depthDefault: 2, neg: ["no straight legs"] },
        { id: "sh_f_macro", label: "Makro, ihre Finger", orte: orte("lie"), text: "tight close-up on her vulva and two fingers, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full body"] },
      ],
    },

    toy: {
      label: "Toy",
      braucht: ["sie", "er"],
      ziel: "her opening",
      depthDefault: 2,
      tiefe: D_DILDO,
      neg: ["no his hand on the toy", "no second toy"],
      stellungen: [
        { id: "sh_t_liegen", label: "Sie liegt vor dir und führt selbst ein", orte: orte("lie"), text: "she lies on her back with her legs open towards him, holding the toy herself with the tip at her opening, eyes on him", gesicht: "vorn", cams: VORN, haende: 0, depthDefault: 2, neg: ["no his hand on the toy"] },
        { id: "sh_t_sitz", label: "Sie sitzt vor dir und führt selbst ein", orte: orte("sitz"), text: "she sits leaning back with her legs wide towards him, the toy in her own fist with the tip at her opening", gesicht: "vorn", cams: UNTEN, haende: 0, depthDefault: 2, neg: ["no closed legs"] },
        { id: "sh_t_kante", label: "Sie liegt über der Kante und führt selbst ein", orte: orte("kante"), text: "she lies on her stomach with her pelvis over the edge, holding the toy herself from behind with the tip at her opening", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 0, depthDefault: 2, neg: ["no his hand on the toy"] },
        { id: "sh_t_macro", label: "Makro, Toy an ihr", orte: orte("lie"), text: "tight close-up on her opening around the toy, her fingers at the base, nothing else visible", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full body"] },
      ],
    },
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
      neg: ["no licking the scrotum instead of the anus", "no tongue sticking far out like a spoon", "no gaping anus"],
      stellungen: [
        { id: "rim_vier", label: "Er auf allen vieren, sie kniet hinter ihm", orte: orte("vier"), text: "he is on all fours, chest lowered, back arched down, she kneels behind him between his calves, both hands pulling his cheeks wide apart, her face between them turned up towards the lens, eyes closed", gesicht: "schulter", gesichtPflicht: true, cams: HINTEN_FREI, lage: "rim", haende: 2, depthDefault: 2, neg: ["no penetration", "no hands of his in frame"] },
        { id: "rim_kante", label: "Er sitzt auf der Kante, sie kniet auf dem Boden", orte: orte("kante"), text: "he sits on the edge leaning back on one straight arm, legs spread wide, she kneels on the floor between his knees, head low, one hand on his thigh, her face turned up towards the lens", gesicht: "vorn", gesichtPflicht: true, cams: UNTEN, haende: 1, depthDefault: 1, neg: ["no straight back"] },
        { id: "rim_bauch", label: "Er auf dem Bauch, sie liegt seitlich über ihm", orte: orte("lie"), text: "he lies flat on his stomach, face turned to the side, she lies half over him from the side, elbow propped, one hand lifting his cheek, her face towards the camera", gesicht: "vorn", gesichtPflicht: true, cams: SEIT, haende: 0, depthDefault: 1, neg: ["no lifting the whole hip"] },
        { id: "rim_macro", label: "Makro, Zunge am Anus", orte: orte("lie"), text: "tight close-up on his anus and her tongue, cheeks held apart by her fingers, her chin just above the frame edge", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full bodies", "no blur"] },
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
        { id: "af_vier", label: "Er auf allen vieren, sie kniet hinter ihm", orte: orte("vier"), text: "he is on all fours, chest low, back arched, she kneels behind him, one hand on his hip, the other with the lubricated index finger at his anus, her face beside his hip turned up", gesicht: "schulter", gesichtPflicht: true, cams: HINTEN_FREI, lage: "rim", haende: 2, depthDefault: 1, neg: ["no thumb"] },
        { id: "af_ruecken", label: "Er auf dem Rücken, Bein angehoben, sie kniet neben ihm", orte: orte("lie"), text: "he lies on his back, one knee pulled up and held open by her, she kneels beside his hip turned towards him, one finger working him, her face over her hand", gesicht: "vorn", gesichtPflicht: true, cams: SEIT, haende: 0, depthDefault: 1, neg: ["no flat hips"] },
        { id: "af_kante", label: "Er sitzt auf der Kante, sie kniet davor", orte: orte("kante"), text: "he sits on the edge leaning back on one arm, legs spread, she kneels on the floor between his knees and reaches under him with one finger, her face turned up", gesicht: "vorn", gesichtPflicht: true, cams: UNTEN, haende: 1, depthDefault: 1, neg: ["no straight back"] },
        { id: "af_macro", label: "Makro, Finger am Anus", orte: orte("lie"), text: "tight close-up on his anus and her lubricated index finger, his scrotum below in frame", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 1, neg: ["no full body", "no blur"] },
      ],
    },

    toy: {
      label: "Toy",
      braucht: ["er", "sie"],
      ziel: "his anus",
      depthDefault: 2,
      tiefe: D_DILDO_HIM,
      neg: ["no second toy", "no base hidden behind her fist"],
      stellungen: [
        { id: "ad_vier", label: "Er auf allen vieren, sie führt von hinten ein", orte: orte("vier"), text: "he is on all fours, back arched, she kneels behind him holding the toy by the base, the tip towards him, one hand on his hip, her face beside his hip turned up", gesicht: "schulter", gesichtPflicht: true, cams: HINTEN_FREI, lage: "rim", haende: 2, depthDefault: 2, neg: ["no toy turned around"] },
        { id: "ad_ruecken", label: "Er auf dem Rücken, Beine hoch, sie kniet davor", orte: orte("lie"), text: "he lies on his back, both knees pulled up and open, she kneels between his legs with the tip towards him, base in her fist, her face above her hand", gesicht: "vorn", gesichtPflicht: true, cams: UNTEN, haende: 0, depthDefault: 2, neg: ["no toy upside down"] },
        { id: "ad_kante", label: "Er sitzt auf der Kante, sie kniet davor", orte: orte("kante"), text: "he sits on the edge leaning back on both hands, legs wide, she kneels on the floor and holds the tip towards him, base in her fist, her face turned up", gesicht: "vorn", gesichtPflicht: true, cams: UNTEN, haende: 2, depthDefault: 2, neg: ["no toy above his cock"] },
        { id: "ad_macro", label: "Makro, Toy am Anus", orte: orte("lie"), text: "tight close-up on his anus and the toy, her fingers on the base, lubricant at the rim", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no base first", "no dry rim"] },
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
        { id: "as_vier", label: "Er auf allen vieren, sie steht hinter ihm", orte: orte("vier"), text: "he is on all fours, chest low, she stands upright behind him with the harness on her hips, both hands on his hips, only her pelvis against his, her face above his back", steht: true, gesicht: "schulter", gesichtPflicht: true, cams: HINTEN_FREI, lage: "rim", haende: 2, depthDefault: 3, neg: ["no strap-on in front of the harness", "no woman lying on him"] },
        { id: "as_ruecken", label: "Er auf dem Rücken, Beine über ihren Hüften", orte: orte("lie"), text: "he lies on his back, both legs up over her hips, she kneels between his thighs bent over him, harness straps visible on her hips, her face above him", gesicht: "vorn", gesichtPflicht: true, cams: UNTEN, haende: 0, depthDefault: 3, neg: ["no legs lying flat"] },
        { id: "as_kante", label: "Er liegt über der Kante, sie steht dahinter", orte: orte("kante"), text: "he lies on his stomach with his pelvis over the edge, she stands upright behind the edge with the harness on, only her pelvis against him, one hand on his lower back, her face turned to the lens", steht: true, gesicht: "schulter", gesichtPflicht: true, cams: HINTEN, lage: "rim", haende: 1, depthDefault: 3, neg: ["no gap between hips", "no woman lying on him"] },
        { id: "as_macro", label: "Makro, Übergang Gürtel und Körper", orte: orte("lie"), text: "tight close-up on the point where the strap-on enters his anus, the base against her pelvis, harness strap across her hip", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 3, neg: ["no full bodies", "no gap between base and pelvis"] },
      ],
    },
  },

  zwei_maenner: {
    label: "Zwei Männer",
    personen: [1, 2],
    braucht: ["sie", "er", "dritter"],
    ziel: "her opening",
    werkzeuge: null,
    depthDefault: 2,
    tiefe: D_PENIS,
    neg: ["no third arm per man", "no identical men", "no shaft outside her"],
    stellungen: [
      { id: "zm_doppelt", label: "Sie liegt auf der Seite zwischen zwei Männern", orte: orte("lie"), text: "she lies on her side between them, one man pressed against her front, the other against her back, all three bodies touching, her head turned back", gesicht: "schulter", cams: SEIT, haende: 0, depthDefault: 2, neg: ["no gap between the bodies"] },
      { id: "zm_beide_blasen", label: "Sie kniet zwischen zwei stehenden Männern", orte: orte("steh"), text: "she kneels between two standing men, one shaft in her mouth, the other in her fist, both men close to her", gesicht: "vorn", cams: MUND, haende: 0, depthDefault: 1, neg: ["no empty hands", "no kneeling on both knees apart"] },
      { id: "zm_einer_blaest", label: "Einer liegt, sie bläst, der andere kniet hinter ihr", orte: orte("lie"), text: "one man lies on his back with his shaft at her lips, the other kneels behind her with his pelvis against her, her head turned back", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 0, depthDefault: 2, neg: ["no empty hands"] },
      { id: "zm_vier", label: "Sie auf allen vieren zwischen zwei Männern", orte: orte("vier"), text: "she is on all fours, one man kneels behind her with his pelvis against her, the other kneels in front of her with his shaft at her lips, her head turned back", gesicht: "schulter", cams: HINTEN, lage: "hinten", haende: 0, depthDefault: 2, neg: ["no straight arms"] },
      { id: "zm_macro", label: "Makro, zwei Männer", orte: orte("lie"), text: "tight close-up on her stretched around one man while the second waits at her mouth, both glans in frame", gesicht: "nein", cams: MAKRO, haende: 0, depthDefault: 2, neg: ["no full bodies"] },
    ],
  },
};