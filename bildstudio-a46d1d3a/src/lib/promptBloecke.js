// promptBloecke.js
// Zentrale Datenblöcke. Alle Listen sind Objekte mit id und label.
// Jede Liste fängt fehlende Schlüssel ab (Index, find, findIndex, at).

const o = (id, label) => ({ id, label });
const NEU = (id) => o(id, "—");

export const alsListe = (roh, leer) =>
  new Proxy(roh, {
    get(z, s, r) {
      if (s === "find") return (fn, ctx) => z.find(fn, ctx) || leer;
      if (s === "findIndex") return (fn, ctx) => {
        const i = z.findIndex(fn, ctx);
        return i < 0 ? 0 : i;
      };
      if (s === "at") return (i) => z.at(i) || leer;
      if (s in z) return Reflect.get(z, s, r);
      if (typeof s === "string" && /^\d+$/.test(s)) return leer;
      return undefined;
    },
  });

/* ---------- Bildwerte ---------- */
const BILD_ROH = [
  o("sie_ganz", "sie ganz"),
  o("sie_er", "sie und er"),
  o("sie_er_kopf", "sie und er, Köpfe"),
  o("sie_er_ohne", "sie und er, ohne dein Gesicht"),
  o("nur_er", "nur er"),
  o("nur_er_ohne", "nur er, ohne Gesicht"),
  o("kontakt", "Kontakt"),
];
export const LEER_BILD = NEU("leer_bild");
export const BILD = alsListe(BILD_ROH, LEER_BILD);

/* ---------- Anschnitt ---------- */
const ANSCHNITT_ROH = [
  o("ganz", "ganze Figur"),
  o("halb", "halbe Figur"),
  o("nah", "nah"),
  o("detail", "Detail"),
];
export const LEER_ANSCHNITT = NEU("leer_anschnitt");
export const ANSCHNITT = alsListe(ANSCHNITT_ROH, LEER_ANSCHNITT);

export const ANSCHNITT_NEG = {
  ganz: ["angeschnitten", "nur Oberkörper im Bild"],
  halb: ["ganze Figur klein im Bild", "Füße abgeschnitten"],
  nah: ["zu weit weg", "ganze Figur im Bild"],
  detail: ["zu weit weg", "Umgebung dominant"],
};

/* ---------- Gesicht ---------- */
const GESICHT_ROH = [
  o("ihr_gesicht", "ihr Gesicht"),
  o("sein_gesicht", "dein Gesicht"),
  o("beide", "beide Gesichter"),
  o("keins", "kein Gesicht"),
];
export const LEER_GESICHT = NEU("leer_gesicht");
export const GESICHT = alsListe(GESICHT_ROH, LEER_GESICHT);

/* ---------- Kleidung ---------- */
const KLEIDUNG_ROH = [
  o("nackt", "nackt"),
  o("bh", "BH"),
  o("slip", "Slip"),
  o("bh_slip", "BH und Slip"),
  o("hemd", "Hemd"),
  o("kleid", "Kleid"),
  o("hochgeschoben", "hochgeschoben"),
  o("halb_aus", "halb ausgezogen"),
  o("strapsen", "Strapsen"),
  o("schuhe", "nur Schuhe"),
];
export const LEER_KLEIDUNG = NEU("leer_kleidung");
export const KLEIDUNG = alsListe(KLEIDUNG_ROH, LEER_KLEIDUNG);

/* ---------- Hände ---------- */
const HAENDE_ROH = [
  o("frei", "frei"),
  o("eine_hand", "eine Hand beschäftigt"),
  o("beide_haende", "beide Hände beschäftigt"),
  o("haelt_ihre_haende", "hält ihre Hände"),
  o("haelt_huefte", "hält ihre Hüfte"),
  o("stuetzt", "stützt sich ab"),
  o("haelt_schenkel", "hält ihre Schenkel"),
  o("um_ihren_hals", "Hand um ihren Hals"),
  o("handgelenk_gehalten", "hält ihr Handgelenk"),
];
export const LEER_HAENDE = NEU("leer_haende");
export const HAENDE = alsListe(HAENDE_ROH, LEER_HAENDE);

/* ---------- Fesseln ---------- */
const FESSELN_ROH = [
  o("keine", "keine"),
  o("handgelenke_vorn", "Handgelenke vorn"),
  o("handgelenke_hinten", "Handgelenke hinten"),
  o("handgelenk_an_knoechel", "Handgelenk an Knöchel"),
  o("spreizstab", "Spreizstab"),
  o("bettpfosten", "an den Bettpfosten"),
];
export const LEER_FESSELN = NEU("leer_fesseln");
export const FESSELN = alsListe(FESSELN_ROH, LEER_FESSELN);

/* ---------- Werkzeuge ---------- */
const WERKZEUGE_ROH = [
  o("keins", "keins"),
  o("finger", "Finger"),
  o("dildo", "Dildo"),
  o("vibrator", "Vibrator"),
  o("plug", "Plug"),
  o("strap", "Strap-on"),
  o("oel", "Öl"),
];
export const LEER_WERKZEUG = NEU("leer_werkzeug");
export const WERKZEUGE = alsListe(WERKZEUGE_ROH, LEER_WERKZEUG);

/* ---------- Tiefen ---------- */
export const LEER_TIEFE = NEU("leer_tiefe");

export const D_PENIS = alsListe([
  o("spitze", "nur die Spitze am {Z}"),
  o("kranz", "Eichelkranz am {Z}"),
  o("mitte", "halb im {Z}"),
  o("tief", "tief im {Z}"),
  o("ganz", "bis zum Anschlag im {Z}"),
], LEER_TIEFE);

export const D_FINGER = alsListe([
  o("spitze", "Fingerspitze am {Z}"),
  o("kranz", "erster Finger bis zum ersten Glied im {Z}"),
  o("mitte", "zwei Finger halb im {Z}"),
  o("tief", "zwei Finger tief im {Z}"),
  o("ganz", "zwei Finger ganz im {Z}, Handfläche anliegend"),
], LEER_TIEFE);

export const D_DILDO = alsListe([
  o("spitze", "runde Spitze am {Z}, Saugfuß zeigt weg"),
  o("kranz", "runde Spitze im {Z}, Saugfuß außen"),
  o("mitte", "Toy halb im {Z}, Saugfuß außen"),
  o("tief", "Toy tief im {Z}, Saugfuß außen"),
  o("ganz", "Toy ganz im {Z}, Saugfuß an den Schamlippen"),
], LEER_TIEFE);

export const D_ZUNGE = alsListe([
  o("spitze", "Zungenspitze am {Z}"),
  o("flach", "Zunge flach über den {Z}"),
  o("tief", "Zunge tief im {Z}"),
], LEER_TIEFE);

export const D_ORAL = alsListe([
  o("spitze", "nur die Eichel im Mund"),
  o("mitte", "halb im Mund"),
  o("ganz", "ganz im Mund, Lippen am Schaft"),
], LEER_TIEFE);

export const D_HAND = alsListe([
  o("schaft", "Hand locker um den Schaft"),
  o("faust", "feste Faust um den Schaft"),
  o("daumen", "Faust mit Daumen über der Eichel"),
], LEER_TIEFE);

export const D_BRUST = alsListe([
  o("warze", "an der Brustwarze"),
  o("brust", "an der Brust"),
  o("beide", "an beiden Brüsten"),
], LEER_TIEFE);

export const D_SCHENKEL = alsListe([
  o("innen", "am Innenschenkel"),
  o("schenkel", "am Schenkel"),
  o("hoch", "am hochgenommenen Schenkel"),
], LEER_TIEFE);

export const D_FINGER_HIM = alsListe([
  o("spitze", "Fingerspitze am After"),
  o("kranz", "erster Finger bis zum ersten Glied im After"),
  o("mitte", "zwei Finger halb im After"),
  o("tief", "zwei Finger tief im After"),
], LEER_TIEFE);

export const D_DILDO_HIM = alsListe([
  o("spitze", "runde Spitze am After, Saugfuß zeigt weg"),
  o("kranz", "runde Spitze im After, Saugfuß außen"),
  o("mitte", "Toy halb im After, Saugfuß außen"),
  o("tief", "Toy tief im After, Saugfuß außen"),
], LEER_TIEFE);

export const D_STRAP = alsListe([
  o("spitze", "Strapon-Spitze am After"),
  o("kranz", "Strapon-Spitze im After"),
  o("mitte", "Strapon halb im After"),
  o("tief", "Strapon tief im After"),
  o("ganz", "Strapon ganz im After, Becken anliegend"),
], LEER_TIEFE);

export const D_ZUNGE_HIM = alsListe([
  o("spitze", "Zungenspitze am After"),
  o("flach", "Zunge flach über den After"),
  o("tief", "Zunge am After, Nase an der Ritze"),
], LEER_TIEFE);

export const TIEFE = alsListe([
  o("penis", "Penis"),
  o("finger", "Finger"),
  o("dildo", "Dildo"),
  o("zunge", "Zunge"),
  o("oral", "Mund"),
  o("hand", "Hand"),
  o("brust", "Brust"),
  o("schenkel", "Schenkel"),
  o("finger_him", "Finger bei ihm"),
  o("dildo_him", "Dildo bei ihm"),
  o("strap", "Strapon"),
  o("zunge_him", "Zunge bei ihm"),
], LEER_TIEFE);

/* ---------- Wirkung ---------- */
export const SPUERBAR = ["spürbar", "deutlich zu sehen", "sichtbar gespannt"];
export const EINDRINGT = ["dringt ein", "schiebt sich hinein", "gleitet hinein"];
export const MIT_PENIS = ["mit dem Penis", "mit deinem Penis"];
export const MIT_TOY = ["mit dem Toy", "mit dem Dildo"];

/* ---------- Kamera ---------- */
export const LEER_CAM = o("cam_leer", "—");

const CAMS_ROH = [
  o("pov", "POV über deinen Bauch"),
  o("pov_bauch", "POV auf deinen Bauch"),
  o("pov_tief", "POV tief"),
  o("pov_hinten", "POV von hinten"),
  o("pov_eigen", "POV über dich selbst"),
  o("pov_nah", "POV nah"),
  o("macro", "Makro"),
  o("cam_third", "dritte Person"),
  o("cam_third_tief", "dritte Person tief"),
  o("cam_third_hoch", "dritte Person hoch"),
  o("fern", "fern"),
  o("fern_seitlich", "fern seitlich"),
];
export const CAMS = alsListe(CAMS_ROH, LEER_CAM);
export { CAMS_ROH };

export const POV_ACHSEN = ["pov", "pov_bauch", "pov_tief", "pov_hinten", "pov_eigen", "pov_nah"];
export const SELF_CAMERAS = [...POV_ACHSEN, "macro"];
export const THIRD_CAMERAS = ["cam_third", "cam_third_tief", "cam_third_hoch"];
export const FERN_CAMERAS = ["fern", "fern_seitlich", "cam_third_hoch", "cam_third_tief"];
export const NAH_CAMS = ["pov_nah", "macro", "pov_tief"];
export const WEIT_CAMS = ["cam_third", "cam_third_tief", "cam_third_hoch", "fern", "fern_seitlich"];
export const WEIT_FERN = ["fern", "fern_seitlich"];
export const VON_OBEN = ["pov", "pov_bauch"];

export const KAMERA_MAP = {
  pov: "pov",
  pov_bauch: "pov_bauch",
  pov_tief: "pov_tief",
  pov_hinten: "pov_hinten",
  pov_eigen: "pov_eigen",
  pov_nah: "pov_nah",
  macro: "macro",
  cam_third: "cam_third",
  cam_third_tief: "cam_third_tief",
  cam_third_hoch: "cam_third_hoch",
  fern: "fern",
  fern_seitlich: "fern_seitlich",
  sie_vorn: "cam_third",
  sie_seitlich: "cam_third",
  sie_hinten: "cam_third",
  sie_vorn_tief: "cam_third_tief",
  sie_seitlich_tief: "cam_third_tief",
  sie_hinten_tief: "cam_third_tief",
  sie_unten: "cam_third_tief",
  sie_hoch: "cam_third_hoch",
  fern_hoch: "cam_third_hoch",
};

const QUELLEN_ROH = [
  o("du", "du filmst"),
  o("sie", "sie filmt"),
  o("beide", "beide"),
  o("dritte", "dritte Person"),
];
export const LEER_QUELLE = NEU("leer_quelle");
export const QUELLEN = alsListe(QUELLEN_ROH, LEER_QUELLE);

export const SOURCE_CAMERAS = {
  du: SELF_CAMERAS,
  sie: [...THIRD_CAMERAS, "pov"],
  beide: [...SELF_CAMERAS, ...THIRD_CAMERAS],
  dritte: [...THIRD_CAMERAS, ...WEIT_FERN],
};

/* ---------- Negative ---------- */
export const NEGREF = ["zweite Person im Bild", "fremde Person", "Spiegelung"];
export const NEGPOV = ["Kamera im Bild", "Handy im Bild", "dritte Person im Bild"];
export const NEGFERN = ["POV", "Kamera im Bild", "Weitwinkel-Verzerrung"];
export const NEGPENIS = ["beschnitten", "krumm", "verbogen", "zu lang", "zu dick"];
export const NEGACHSE = ["falsche Achse", "Kamera hinter dem Körper", "Kamera seitlich versetzt"];
export const NEGDILDO = ["Saugfuß im Körper", "falsches Ende voran", "Toy schwebt"];
export const NEGSICHT = ["Kontakt verdeckt", "Penis hinter dem Körper", "verdeckt"];
export const NEGFLUID = ["trocken", "künstlicher Glanz", "übertrieben nass"];
export const NEGHEIMLICH = ["gestellt", "Studio", "Blitzlicht"];

/* ---------- Orte ---------- */
const ORTE_ROH = [
  o("bett", "Bett"),
  o("kante", "Bettkante"),
  o("sessel", "Sessel"),
  o("treppe", "Treppe"),
  o("wasch", "Waschbecken"),
  o("rueckbank", "Rückbank"),
  o("auto", "Auto"),
  o("wand", "Wand"),
  o("boden", "Boden"),
  o("tisch", "Tisch"),
];
export const LEER_ORT = NEU("leer_ort");
export const ORTE = alsListe(ORTE_ROH, LEER_ORT);

/* ---------- Looks ---------- */
const LOOKS_ROH = [
  o("amateur", "Amateur-Handy"),
  o("handy", "Handy-Kamera"),
  o("polaroid", "Polaroid"),
  o("film", "Analoger Film"),
  o("weich", "weiches Licht"),
  o("hart", "hartes Licht"),
];
export const LEER_LOOK = NEU("leer_look");
export const LOOKS = alsListe(LOOKS_ROH, LEER_LOOK);

/* ---------- Flüssigkeit ---------- */
const FLUESSIG_ROH = [
  o("keine", "keine"),
  o("feucht", "feucht"),
  o("glanz", "Glanz"),
  o("tropfen", "Tropfen"),
  o("laeuft", "läuft"),
];
export const LEER_FLUESSIG = NEU("leer_fluessig");
export const FLUESSIG = alsListe(FLUESSIG_ROH, LEER_FLUESSIG);

/* ---------- Aufnahme ---------- */
const AUFNAHME_ROH = [
  o("handy_quer", "Handy quer"),
  o("handy_hoch", "Handy hoch"),
  o("stativ", "Stativ"),
  o("selfie", "Selfie"),
];
export const LEER_AUFNAHME = NEU("leer_aufnahme");
export const AUFNAHME = alsListe(AUFNAHME_ROH, LEER_AUFNAHME);

/* ---------- Spielarten ---------- */
export const LEER_ART = o("leer_art", "—");

const ART_ROH = [
  o("vag", "Vaginal"),
  o("rei", "Reiten"),
  o("dg", "Doggy"),
  o("dga", "Doggy anal"),
  o("anal", "Anal"),
  o("an", "Anal bei ihr"),
  o("anal_ihm", "Anal bei ihm"),
  o("rim", "Rimming"),
  o("af", "Anal mit Finger"),
  o("ad", "Anal mit Toy"),
  o("as", "Anal mit Strapon"),
  o("solo", "Solo"),
  o("hand", "Mit der Hand"),
  o("oral", "Oral"),
  o("lecken", "Lecken"),
  o("fingern", "Fingern"),
  o("dildo", "Mit dem Toy"),
  o("brueste", "Brüste"),
  o("schenkel", "Schenkel"),
  o("stehen_bett", "Stehend am Bett"),
  o("zwei_maenner", "Zwei Männer"),
];
export const ART = alsListe(ART_ROH, LEER_ART);
export const ART_SAFE = ART;
export const ART_ORDER = [
  "vag", "rei", "dg", "dga", "anal", "an", "anal_ihm", "rim", "af", "ad", "as",
  "solo", "hand", "oral", "lecken", "fingern", "dildo", "brueste", "schenkel",
  "stehen_bett", "zwei_maenner",
];

/* ---------- Posen ---------- */
export const LEER_POSE = {
  id: "leer_pose",
  label: "—",
  art: "vag",
  achse: "pov",
  bild: "sie_ganz",
  personen: 1,
  ihrGesicht: false,
  sicht: "",
  neg: [],
  tiefe: "mitte",
};

const pose = (id, label, art, achse, bild, extra = {}) => ({
  id, label, art, achse, bild, personen: 2, ihrGesicht: false, sicht: "", neg: [], tiefe: "mitte", ...extra,
});

const POSEN_ROH = [
  pose("vag_missionar", "Missionar", "vag", "pov", "sie_er_kopf", { ihrGesicht: true, sicht: "dein Penis zwischen ihren Schenkeln sichtbar", neg: NEGSICHT }),
  pose("vag_loeffel", "Löffelchen", "vag", "pov_hinten", "sie_er", { ihrGesicht: true, sicht: "Penis von hinten zwischen ihren Schenkeln sichtbar", neg: NEGSICHT }),
  pose("vag_bauch", "von vorn auf dem Bauch", "vag", "pov", "sie_er", { sicht: "Penis von oben im Kontakt sichtbar", neg: NEGSICHT }),
  pose("vag_kante", "an der Bettkante", "vag", "cam_third_tief", "sie_er", { ihrGesicht: true, sicht: "Kontakt seitlich sichtbar" }),
  pose("vag_sessel", "im Sessel", "vag", "cam_third", "sie_er", { ihrGesicht: true, sicht: "Kontakt sichtbar" }),
  pose("vag_treppe", "auf der Treppe", "vag", "cam_third_tief", "sie_er", { ihrGesicht: true, sicht: "Kontakt sichtbar" }),
  pose("vag_wasch", "am Waschbecken", "vag", "cam_third", "sie_er", { ihrGesicht: true, sicht: "Kontakt im Spiegelbezug sichtbar" }),
  pose("vag_rueckbank", "auf der Rückbank", "vag", "pov", "sie_er", { ihrGesicht: true, sicht: "Kontakt sichtbar" }),
  pose("vag_macro", "Makro vaginal", "vag", "macro", "kontakt", { neg: NEGSICHT }),
  pose("dg_kniend", "Doggy kniend", "dg", "pov_hinten", "sie_er", { sicht: "Penis von hinten im Kontakt sichtbar", neg: NEGSICHT }),
  pose("dg_stehen", "Doggy stehend", "dg", "pov_hinten", "sie_er", { sicht: "Penis von hinten sichtbar", neg: NEGSICHT }),
  pose("dg_wand", "Doggy an der Wand", "dg", "cam_third", "sie_er", { sicht: "Kontakt seitlich sichtbar" }),
  pose("dg_bauch", "Doggy flach auf dem Bauch", "dg", "pov", "sie_er", { sicht: "Penis von oben sichtbar", neg: NEGSICHT }),
  pose("dg_kante", "Doggy an der Kante", "dg", "cam_third_tief", "sie_er", { sicht: "Kontakt sichtbar" }),
  pose("dg_macro", "Makro Doggy", "dg", "macro", "kontakt", { neg: NEGSICHT }),
  pose("dga_kniend", "Doggy anal kniend", "dga", "pov_hinten", "sie_er", { ihrGesicht: true, sicht: "Penis im After von hinten sichtbar", neg: NEGSICHT }),
  pose("dga_stehen", "Doggy anal stehend", "dga", "pov_hinten", "sie_er", { ihrGesicht: true, sicht: "Penis im After sichtbar", neg: NEGSICHT }),
  pose("dga_wand", "Doggy anal an der Wand", "dga", "cam_third", "sie_er", { ihrGesicht: true, sicht: "Kontakt seitlich sichtbar" }),
  pose("dga_bauch", "Doggy anal flach", "dga", "pov", "sie_er", { ihrGesicht: true, sicht: "Penis im After von oben sichtbar", neg: NEGSICHT }),
  pose("dga_macro", "Makro Doggy anal", "dga", "macro", "kontakt", { neg: NEGSICHT }),
  pose("an_vier", "Anal auf allen Vieren", "an", "pov_eigen", "sie_er", { ihrGesicht: true, sicht: "Penis im After über deinem Körper sichtbar", neg: NEGSICHT }),
  pose("an_ruecken", "Anal auf dem Rücken", "an", "pov_eigen", "sie_er_kopf", { ihrGesicht: true, sicht: "Penis im After sichtbar", neg: NEGSICHT }),
  pose("an_bauch", "Anal auf dem Bauch", "an", "pov_eigen", "sie_er", { ihrGesicht: true, sicht: "Penis im After sichtbar", neg: NEGSICHT }),
  pose("an_loeffel", "Anal im Löffelchen", "an", "pov_eigen", "sie_er", { ihrGesicht: true, sicht: "Penis im After sichtbar", neg: NEGSICHT }),
  pose("aih_vier", "Anal bei ihm, er auf allen Vieren", "anal_ihm", "pov_eigen", "nur_er_ohne", { sicht: "Penis im After sichtbar", neg: NEGSICHT }),
  pose("aih_ruecken", "Anal bei ihm, er auf dem Rücken", "anal_ihm", "pov_eigen", "nur_er", { sicht: "Penis im After sichtbar", neg: NEGSICHT }),
  pose("aih_seitlich", "Anal bei ihm, seitlich", "anal_ihm", "cam_third_tief", "nur_er_ohne", { sicht: "Kontakt sichtbar" }),
  pose("rim_vier", "Rimming auf allen Vieren", "rim", "pov_eigen", "nur_er_ohne", { sicht: "Zunge am After sichtbar", neg: NEGSICHT }),
  pose("rim_kante", "Rimming an der Kante", "rim", "cam_third_tief", "nur_er", { sicht: "Zunge am After sichtbar" }),
  pose("rim_bauch", "Rimming auf dem Bauch", "rim", "pov_eigen", "nur_er_ohne", { sicht: "Zunge am After sichtbar", neg: NEGSICHT }),
  pose("rim_macro", "Makro Rimming", "rim", "macro", "kontakt", { neg: NEGSICHT }),
  pose("af_vier", "Finger anal, auf allen Vieren", "af", "pov_eigen", "sie_er", { ihrGesicht: true, sicht: "Finger im After sichtbar", neg: NEGSICHT }),
  pose("af_ruecken", "Finger anal, auf dem Rücken", "af", "pov_eigen", "sie_er_kopf", { ihrGesicht: true, sicht: "Finger im After sichtbar", neg: NEGSICHT }),
  pose("af_kante", "Finger anal, an der Kante", "af", "cam_third_tief", "sie_er", { ihrGesicht: true, sicht: "Finger im After sichtbar" }),
  pose("af_macro", "Makro Finger anal", "af", "macro", "kontakt", { neg: NEGSICHT }),
  pose("ad_vier", "Toy anal, auf allen Vieren", "ad", "pov_eigen", "sie_er", { ihrGesicht: true, sicht: "Toy im After sichtbar, Saugfuß außen", neg: [...NEGSICHT, ...NEGDILDO] }),
  pose("ad_ruecken", "Toy anal, auf dem Rücken", "ad", "pov_eigen", "sie_er_kopf", { ihrGesicht: true, sicht: "Toy im After sichtbar", neg: [...NEGSICHT, ...NEGDILDO] }),
  pose("ad_kante", "Toy anal, an der Kante", "ad", "cam_third_tief", "sie_er", { ihrGesicht: true, sicht: "Toy im After sichtbar", neg: NEGDILDO }),
  pose("ad_macro", "Makro Toy anal", "ad", "macro", "kontakt", { neg: NEGDILDO }),
  pose("as_vier", "Strapon, auf allen Vieren", "as", "cam_third_tief", "sie_er", { ihrGesicht: true, sicht: "Strapon im After sichtbar" }),
  pose("as_ruecken", "Strapon, auf dem Rücken", "as", "cam_third_tief", "sie_er_kopf", { ihrGesicht: true, sicht: "Strapon im After sichtbar" }),
  pose("as_kante", "Strapon, an der Kante", "as", "cam_third_tief", "sie_er", { ihrGesicht: true, sicht: "Strapon im After sichtbar" }),
  pose("as_macro", "Makro Strapon", "as", "macro", "kontakt", { neg: NEGDILDO }),
  pose("rei_liegend_vorn", "Reiten, er liegt, du vorn", "rei", "pov", "sie_er_kopf", { ihrGesicht: true, sicht: "Penis in ihr sichtbar", neg: NEGSICHT }),
  pose("rei_liegend_hinten", "Reiten, er liegt, Rücken zu dir", "rei", "pov", "sie_er", { sicht: "Penis in ihr von hinten sichtbar", neg: NEGSICHT }),
  pose("rei_sitzend_vorn", "Reiten, er sitzt, du vorn", "rei", "pov", "sie_er_kopf", { ihrGesicht: true, sicht: "Penis in ihr sichtbar", neg: NEGSICHT }),
  pose("rei_sitzend_hinten", "Reiten, er sitzt, Rücken zu dir", "rei", "pov", "sie_er", { sicht: "Penis in ihr sichtbar", neg: NEGSICHT }),
  pose("rei_kante_vorn", "Reiten an der Kante", "rei", "cam_third", "sie_er", { ihrGesicht: true, sicht: "Kontakt sichtbar" }),
  pose("rei_macro", "Makro Reiten", "rei", "macro", "kontakt", { neg: NEGSICHT }),
  pose("hand_du_stehst", "Handjob, du stehst", "hand", "pov_nah", "nur_er_ohne", { sicht: "Hand am Schaft sichtbar" }),
  pose("hand_du_liegst", "Handjob, du liegst", "hand", "pov_nah", "nur_er_ohne", { sicht: "Hand am Schaft sichtbar" }),
  pose("hand_beide", "Handjob, beide Hände", "hand", "pov_nah", "nur_er_ohne", { sicht: "beide Hände am Schaft sichtbar" }),
  pose("hand_auto_fahrer", "Handjob im Auto, du fährst", "hand", "pov", "sie_er", { ihrGesicht: true, sicht: "Hand am Schaft sichtbar" }),
  pose("hand_auto_beifahrer", "Handjob im Auto, du sitzt", "hand", "pov", "nur_er_ohne", { sicht: "Hand am Schaft sichtbar" }),
  pose("hand_macro", "Makro Handjob", "hand", "macro", "kontakt", { neg: ["Eichel verbogen", "Schaft geschwollen"] }),
  pose("oral_kniend", "Oral, sie kniet", "oral", "pov", "sie_er_kopf", { ihrGesicht: true, sicht: "Mund am Penis sichtbar" }),
  pose("oral_sitzend", "Oral, du sitzt", "oral", "pov", "sie_er_kopf", { ihrGesicht: true, sicht: "Mund am Penis sichtbar" }),
  pose("oral_hoch", "Oral, dritte Person", "oral", "cam_third_tief", "sie_er", { ihrGesicht: true, sicht: "Mund am Penis sichtbar" }),
  pose("lecken_kante", "Lecken an der Kante", "lecken", "pov_eigen", "sie_er", { sicht: "Zunge an ihr sichtbar" }),
  pose("lecken_ruecken", "Lecken auf dem Rücken", "lecken", "pov_eigen", "sie_er_kopf", { ihrGesicht: true, sicht: "Zunge an ihr sichtbar" }),
  pose("lecken_macro", "Makro Lecken", "lecken", "macro", "kontakt", { neg: NEGSICHT }),
  pose("fingern_ruecken", "Fingern auf dem Rücken", "fingern", "pov_eigen", "sie_er_kopf", { ihrGesicht: true, sicht: "Finger in ihr sichtbar" }),
  pose("fingern_vier", "Fingern auf allen Vieren", "fingern", "pov_eigen", "sie_er", { sicht: "Finger in ihr sichtbar" }),
  pose("fingern_macro", "Makro Fingern", "fingern", "macro", "kontakt", { neg: NEGSICHT }),
  pose("dildo_ruecken", "Toy, auf dem Rücken", "dildo", "pov_eigen", "sie_er_kopf", { ihrGesicht: true, sicht: "Toy in ihr sichtbar, Saugfuß außen", neg: NEGDILDO }),
  pose("dildo_vier", "Toy, auf allen Vieren", "dildo", "pov_eigen", "sie_er", { sicht: "Toy in ihr sichtbar", neg: NEGDILDO }),
  pose("dildo_macro", "Makro Toy", "dildo", "macro", "kontakt", { neg: NEGDILDO }),
  pose("brueste_liegend", "Brüste, sie liegt", "brueste", "pov", "sie_ganz", { ihrGesicht: true }),
  pose("brueste_kniend", "Brüste, sie kniet", "brueste", "pov", "sie_ganz", { ihrGesicht: true }),
  pose("schenkel_sitzend", "Schenkel, sie sitzt", "schenkel", "pov", "sie_ganz", { ihrGesicht: true }),
  pose("schenkel_liegend", "Schenkel, sie liegt", "schenkel", "pov", "sie_ganz", { ihrGesicht: true }),
  pose("stehen_bett_vorn", "Stehen am Bett, vorn", "stehen_bett", "cam_third", "sie_er", { ihrGesicht: true, sicht: "Kontakt sichtbar" }),
  pose("stehen_bett_hinten", "Stehen am Bett, von hinten", "stehen_bett", "cam_third_tief", "sie_er", { sicht: "Kontakt sichtbar" }),
  pose("zwei_maenner_vorn", "Zwei Männer, vorn", "zwei_maenner", "cam_third", "sie_er", { ihrGesicht: true, personen: 3, sicht: "beide Kontakte sichtbar", neg: [...NEGREF] }),
  pose("zwei_maenner_hinten", "Zwei Männer, hinten", "zwei_maenner", "cam_third_tief", "sie_er", { personen: 3, sicht: "Kontakt sichtbar", neg: [...NEGREF] }),
  pose("solo_sitzend", "Solo, sie sitzt", "solo", "cam_third", "sie_ganz", { personen: 1, ihrGesicht: true }),
  pose("solo_liegend", "Solo, sie liegt", "solo", "cam_third_tief", "sie_ganz", { personen: 1, ihrGesicht: true }),
];

export const POSES = alsListe(POSEN_ROH, LEER_POSE);
export { POSEN_ROH };
export const POSE = POSES;

/* ---------- Feldreihenfolge ---------- */
export const BLOECKE = [
  "art", "pose", "spielart", "achse", "tiefe", "ort", "bild",
  "gesicht", "kleidung", "haende", "fesseln", "werkzeug",
  "quelle", "look", "fluessig", "aufnahme",
];

export const GRENZE = 1000;
export const NEG_MAX = 600;