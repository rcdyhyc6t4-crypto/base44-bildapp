// Alles in einer Datei: Daten, Grenzen, Pruefungen, Satzbau
// Reihenfolge der Negative: Personen, Koerper, Handlung, Format, Kamera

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
  "no third hand",
  "no second penis",
  "no other person in frame",
  "exactly one man and one woman",
];

export const NEGKOPF = ["no second head", "no second woman", "exactly two heads in frame"];
export const NEGKUSS = ["no kissing mouths", "no face to face kiss", "no mouth on her mouth"];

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

export const NEGPENIS = ["no bent glans", "no swollen shaft", "no missing thumb"];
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

export const MOTIV_FEST = [
  "amateur, real skin, phone photo, natural light, no studio look",
  "shaft, scrotum and vulva hairless",
  "his penis one to one and a half hand widths",
];

// ---------------------------------------------------------------- Orte
export const ORTE = [
  { id: "bett", label: "Bett", k: ["lie", "kante", "sitz"], text: "auf einem Bett mit weisser Bettwaesche" },
  { id: "bettkante", label: "Bettkante", k: ["kante"], text: "ueber der Bettkante, Fussboden davor" },
  { id: "sofa", label: "Sofa", k: ["lie", "sitz", "kante"], text: "auf einem grauen Stoffsofa" },
  { id: "sessel", label: "Sessel", k: ["sitz", "sitz_hoch"], text: "in einem breiten Sessel" },
  { id: "stuhl", label: "Stuhl", k: ["sitz", "sitz_hoch"], text: "auf einem Holzstuhl" },
  { id: "tisch", label: "Tisch", k: ["kante", "sitz_hoch"], text: "auf einer Kante des Esstisches" },
  { id: "kueche", label: "Kuechentheke", k: ["sitz_hoch", "steh", "wand"], text: "an der Kuechentheke" },
  { id: "dusche", label: "Dusche", k: ["steh", "wand"], text: "in der Dusche, gekachelte Wand" },
  { id: "wand", label: "Wand", k: ["steh", "wand"], text: "an der Zimmerwand" },
  { id: "auto", label: "Auto", k: ["sitz", "auto"], text: "auf dem Ruecksitz eines Autos" },
  { id: "treppe", label: "Treppe", k: ["sitz", "kante"], text: "auf einer Treppenstufe" },
  { id: "boden", label: "Boden", k: ["lie", "vier"], text: "auf einem Teppich am Boden" },
  { id: "wiese", label: "Wiese", k: ["lie", "vier"], text: "auf einer Decke im Gras" },
];

export const orte = (k) => (k ? ORTE.filter((o) => o.k.includes(k)) : ORTE);

// ---------------------------------------------------------------- Haltungen
// k darf eine Liste sein: eine Stellung kann an mehreren Ortsarten gehen.
export const HALTUNGEN = [
  { id: "ruecken", label: "Sie liegt auf dem Ruecken", k: ["lie"], gesicht: "vorn", text: "sie liegt auf dem Ruecken, Beine geoeffnet, er zwischen ihren Schenkeln" },
  { id: "bauch", label: "Sie liegt auf dem Bauch", k: ["lie"], gesicht: "nein", text: "sie liegt auf dem Bauch, Becken angehoben, er kniet dahinter" },
  { id: "seitlich", label: "Sie liegt seitlich", k: ["lie"], gesicht: "schulter", text: "sie liegt auf der Seite, oberes Bein angewinkelt, er hinter ihr" },
  { id: "neunundsechzig", label: "Sie liegt verkehrt herum ueber dir", k: ["lie"], gesicht: "schulter",
    einKoerper: "ein Frauenkoerper: ihr Kopf am Schaft, ihr Koerper von dort ueber seine Brust, ihr Becken ueber seinem Gesicht, ihre Knie neben seinen Ohren",
    text: "er liegt auf dem Ruecken, sie verkehrt herum ueber ihm, ihr Mund am Schaft, der Schaft gerade zu seinem Becken, sein Mund auf ihrer Vulva, Lippen um die Klitoris, nicht auf ihrem Mund" },
  { id: "vier", label: "Sie auf allen vieren", k: ["vier"], gesicht: "nein", text: "sie stuetzt auf Haenden und Knien, Ruecken durchgedrueckt, er kniet hinter ihr" },
  { id: "kante_lieg", label: "Sie liegt mit dem Kopf ueber der Kante", k: ["kante"], gesicht: "schulter", text: "sie liegt auf der Kante, Kopf haengt nach unten, er steht davor" },
  { id: "kante_sitz", label: "Sie sitzt auf der Kante", k: ["kante"], gesicht: "vorn", text: "sie sitzt breitbeinig auf der Kante, Fuesse am Boden, er dazwischen" },
  { id: "kante_steht", label: "Sie steht vorn ueber gebeugt", k: ["kante"], gesicht: "schulter", steht: true, text: "sie steht vorn ueber gebeugt, Haende aufgestuetzt, er steht aufrecht hinter ihr" },
  { id: "knieend", label: "Sie kniet vor dir", k: ["kante", "steh", "sitz", "lie"], gesicht: "vorn", text: "sie kniet vor ihm, Oberkoerper aufgerichtet, Gesicht zu ihm, seine Haende an ihrem Kopf" },
  { id: "sitz_schoss", label: "Sie sitzt auf ihm", k: ["sitz"], gesicht: "vorn", text: "sie sitzt auf seinem Schoss, Gesicht zu ihm" },
  { id: "sitz_reiten", label: "Sie reitet auf ihm", k: ["sitz"], gesicht: "vorn", text: "sie reitet auf ihm, Oberkoerper aufgerichtet, Gesicht zur Kamera" },
  { id: "hoch_sitz", label: "Sie sitzt erhoeht", k: ["sitz_hoch"], gesicht: "vorn", text: "sie sitzt erhoeht, Becken auf der Kante, Beine herab" },
  { id: "steht_vorn", label: "Sie steht, er von vorn", k: ["steh"], gesicht: "vorn", text: "sie steht, ein Bein angehoben, er steht vor ihr" },
  { id: "steht_wand", label: "Sie steht an der Wand", k: ["wand"], gesicht: "schulter", text: "sie steht mit dem Ruecken an der Wand, er vor ihr" },
  { id: "steht_hinten", label: "Sie steht, er von hinten", k: ["steh"], gesicht: "nein", text: "sie steht vorn ueber gebeugt, er steht aufrecht hinter ihr" },
  { id: "auto_sitz", label: "Sie sitzt im Auto", k: ["auto"], gesicht: "vorn", text: "sie sitzt auf dem Ruecksitz, Tuer offen, Beine heraus" },
];

export const haltungSatz = (id) => HALTUNGEN.find((h) => h.id === id)?.text || "";

const ks = (h) => (Array.isArray(h?.k) ? h.k : h?.k ? [h.k] : []);

// ---------------------------------------------------------------- Tiefe
export const TIEFE_ANKER = {
  0: "Eichel am Eingang, nichts innen",
  1: "Eichel und vordere Haelfte innen, hintere Haelfte draussen, kein Spalt",
  2: "Schaft bis zur Basis innen, sein Becken flach an ihr, nur die Hoden draussen",
  3: "bis zum Anschlag innen, Becken presst sie platt, nichts vom Schaft zu sehen",
};

export const TIEFE_TEXT = { 0: "nur anreiben", 1: "halb drin", 2: "ganz drin", 3: "tief" };

const LOCH = { v: "ihrer Vagina", a: "ihrem Po", m: "ihrem Mund" };

export const einfuhrSatz = (tiefe, loch = "v") => {
  const l = LOCH[loch] || LOCH.v;
  const t = Number(tiefe) || 0;
  if (loch === "m") return "Lippen hinter der Eichel, Schaft bis zur Haelfte im Mund, ihre Hand am Schaftansatz";
  if (t === 0) return `Eichel liegt am Eingang ${l} an, nichts innen`;
  if (t === 1) return `Eichel und vordere Haelfte stecken in ${l}, hintere Haelfte draussen, kein Spalt zwischen Becken und Koerper`;
  if (t === 2) return `Schaft steckt bis zur Basis in ${l}, sein Becken flach an ihr, nur Hoden draussen, kein Spalt`;
  return `er steckt bis zum Anschlag in ${l}, Becken presst sie platt, nichts vom Schaft zu sehen`;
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
  const h = hand === "l" ? "linke" : "rechte";
  const n = Number(anzahl) === 1 ? "ein Finger" : Number(anzahl) === 2 ? "zwei Finger zusammen" : "drei Finger zusammen";
  const wem = wer === "er" ? "seine" : "ihre";
  const l = LOCH[loch] || LOCH.v;
  const daumen = loch === "a" ? "Daumen spreizt die Backe" : "Daumen auf der Klitoris";
  return `${wem} ${h} Hand zwischen den Beinen, ${n} bis zum zweiten Glied in ${l}, ${daumen}`;
};

// ---------------------------------------------------------------- Haende
export const haendeText = ({ fingerAktiv = false, quelle = 2, sieHand = null }) => {
  const teile = [];
  if (fingerAktiv) {
    const frei = sieHand === "l" ? "rechte" : "linke";
    teile.push(`ihre fingernde Hand bleibt zwischen den Beinen, die ${frei} liegt auf`);
  } else {
    teile.push("ihre linke Hand aufgestuetzt, ihre rechte am Oberschenkel");
  }
  if (quelle === 1) teile.push("seine linke haelt das Handy, seine rechte an ihrer Huefte");
  else if (quelle === 3) teile.push("ihre freie Hand haelt das Handy, seine rechte an ihrer Huefte");
  else teile.push("seine rechte an ihrer Huefte, seine linke aufgestuetzt");
  teile.push("keine Hand unbenutzt");
  return teile.join(", ");
};

// ---------------------------------------------------------------- Toys
export const TOYS = [
  { id: "vib_klein", label: "Kleiner Vibrator", oeffnung: ["v"], text: "ein kleiner rosa Vibrator, 12 cm" },
  { id: "dildo_glas", label: "Glasdildo", oeffnung: ["v", "a"], text: "ein klarer Glasdildo, runde Spitze, 18 cm" },
  { id: "plug_metall", label: "Metallplug", oeffnung: ["a"], text: "ein kleiner Metallplug, silbern" },
  { id: "plug_silikon", label: "Silikonplug", oeffnung: ["a"], text: "ein schwarzer Silikonplug" },
  { id: "kette", label: "Analkette", oeffnung: ["a"], text: "eine silberne Analkette" },
  { id: "strap", label: "Umschnallgurt", oeffnung: ["v", "a"], text: "ein schwarzer Umschnallgurt" },
];

export const toysFuer = (loch) => TOYS.filter((t) => t.oeffnung.includes(loch));

export const toySatz = (id) => {
  const t = TOYS.find((x) => x.id === id);
  if (!t) return "";
  return `${t.text}, runde Spitze voran innen, Fuss zeigt nach draussen`;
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
  ich_koerper: "POV, Kamera am Kopf des Mannes, sein Unterkoerper und Penis unten im Bild, Blick ueber seinen Koerper auf sie",
  ich_nah: "Makro, Kamera dicht am Kontaktpunkt, nur die Stelle scharf, kein Gesicht",
  ich_oben: "POV von oben, ihr Gesicht oben nach oben gekippt, Blick in die Linse, Koerper darunter, sein Penis von der Seite unten",
  handy_neben: "Handy steht seitlich neben beiden, beide Koerper ganz im Bild",
  handy_vorn: "Handy steht frontal vor beiden auf einer Ablage, beide Gesichter sichtbar",
  handy_hinten: "Handy steht hinter dem Mann, Blick ueber seine Schulter auf sie",
  sie_handy: "sie haelt das Handy, frontal aus ihrer Hand, sein Koerper von vorn",
};

export const FORMAT = { "9:16": "Hochformat 9:16", "4:3": "Format 4:3", "16:9": "Querformat 16:9" };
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

// ---------------------------------------------------------------- Ausdruck, Sperma, Squirt
export const AUSDRUCK = [
  { id: "erregt", label: "erregt", text: "erregter Gesichtsausdruck, Brauen gerunzelt" },
  { id: "mund_offen", label: "Mund offen", text: "Mund offen, leises Stoehnen" },
  { id: "augen_zu", label: "Augen zu", text: "Augen geschlossen, geniessend" },
  { id: "blick", label: "Blick in die Kamera", text: "Blick direkt in die Kamera" },
  { id: "zusammen", label: "Zaehne zusammen", text: "Zaehne zusammengebissen" },
  { id: "ruhig", label: "ruhig", text: "ruhiger Gesichtsausdruck" },
];

export const SPERMA = [
  { id: "bauch", label: "auf den Bauch", text: "er spritzt auf ihren Bauch, weisse Tropfen auf der Haut, sein Penis draussen" },
  { id: "po", label: "auf den Po", text: "er spritzt auf ihren Po, weisse Tropfen auf den Backen" },
  { id: "brust", label: "auf die Brust", text: "er spritzt auf ihre Brust, Tropfen auf der Haut" },
  { id: "gesicht", label: "ins Gesicht", text: "er spritzt auf ihr Gesicht, Tropfen auf Wange und Lippen" },
  { id: "mund", label: "in den Mund", text: "er spritzt in ihren offenen Mund, Zunge heraus" },
  { id: "in_ihr", label: "in ihr", text: "er kommt in ihr, Sperma laeuft am Eingang heraus" },
];

export const SQUIRT = [
  { id: "davor", label: "kurz davor", text: "sie ist kurz davor, Fluessigkeit glitzert am Eingang" },
  { id: "spritzt", label: "spritzt", text: "sie spritzt, klare Fluessigkeit schiesst heraus, Spritzer auf seiner Hand" },
];

export const ausdruckSatz = (id) => AUSDRUCK.find((a) => a.id === id)?.text || "";
export const spermaSatz = (id) => SPERMA.find((s) => s.id === id)?.text || "";
export const squirtSatz = (id) => SQUIRT.find((s) => s.id === id)?.text || "";

// ---------------------------------------------------------------- Handlungen
export const AKTE = [
  { id: "blasen", label: "Sie kniet vor dir, Penis im Mund", k: ["kante", "sitz", "sitz_hoch", "steh", "wand", "auto"], hand: null, mund: "sie", loch: "m", tiefe: true,
    text: "sie hat seinen Penis im Mund, Lippen hinter der Eichel, Schaft nass, Zunge an der Unterseite, ihre Hand am Schaftansatz" },
  { id: "lecken", label: "Du leckst sie", k: ["lie", "kante", "sitz_hoch"], hand: null, mund: "er", loch: null, tiefe: false,
    text: "sein Mund auf ihrer Vulva, Lippen um die Klitoris, Zunge flach darueber" },
  { id: "neunundsechzig", label: "69, sie liegt verkehrt herum über dir", k: ["lie"], nurHaltung: "neunundsechzig", hand: null, mund: "beide", loch: null, tiefe: false,
    text: "gegenseitig, keiner kuesst" },
  { id: "fingern_v", label: "Sie fingert sich", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand", "auto"], hand: "sie", mund: null, loch: "v", tiefe: false,
    text: "sie fingert sich selbst" },
  { id: "fingern_a", label: "Sie fingert sich im Po", k: ["lie", "vier", "kante", "sitz_hoch"], hand: "sie", mund: null, loch: "a", tiefe: false,
    text: "sie fingert sich selbst im Po" },
  { id: "er_fingert_v", label: "Du fingerst sie", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand", "auto"], hand: "er", mund: null, loch: "v", tiefe: false,
    text: "er fingert sie" },
  { id: "er_fingert_a", label: "Du fingerst sie im Po", k: ["lie", "vier", "kante", "sitz_hoch"], hand: "er", mund: null, loch: "a", tiefe: false,
    text: "er fingert sie im Po" },
  { id: "penis_v", label: "Penis in der Vagina", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand", "auto"], hand: null, mund: null, loch: "v", tiefe: true,
    text: "er dringt mit dem Penis in sie ein" },
  { id: "penis_a", label: "Penis im Po", k: ["lie", "vier", "kante", "sitz_hoch", "steh", "wand"], hand: null, mund: null, loch: "a", tiefe: true, gesicht: true,
    text: "er dringt mit dem Penis in ihren Po ein" },
  { id: "toy_v", label: "Toy in der Vagina", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand", "auto"], hand: "sie", mund: null, loch: "v", tiefe: true,
    text: "ein Toy dringt in ihre Vagina" },
  { id: "toy_a", label: "Toy im Po", k: ["lie", "vier", "kante", "sitz_hoch"], hand: "sie", mund: null, loch: "a", tiefe: true,
    text: "ein Toy dringt in ihren Po" },
  { id: "handjob", label: "Sie macht dir mit der Hand", k: ["lie", "kante", "sitz", "sitz_hoch", "steh", "wand"], hand: "sie", mund: null, loch: null, tiefe: false,
    text: "ihre Faust um seinen Schaft, Daumen ueber die Eichel, Schaft aufrecht" },
  { id: "rimming", label: "Du leckst sie am Po", k: ["lie", "vier"], hand: "er", mund: "er", loch: null, tiefe: false,
    text: "seine Zunge an ihrem After, Haende spreizen die Backen" },
  { id: "sie_an_ihm", label: "Sie leckt dich am Po", k: ["lie", "kante", "sitz_hoch"], hand: "sie", mund: "sie", loch: null, tiefe: false,
    text: "ihre Zunge an Hodensack und After, er steht oder kniet vorn ueber" },
  { id: "anreiben", label: "Nur anreiben, nicht eindringen", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand", "auto"], hand: null, mund: null, loch: "v", tiefe: false,
    text: "seine Eichel reibt aussen ueber ihre Vulva" },
  { id: "masturbiert", label: "Sie macht es sich selbst", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand"], hand: "sie", mund: null, loch: "v", tiefe: false,
    text: "sie macht es sich selbst, zwei Finger in der Vagina, Handballen auf der Klitoris, rueckwaerts abgestuetzt" },
  { id: "solo", label: "Sie allein, du filmst", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand"], hand: "sie", mund: null, loch: "v", tiefe: false,
    text: "sie allein im Bild, er nur Kamera" },
];

export const ART = AKTE;
export const ART_TEXT = (id) => AKTE.find((a) => a.id === id)?.text || "";
export const aktSatz = ART_TEXT;
export const aktLabel = (id) => AKTE.find((a) => a.id === id)?.label || "";

export const ART_ORDER = ["blasen", "lecken", "neunundsechzig", "fingern_v", "fingern_a", "er_fingert_v", "er_fingert_a", "penis_v", "penis_a", "toy_v", "toy_a", "handjob", "rimming", "sie_an_ihm", "anreiben", "masturbiert", "solo"];

// ---------------------------------------------------------------- Welche Handlung geht in welcher Stellung
// Grund: liegt der Penis in ihr, kann sie nicht blasen; kniet sie, kann er nicht lecken.
export const HALTUNG_AKTE = {
  ruecken: ["lecken", "fingern_v", "fingern_a", "er_fingert_v", "er_fingert_a", "penis_v", "penis_a", "toy_v", "toy_a", "anreiben", "masturbiert", "solo", "handjob"],
  bauch: ["fingern_a", "er_fingert_a", "penis_v", "penis_a", "toy_a", "anreiben", "rimming", "solo"],
  seitlich: ["fingern_v", "er_fingert_v", "penis_v", "penis_a", "toy_v", "anreiben", "masturbiert", "solo"],
  neunundsechzig: ["neunundsechzig"],
  vier: ["fingern_v", "fingern_a", "er_fingert_v", "er_fingert_a", "penis_v", "penis_a", "toy_v", "toy_a", "anreiben", "rimming", "solo"],
  kante_lieg: ["blasen", "handjob", "sie_an_ihm", "penis_v", "penis_a", "anreiben"],
  kante_sitz: ["blasen", "handjob", "lecken", "penis_v", "penis_a", "anreiben", "masturbiert", "solo"],
  kante_steht: ["penis_v", "penis_a", "anreiben", "rimming", "solo"],
  knieend: ["blasen", "handjob", "sie_an_ihm"],
  sitz_schoss: ["penis_v", "penis_a", "anreiben"],
  sitz_reiten: ["penis_v", "penis_a", "anreiben"],
  hoch_sitz: ["blasen", "handjob", "sie_an_ihm", "lecken", "penis_v", "penis_a", "anreiben", "masturbiert", "solo"],
  steht_vorn: ["blasen", "lecken", "handjob", "penis_v", "penis_a", "anreiben"],
  steht_wand: ["blasen", "handjob", "penis_v", "penis_a", "anreiben"],
  steht_hinten: ["penis_v", "penis_a", "anreiben", "rimming"],
  auto_sitz: ["blasen", "handjob", "penis_v", "penis_a", "anreiben"],
};

export const passt = (aktId, haltungId) => {
  const liste = HALTUNG_AKTE[haltungId];
  return Array.isArray(liste) ? liste.includes(aktId) : false;
};

export const quellenFuer = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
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
  solo: ["selbst", "nah", "oben", "seitlich", "vorn", "hinten", "sie"],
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
export const moeglich = (aktId, ortId, haltungId, quelle) => {
  const a = AKTE.find((x) => x.id === aktId);
  const h = HALTUNGEN.find((x) => x.id === haltungId);
  const o = ORTE.find((x) => x.id === ortId);
  if (!a || !h) return true;
  if (a.nurHaltung && a.nurHaltung !== h.id) return false;
  if (!passt(aktId, h.id)) return false;
  if (!ks(h).some((k) => a.k.includes(k))) return false;
  if (o && !ks(h).some((k) => o.k.includes(k))) return false;
  if (a.hand === "sie" && (quelle === 1 || quelle === 3)) return false;
  if (a.hand === "er" && quelle === 1) return false;
  if (a.mund === "sie" && quelle === 3) return false;
  return true;
};

export const akteFuer = (ortId, haltungId, quelle) => AKTE.filter((a) => moeglich(a.id, ortId, haltungId, quelle));

export const haltungenFuer = (ortId, aktId, quelle) => {
  const o = ORTE.find((x) => x.id === ortId);
  if (!o) return [];
  return HALTUNGEN.filter((h) => ks(h).some((k) => o.k.includes(k)) && moeglich(aktId, ortId, h.id, quelle));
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
  ort: null, haltung: null, akt: null, tiefe: 1, loch: "v", cam: "ich_koerper",
  quelle: 1, hand: "r", anzahl: 2, toy: null,
  ausdruck: null, sperma: null, squirt: null,
  bilder: [], meine: [], sieSet: null,
});

export const refIds = (wahl) => {
  const ids = [...(wahl?.bilder || []), ...(wahl?.meine || [])];
  return [...new Set(ids)].filter(Boolean);
};

export const refsText = (wahl) => {
  const teile = [
    "bodies and skin only from the picked reference images",
    "one woman and one man",
    "nobody else behind her",
    "both shaved smooth",
  ];
  if (wahl?.akt === "solo") teile.push("he is only the camera");
  return teile.join(", ");
};

export const personenText = (wahl) => {
  const teile = ["beide nackt", "Haut mit Poren"];
  if (wahl?.akt === "solo") teile.push("er nicht im Bild");
  return teile.join(", ");
};

const kontaktSatz = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  if (!a) return "";
  const teile = [a.text];
  if (wahl.akt === "penis_v" || wahl.akt === "penis_a" || wahl.akt === "anreiben") {
    teile.push(einfuhrSatz(wahl.akt === "anreiben" ? 0 : wahl.tiefe, wahl.loch));
  } else if (wahl.akt === "blasen") {
    teile.push(einfuhrSatz(1, "m"));
  } else if (wahl.akt === "toy_v" || wahl.akt === "toy_a") {
    teile.push(toySatz(wahl.toy));
    if (wahl.tiefe) teile.push(TIEFE_ANKER[wahl.tiefe] || "");
  } else if (wahl.akt.startsWith("fingern") || wahl.akt.startsWith("er_fingert")) {
    teile.push(fingerSatz({ wer: wahl.akt.startsWith("er_") ? "er" : "sie", hand: wahl.hand, loch: wahl.loch, anzahl: wahl.anzahl }));
  }
  if (wahl.squirt) teile.push(squirtSatz(wahl.squirt));
  if (wahl.sperma) teile.push(spermaSatz(wahl.sperma));
  return teile.filter(Boolean).join(", ");
};

export const buildPrompt = (wahl) => {
  const ort = ORTE.find((o) => o.id === wahl?.ort);
  const haltung = HALTUNGEN.find((h) => h.id === wahl?.haltung);
  const akt = AKTE.find((a) => a.id === wahl?.akt);
  const teile = [];

  teile.push(KAMERA_TEXT[wahl?.cam] || KAMERA_TEXT.ich_koerper);
  teile.push(FORMAT[formatFuer(wahl?.cam)]);
  teile.push(`Gesicht: ${gesichtLage(wahl)}`);
  if (wahl?.ausdruck) teile.push(ausdruckSatz(wahl.ausdruck));
  if (ort) teile.push(ort.text);
  if (akt) teile.push(kontaktSatz(wahl));
  if (haltung) {
    teile.push(haltungSatz(haltung.id));
    if (haltung.einKoerper) teile.push(haltung.einKoerper);
    if (haltung.steht) teile.push("er steht aufrecht draussen, nur Becken und Haende reichen hinein, niemand liegt auf ihr");
  }

  const fingerAktiv = !!wahl?.akt && (wahl.akt.startsWith("fingern") || wahl.akt.startsWith("er_fingert") || wahl.akt === "masturbiert");
  teile.push(haendeText({ fingerAktiv, quelle: wahl?.quelle, sieHand: wahl.hand }));

  teile.push(refsText(wahl));
  teile.push(personenText(wahl));
  teile.push(MOTIV_FEST.join(", "));
  teile.push("off-centre, slightly crooked");

  return schneide(teile.filter(Boolean).join(", "), GRENZE);
};

export const buildNeg = (wahl) => {
  const a = AKTE.find((x) => x.id === wahl?.akt);
  const liste = [...NEGEINZEL];

  if (wahl?.akt === "neunundsechzig") liste.push(...NEGKOPF);
  if (a?.tiefe && wahl?.akt !== "anreiben") liste.push(...NEGEINFUHR);
  if (a && (a.id.startsWith("fingern") || a.id.startsWith("er_fingert") || a.id === "masturbiert")) liste.push(...NEGFINGER);
  if (["neunundsechzig", "blasen", "lecken", "sie_an_ihm"].includes(wahl?.akt)) liste.push(...NEGKUSS);
  if (wahl?.akt === "toy_v" || wahl?.akt === "toy_a") liste.push(...NEGTOY, ...NEGDILDO);
  if (wahl?.akt !== "solo") liste.push(...NEGPENIS);
  liste.push(...NEGACHSE, ...NEGARM);

  if (!wahl?.sperma && wahl?.akt !== "masturbiert" && wahl?.akt !== "solo") liste.push(...NEGSPERMA);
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
  zeilen.push(`Bilder: ${(wahl?.bilder || []).length} von ihr, ${(wahl?.meine || []).length} von dir`);
  zeilen.push(`Ort: ${ort?.label || "offen"}`);
  zeilen.push(`Stellung: ${haltung?.label || "offen"}`);
  zeilen.push(`Handlung: ${akt?.label || "offen"}`);
  if (akt?.tiefe && wahl?.akt !== "anreiben") zeilen.push(`Tiefe: ${TIEFE_TEXT[wahl?.tiefe] || "halb"}`);
  if (wahl?.akt === "toy_v" || wahl?.akt === "toy_a") zeilen.push(`Toy: ${TOYS.find((t) => t.id === wahl?.toy)?.label || "offen"}`);
  if (akt && (akt.id.startsWith("fingern") || akt.id.startsWith("er_fingert"))) {
    zeilen.push(`Finger: ${wahl?.anzahl}, ${wahl?.hand === "l" ? "linke" : "rechte"} Hand`);
  }
  if (wahl?.ausdruck) zeilen.push(`Ausdruck: ${AUSDRUCK.find((x) => x.id === wahl.ausdruck)?.label}`);
  if (wahl?.squirt) zeilen.push(`Squirt: ${SQUIRT.find((x) => x.id === wahl.squirt)?.label}`);
  if (wahl?.sperma) zeilen.push(`Sperma: ${SPERMA.find((x) => x.id === wahl.sperma)?.label}`);
  zeilen.push(`Format: ${formatFuer(wahl?.cam)}`);
  zeilen.push(`Gesicht: ${gesichtLage(wahl)}`);
  if (wahl?.cam && wahl?.akt && istEdge(wahl.akt, wahl.cam)) zeilen.push("Grenzfall: Kontakt liegt knapp im Bild");
  return zeilen.join("\n");
};

export const fehltListe = (wahl) => {
  const fehlt = [];
  if (!(wahl?.bilder || []).length) fehlt.push("Bild von ihr");
  if (!(wahl?.meine || []).length) fehlt.push("dein Bild");
  if (!wahl?.ort) fehlt.push("Ort");
  if (!wahl?.haltung) fehlt.push("Stellung");
  if (!wahl?.akt) fehlt.push("Handlung");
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
  if (neu.haltung && neu.akt && !passt(neu.akt, neu.haltung)) {
    const h = HALTUNGEN.find((x) => x.id === neu.haltung);
    if (!h) neu.haltung = null;
    else if (!HALTUNG_AKTE[h.id]) neu.haltung = null;
  }
  if (neu.akt) neu.cam = kameraNach(neu.akt, neu.cam, CAMS);
  const q = quellenFuer(neu);
  if (!q.includes(neu.quelle)) neu.quelle = q[0];
  return neu;
};

// ---------------------------------------------------------------- Listen fuer die Oberflaeche
export const BLOECKE = [
  { id: "bilder", label: "Ihr Bild" },
  { id: "meine", label: "Dein Bild" },
  { id: "ort", label: "Ort" },
  { id: "haltung", label: "Stellung" },
  { id: "art", label: "Handlung" },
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
export const SPIELART = [{ id: "paar", label: "mit ihm" }, { id: "solo", label: "sie allein" }];
export const SPIELART_TEXT = { paar: "mit ihm", solo: "sie allein" };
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
  { id: "cam_third_hinten", label: "hinter uns", klasse: "hinten", cam: "handy_hinten" },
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