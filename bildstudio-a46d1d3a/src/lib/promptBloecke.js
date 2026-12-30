// Grunddaten, Grenzen und Pruefungen fuer den Promptbaukasten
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
  "no glans waiting at the entrance while it should be inside",
  "no penis in front of her instead of inside her",
  "no pelvis pulled back",
];

export const NEGFINGER = [
  "no fingers in her mouth",
  "no hand at her cheek",
  "no fingers resting on her belly instead of inside",
  "no fingers in the wrong hole",
  "no spread fingers, no fist",
  "no long fingernails",
];

export const NEGPENIS = ["no bent glans", "no swollen shaft", "no missing thumb", "no penis shorter than a hand width"];
export const NEGACHSE = ["no twisted torso", "no head turned backwards", "no impossible hip angle"];
export const NEGARM = ["no arm through the body", "no third arm", "no hand without an owner"];
export const NEGTOY = ["no toy held in the hand instead of inserted", "no toy floating", "no second toy", "no toy with the base inside"];
export const NEGDILDO = ["no dildo hanging in front of the body", "no dildo pointing sideways", "no gap between dildo and body"];
export const NEGREF = ["no different body", "no different face", "no other woman"];
export const NEGGESICHT = ["no cropped face", "no face turned away"];
export const TIEFE_NEG = ["no glans outside the body", "no shallow tip only"];
export const ART_NEG = ["no wrong hole", "no second act"];
export const SPIELART_NEG = ["no second man", "no man in frame"];
export const ACHSE_NEG = ["no wrong angle", "no wide shot when close is wanted"];
export const ANSCHNITT_NEG = ["no cropped limbs", "no cut off head", "no cut off hands"];

export const MOTIV_FEST = [
  "amateur photo, real skin with pores and small flaws",
  "shot on a phone, slightly soft, natural window light",
  "no studio look, no glossy skin, no plastic",
  "shaved pubic area on both, his penis shaved",
  "his penis one to one and a half hand widths, natural girth",
];

// ---------------------------------------------------------------- Orte
// K = lie, vier, kante, sitz, sitz_hoch, steh, wand, auto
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
export const HALTUNGEN = [
  { id: "ruecken", label: "Sie liegt auf dem Ruecken", k: "lie", gesicht: "vorn", text: "sie liegt auf dem Ruecken, Beine geoeffnet, er zwischen ihren Schenkeln" },
  { id: "bauch", label: "Sie liegt auf dem Bauch", k: "lie", gesicht: "nein", text: "sie liegt auf dem Bauch, Becken leicht angehoben, er kniet dahinter" },
  { id: "seitlich", label: "Sie liegt seitlich", k: "lie", gesicht: "schulter", text: "sie liegt auf der Seite, oberes Bein angewinkelt, er liegt hinter ihr" },
  { id: "neunundsechzig", label: "Sie liegt verkehrt herum ueber dir", k: "lie", gesicht: "schulter",
    einKoerper: "ein Frauenkoerper: ihr Kopf am Schaft, ihr Koerper laeuft von dort ueber seine Brust, ihr Becken ueber seinem Gesicht, ihre Knie links und rechts neben seinen Ohren auf dem Boden",
    text: "er liegt auf dem Ruecken, sie liegt verkehrt herum ueber ihm, ihr Mund am Schaft, der Schaft zeigt in gerader Linie zu seinem Becken, sein Mund auf ihrer Vulva, die Lippen um ihre Klitoris, nicht auf ihrem Mund" },
  { id: "vier", label: "Sie auf allen vieren", k: "vier", gesicht: "nein", text: "sie stuetzt auf Haenden und Knien, Ruecken durchgedrueckt, er kniet hinter ihr" },
  { id: "kante_lieg", label: "Sie liegt mit dem Kopf ueber der Kante", k: "kante", gesicht: "schulter", text: "sie liegt auf der Kante, Kopf und Schultern haengen nach unten, er steht davor" },
  { id: "kante_sitz", label: "Sie sitzt auf der Kante", k: "kante", gesicht: "vorn", text: "sie sitzt breitbeinig auf der Kante, Fuesse am Boden, er steht dazwischen" },
  { id: "kante_steht", label: "Sie steht vorn ueber gebeugt", k: "kante", gesicht: "schulter", steht: true, text: "sie steht vorn ueber gebeugt, Haende aufgestuetzt, er steht aufrecht hinter ihr" },
  { id: "sitz_schoss", label: "Sie sitzt auf ihm", k: "sitz", gesicht: "vorn", text: "sie sitzt auf seinem Schoss, Gesicht zu ihm" },
  { id: "sitz_reiten", label: "Sie reitet auf ihm", k: "sitz", gesicht: "vorn", text: "sie reitet auf ihm, Oberkoerper aufgerichtet, Gesicht zur Kamera" },
  { id: "hoch_sitz", label: "Sie sitzt erhoeht", k: "sitz_hoch", gesicht: "vorn", text: "sie sitzt erhoeht, Becken auf der Kante, Beine herab" },
  { id: "steht_vorn", label: "Sie steht, er von vorn", k: "steh", gesicht: "vorn", text: "sie steht, ein Bein angehoben, er steht vor ihr" },
  { id: "steht_wand", label: "Sie steht an der Wand", k: "wand", gesicht: "schulter", text: "sie steht mit dem Ruecken an der Wand, er vor ihr" },
  { id: "steht_hinten", label: "Sie steht, er von hinten", k: "steh", gesicht: "nein", text: "sie steht vorn ueber gebeugt, er steht aufrecht hinter ihr" },
  { id: "auto_sitz", label: "Sie sitzt im Auto", k: "auto", gesicht: "vorn", text: "sie sitzt auf dem Ruecksitz, Tuer offen, Beine heraus" },
];

export const haltungSatz = (id) => HALTUNGEN.find((h) => h.id === id)?.text || "";

// ---------------------------------------------------------------- Tiefe
export const TIEFE_ANKER = {
  0: "seine Eichel liegt am nassen Eingang an, der Schaft steht frei nach hinten, noch nichts innen",
  1: "seine Eichel und die vordere Haelfte stecken innen, die hintere Haelfte ist draussen und glaenzt",
  2: "sein ganzer Schaft steckt bis zur Basis innen, sein Becken liegt flach an ihr, nur seine Hoden haengen draussen",
  3: "er steckt bis zum Anschlag tief innen, sein Becken presst sie platt, vom Schaft ist nichts mehr zu sehen",
};

export const TIEFE_TEXT = { 0: "nur anreiben", 1: "halb drin", 2: "ganz drin", 3: "tief" };

const LOCH = { v: "ihrer Vagina", a: "ihrem Po", m: "ihrem Mund" };

export const einfuhrSatz = (tiefe, loch = "v") => {
  const l = LOCH[loch] || LOCH.v;
  const t = Number(tiefe) || 0;
  if (loch === "m") return "die Lippen liegen hinter der Eichel, der Schaft ist bis zur Haelfte im Mund, ihre Hand am Schaftansatz";
  if (t === 0) return `seine Eichel liegt am Eingang ${l} an, kein Koerperteil dazwischen, noch nichts innen`;
  if (t === 1) return `seine Eichel und die vordere Haelfte stecken in ${l}, die hintere Haelfte steht draussen, kein Spalt zwischen seinem Becken und ihr`;
  if (t === 2) return `sein Schaft steckt bis zur Basis in ${l}, sein Becken liegt flach an ihr, nur die Hoden haengen draussen, kein Spalt`;
  return `er steckt bis zum Anschlag tief in ${l}, sein Becken presst ihre Backen platt, der Schaft ist ganz verschwunden`;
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
  const daumen = loch === "a" ? "der Daumen spreizt die Backe" : "der Daumen liegt auf der Klitoris";
  return `${wem} ${h} Hand zwischen den Beinen, ${n}, bis zum zweiten Glied in ${l}, ${daumen}`;
};

// ---------------------------------------------------------------- Haende
export const haendeText = ({ fingerAktiv = false, quelle = 2, sieHand = null, erHand = null }) => {
  const teile = [];
  if (fingerAktiv) {
    const frei = sieHand === "l" ? "rechte" : "linke";
    teile.push(`ihre fingernde Hand bleibt zwischen den Beinen, die ${frei} Hand liegt daneben auf`);
  } else {
    teile.push("ihre linke Hand liegt aufgestuetzt, ihre rechte auf ihrem Oberschenkel");
  }
  if (quelle === 1) teile.push("seine linke Hand haelt das Handy, seine rechte stuetzt sich neben ihr ab");
  else if (quelle === 3) teile.push("ihre freie Hand haelt das Handy, seine rechte Hand liegt an ihrer Huefte");
  else teile.push("seine rechte Hand liegt an ihrer Huefte, seine linke stuetzt sich ab");
  if (erHand === "fingert") teile.push("seine Finger bleiben zwischen ihren Beinen");
  teile.push("keine Hand bleibt unbenutzt, keine Hand wandert zum Gesicht");
  return teile.join(", ");
};

// ---------------------------------------------------------------- Toys
export const TOYS = [
  { id: "vib_klein", label: "Kleiner Vibrator", oeffnung: ["v"], text: "ein kleiner rosa Vibrator, glatte Oberflaeche, 12 cm" },
  { id: "dildo_glas", label: "Glasdildo", oeffnung: ["v", "a"], text: "ein klarer Glasdildo mit runder Spitze, 18 cm" },
  { id: "plug_metall", label: "Metallplug", oeffnung: ["a"], text: "ein kleiner Metallplug mit rundem Fuss, silbern" },
  { id: "plug_silikon", label: "Silikonplug", oeffnung: ["a"], text: "ein schwarzer Silikonplug, konische Form" },
  { id: "kette", label: "Analkette", oeffnung: ["a"], text: "eine silberne Analkette mit vier Kugeln" },
  { id: "strap", label: "Umschnallgurt", oeffnung: ["v", "a"], text: "ein schwarzer Umschnallgurt mit Silikondildo" },
];

export const toysFuer = (loch) => TOYS.filter((t) => t.oeffnung.includes(loch));

export const toySatz = (id) => {
  const t = TOYS.find((x) => x.id === id);
  if (!t) return "";
  return `${t.text}, die runde Spitze voran innen, der Fuss zeigt nach draussen und bleibt sichtbar`;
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
  ich_koerper: "POV, Kamera am Kopf des Mannes, sein Unterkoerper und sein Penis im unteren Bilddrittel, Blick ueber seinen Koerper auf sie",
  ich_nah: "Makroaufnahme, Kamera dicht am Kontaktpunkt, nur die Stelle scharf, kein Gesicht",
  ich_oben: "POV von oben herab, Kamera ueber ihr, ihr Gesicht oben im Bild nach oben gekippt, Blick in die Linse, ihr Koerper darunter, sein Penis von der Seite unten",
  handy_neben: "Handy steht seitlich neben beiden, beide Koerper ganz im Bild",
  handy_vorn: "Handy steht vor beiden auf einer Ablage, frontal, beide Gesichter sichtbar",
  handy_hinten: "Handy steht hinter dem Mann, Blick ueber seine Schulter auf sie",
  sie_handy: "sie haelt das Handy selbst, Frontalaufnahme aus ihrer Hand, sein Koerper von vorn",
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
  return gesichtPflicht(wahl.haltung) ? "ihr Gesicht muss im Bild sein" : "ihr Gesicht kann im Bild sein";
};

// ---------------------------------------------------------------- Handlungen
export const AKTE = [
  { id: "blasen", label: "Sie kniet vor dir, Penis im Mund", k: ["kante", "sitz", "sitz_hoch", "steh", "wand", "auto"], hand: null, mund: "sie", loch: "m", tiefe: true,
    text: "sie hat seinen Penis im Mund, die Lippen hinter der Eichel, der Schaft ist nass, ihre Zunge an der Unterseite, ihre Hand am Schaftansatz" },
  { id: "lecken", label: "Du leckst sie", k: ["lie", "kante", "sitz_hoch"], hand: null, mund: "er", loch: null, tiefe: false,
    text: "sein Mund auf ihrer Vulva, die Lippen um ihre Klitoris, seine Zunge flach darueber" },
  { id: "neunundsechzig", label: "69, sie liegt verkehrt herum über dir", k: ["lie"], nurHaltung: "neunundsechzig", hand: null, mund: "beide", loch: null, tiefe: false,
    text: "gegenseitig, Mund an Mundstelle, keiner kuesst" },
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
    text: "ihre Faust um seinen Schaft, der Daumen ueber die Eichel, der Schaft steht aufrecht" },
  { id: "rimming", label: "Du leckst sie am Po", k: ["lie", "vier"], hand: "er", mund: "er", loch: null, tiefe: false,
    text: "seine Zunge an ihrem After, die Haende spreizen ihre Backen" },
  { id: "sie_an_ihm", label: "Sie leckt dich am Po", k: ["lie", "kante", "sitz_hoch"], hand: "sie", mund: "sie", loch: null, tiefe: false,
    text: "ihre Zunge an seinem Hodensack und After, er steht oder kniet vorn ueber" },
  { id: "anreiben", label: "Nur anreiben, nicht eindringen", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand", "auto"], hand: null, mund: null, loch: "v", tiefe: false,
    text: "seine Eichel reibt aussen ueber ihre Vulva" },
  { id: "solo", label: "Sie allein, du filmst", k: ["lie", "vier", "kante", "sitz", "sitz_hoch", "steh", "wand"], hand: "sie", mund: null, loch: "v", tiefe: false,
    text: "sie allein im Bild, er nur als Kamera" },
];

export const ART = AKTE;
export const ART_TEXT = (id) => AKTE.find((a) => a.id === id)?.text || "";
export const aktSatz = ART_TEXT;
export const aktLabel = (id) => AKTE.find((a) => a.id === id)?.label || "";

export const ART_ORDER = ["blasen", "lecken", "neunundsechzig", "fingern_v", "fingern_a", "er_fingert_v", "er_fingert_a", "penis_v", "penis_a", "toy_v", "toy_a", "handjob", "rimming", "sie_an_ihm", "anreiben", "solo"];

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
  solo: ["selbst", "nah", "oben", "seitlich", "vorn", "hinten", "sie"],
};

export const EDGE = [
  "fingern_v|sie", "fingern_a|sie", "er_fingert_v|sie", "er_fingert_a|sie",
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
  if (a.k && !a.k.includes(h.k)) return false;
  if (o && !o.k.includes(h.k)) return false;
  if (a.hand === "sie" && (quelle === 1 || quelle === 3)) return false;
  if (a.hand === "er" && quelle === 1) return false;
  if (a.mund === "sie" && quelle === 3) return false;
  return true;
};

export const akteFuer = (ortId, haltungId, quelle) => AKTE.filter((a) => moeglich(a.id, ortId, haltungId, quelle));

export const haltungenFuer = (ortId, aktId, quelle) => {
  const o = ORTE.find((x) => x.id === ortId);
  if (!o) return [];
  return HALTUNGEN.filter((h) => o.k.includes(h.k) && moeglich(aktId, ortId, h.id, quelle));
};

export const kamerasFuer = (aktId, ortId, haltungId, quelle) => {
  const h = HALTUNGEN.find((x) => x.id === haltungId);
  const a = AKTE.find((x) => x.id === aktId);
  return CAMS.filter((c) => {
    if (!zeigbar(aktId, c.id)) return false;
    if (h && c.klasse === "selbst" && h.steht) return true;
    if (h && c.klasse === "selbst" && !["lie", "vier", "sitz_hoch"].includes(h.k)) return false;
    if (h && c.klasse === "oben" && h.k === "vier") return false;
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
  if (a.loch === "a") zeilen.push("Po-Handlung, Kamera muss von hinten oder nah sein");
  if (a.loch === "m") zeilen.push("Mund besetzt, sie kann nicht filmen");
  return zeilen;
};

// ---------------------------------------------------------------- Listen fuer die Oberflaeche
export const BLOECKE = [
  { id: "ort", label: "Ort" },
  { id: "haltung", label: "Stellung" },
  { id: "art", label: "Handlung" },
  { id: "tiefe", label: "Tiefe" },
  { id: "quelle", label: "Quelle" },
  { id: "achse", label: "Winkel" },
  { id: "anschnitt", label: "Ausschnitt" },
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

export const ANSCHNITT_TEXT = {
  ganz: "ganze Figur im Bild",
  halb: "halber Koerper im Bild",
  stelle: "nur die Stelle im Bild",
};

export const BILD = { ganz: "ganze Figur", halb: "halber Koerper", stelle: "nur die Stelle" };

export const SPIELART = [
  { id: "paar", label: "mit ihm" },
  { id: "solo", label: "sie allein" },
];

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
