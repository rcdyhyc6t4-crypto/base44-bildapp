// Fixed prompt blocks (verbatim), cameras, lights, environments and the scene catalog.
// English goes to Venice, German is display only.

export const BLOCKS = {
  identity: {
    en: "SAME WOMAN as in all reference images. Identical face, identical hair in color, length and texture, identical body proportions, identical breast shape and size, identical hips, same skin tone, same moles and tattoos. Do not beautify, do not slim, do not enlarge the breasts, keep her exact body.",
    de: "Dieselbe Frau wie auf allen Referenzbildern. Gesicht, Haarfarbe, -länge und -struktur, Proportionen, Brustform und -größe, Hüften, Hautton, Muttermale und Tattoos identisch. Nicht verschönern, nicht schlanker, die Brüste nicht vergrößern.",
  },
  // Block 2: Rasur ist ein fester Zustand.
  shaved: {
    en: "completely shaved, smooth vulva, no pubic hair at all",
    de: "komplett rasiert, glatte Vulva, kein Schamhaar",
    negative: "no pubic hair, no stubble shadow",
  },
  shavedPenis: {
    en: "his penis is cleanly shaved at the base",
    de: "sein Penis ist an der Basis rasiert",
  },
  maleAnon: {
    en: "The man is anonymous: only his torso, arms, thighs and hips visible, his head out of frame. One hand partly out of frame. No male face visible.",
    de: "Der Mann bleibt anonym: nur Torso, Arme, Oberschenkel und Hüften sichtbar, Kopf außerhalb des Bildes. Eine Hand teilweise außerhalb. Kein Männergesicht.",
  },
  maleIdentity: {
    en: "Also the SAME MAN as in the male reference images: identical face, same beard stubble, same hair, same body. Ordinary male body, soft belly, natural body hair, not muscular. Do not beautify.",
    de: "Auch derselbe Mann wie auf den männlichen Referenzbildern: Gesicht, Bartstoppeln, Haare, Körper identisch. Normaler Männerkörper, weicher Bauch, natürliche Körperbehaarung, nicht muskulös. Nicht verschönern.",
  },
  // Soloszene: du bist nur mit einer Hand im Bild, dein Körper bleibt draußen.
  maleHandsOnly: {
    en: "Only his hand and forearm visible at the edge of the frame, his body out of frame, no male face.",
    de: "Nur seine Hand und sein Unterarm am Bildrand sichtbar, sein Körper außerhalb des Bildes, kein Männergesicht.",
  },
  maleHandsOnlyCompact: {
    en: "Only his hand and forearm at the edge of the frame, no male face.",
    de: "Nur seine Hand und sein Unterarm am Bildrand, kein Männergesicht.",
  },
  penis: {
    en: "His penis is cleanly shaved, erect, anatomically correct, one to one and a half hand widths long, glans and shaft clearly visible, natural veins, foreskin retracted behind the glans.",
    de: "Sein Penis ist rasiert, erigiert, anatomisch korrekt, ein bis eineinhalb Handbreit lang, Eichel und Schaft deutlich sichtbar, natürliche Venen, Vorhaut hinter der Eichel zurückgezogen.",
  },
  squirt: {
    en: "out of her urethra between the labia, thin and water-like",
    de: "aus ihrer Harnröhre zwischen den Schamlippen, dünn und wässrig",
  },
  semen: {
    en: "a small amount of semen, thin, slightly milky and translucent, irregular strands and small clumps, slowly running, partly absorbed",
    de: "eine kleine Menge Sperma, dünn, leicht milchig und durchscheinend, unregelmäßige Fäden und kleine Klumpen, langsam laufend, teilweise eingezogen",
  },
  amateur: {
    en: "Amateur phone snapshot, handheld, slightly crooked, not centered, subject slightly off frame. Deep depth of field. ISO noise, JPEG compression artifacts, slightly soft focus, slight motion blur on the moving hand. Visible pores, small blemishes, goosebumps, red pressure marks, uneven skin tone, fine hair. Messy hair, single strands on the forehead. Slightly uneven teeth, no fresh makeup, slight shine on the forehead, slightly chipped nail polish. Two arms, two legs, five fingers per hand, one head per person, hands not too large. Cluttered background: clothes on the floor, charger cable, half-empty glass, remote. Muted colors, slightly off white balance, no HDR, no sharpening.",
    de: "Amateur-Handyfoto, aus der Hand, leicht schief, nicht zentriert. Große Schärfentiefe. Bildrauschen, JPEG-Artefakte, leicht weicher Fokus, Bewegungsunschärfe an der bewegten Hand. Sichtbare Poren, kleine Unebenheiten, Gänsehaut, rote Druckstellen, ungleichmäßiger Hautton, feine Haare. Zerzauste Haare, einzelne Strähnen auf der Stirn. Leicht ungleiche Zähne, kein frisches Make-up, Glanz auf der Stirn, leicht abgeplatzter Nagellack. Zwei Arme, zwei Beine, fünf Finger je Hand, ein Kopf pro Person, Hände nicht zu groß. Unordentlicher Hintergrund: Kleidung auf dem Boden, Ladekabel, halbvolles Glas, Fernbedienung. Gedämpfte Farben, leichter Farbstich, kein HDR, keine Schärfung.",
  },
  negative: {
    en: "no bokeh, no studio light, no HDR, no retouch, no skin smoothing, no oversaturation, no perfect symmetry, no centered composition, no professional framing, no text, no watermark, no extra limbs, no floating objects, no mirrored text, exactly one woman.",
    de: "kein Bokeh, kein Studiolicht, kein HDR, keine Retusche, keine Hautglättung, keine Übersättigung, keine perfekte Symmetrie, keine zentrierte Komposition, kein Text, kein Wasserzeichen, keine zusätzlichen Gliedmaßen, keine schwebenden Objekte, kein gespiegelter Text, genau eine Frau.",
  },
  // R81/R82: Bildpositionen werden dynamisch gezählt und eingesetzt.
  envRef: {
    en: "Use the room in image {n} as the background. Replace the entire background of the base image with that room, ignore the background of the base image completely.",
    de: "Nutze den Raum aus Bild {n} als Hintergrund. Ersetze den gesamten Hintergrund des Basisbildes durch diesen Raum, ignoriere den Hintergrund des Basisbildes vollständig.",
  },
  toyRef: {
    en: "the same toy as in image {n}, same color, same size, same shape",
    de: "dasselbe Spielzeug wie auf Bild {n}, gleiche Farbe, gleiche Größe, gleiche Form",
  },
  poseRef: {
    en: "Body position exactly as in image {n}.",
    de: "Körperhaltung exakt wie auf Bild {n}.",
  },
  // R68: Gesichtsschutz als Textblock, der Kopf bleibt unangetastet.
  faceProtect: {
    en: "Keep her face and head completely unchanged, only the body, clothing, pose and background change.",
    de: "Ihr Gesicht und ihr Kopf bleiben vollständig unverändert, nur Körper, Kleidung, Pose und Hintergrund ändern sich.",
  },

  // Kompaktfassungen: greifen im Kurzmodus und auf der Kürzungsleiter.
  identityCompact: {
    en: "SAME WOMAN as in the reference images: identical face, identical hair, identical body, same moles. Do not beautify.",
    de: "Dieselbe Frau wie auf den Referenzbildern: Gesicht, Haare, Körper und Muttermale identisch. Nicht verschönern.",
  },
  maleAnonCompact: {
    en: "The man is anonymous, only torso, arms and thighs visible, head out of frame, no male face.",
    de: "Der Mann bleibt anonym: nur Torso, Arme und Oberschenkel sichtbar, Kopf außerhalb, kein Männergesicht.",
  },
  maleIdentityCompact: {
    en: "Also the SAME MAN as in the male references: identical face, same beard, same body, ordinary, not muscular. Do not beautify.",
    de: "Auch derselbe Mann wie auf den männlichen Referenzen: Gesicht, Bart und Körper identisch, normal, nicht muskulös. Nicht verschönern.",
  },
  penisCompact: {
    en: "His penis is shaved, erect, anatomically correct, one to one and a half hand widths, foreskin retracted.",
    de: "Sein Penis ist rasiert, erigiert, anatomisch korrekt, ein bis eineinhalb Handbreit, Vorhaut zurückgezogen.",
  },
  amateurCore: {
    en: "Amateur phone snapshot, handheld, slightly crooked, deep depth of field, ISO noise, visible pores, uneven skin, muted colors.",
    de: "Amateur-Handyfoto, aus der Hand, leicht schief, große Schärfentiefe, Rauschen, sichtbare Poren, ungleichmäßige Haut, gedämpfte Farben.",
  },
  amateurDetails: {
    en: "red pressure marks, goosebumps, hair strands on the forehead, uneven teeth, chipped polish, clothes on the floor, charger cable, glass, remote, no HDR, no sharpening.",
    de: "rote Druckstellen, Gänsehaut, Strähnen auf der Stirn, ungleiche Zähne, abgeplatzter Lack, Kleidung auf dem Boden, Ladekabel, Glas, Fernbedienung, kein HDR, keine Schärfung.",
  },
  negativeCore: {
    en: "no text, no watermark, no extra limbs, no floating objects, exactly one woman.",
    de: "kein Text, kein Wasserzeichen, keine zusätzlichen Gliedmaßen, keine schwebenden Objekte, genau eine Frau.",
  },
  negativeDetails: {
    en: "no bokeh, no studio light, no HDR, no retouch, no skin smoothing, no oversaturation, no perfect symmetry, no centered composition, no professional framing, no AI look.",
    de: "kein Bokeh, kein Studiolicht, kein HDR, keine Retusche, keine Hautglättung, keine Übersättigung, keine perfekte Symmetrie, keine zentrierte Komposition, kein Profi-Bildaufbau, kein KI-Look.",
  },
  squirtCompact: {
    en: "thin fluid from her urethra, moderate, running down, not blown out, visible edges on the liquid",
    de: "dünne Flüssigkeit aus ihrer Harnröhre, mittlere Menge, läuft herunter, nicht ausgebrannt, Kanten der Flüssigkeit sichtbar",
  },
  semenCompact: {
    en: "a small amount of semen, thin, translucent, partly absorbed, not blown out, visible edges on the liquid",
    de: "eine kleine Menge Sperma, dünn, durchscheinend, teilweise eingezogen, nicht ausgebrannt, Kanten der Flüssigkeit sichtbar",
  },
  flashFluid: {
    en: "not blown out, visible edges on the liquid",
    de: "nicht ausgebrannt, Kanten der Flüssigkeit sichtbar",
  },
};

export const CAMERAS = [
  { id: "cam_pov", label: "POV (seine Sicht)", en: "POV shot, his view, slightly from above, not at eye level", de: "POV, seine Sicht, leicht von oben", aspect: "9:16" },
  { id: "cam_pov_low", label: "POV von unten", en: "POV shot from below, the camera looks up at her", de: "POV von unten", aspect: "9:16" },
  { id: "cam_self", label: "Selbst gefilmt", en: "she holds the phone herself, slightly crooked, her arm at the edge", de: "sie hält das Handy selbst, leicht schief", aspect: "9:16" },
  { id: "cam_self_low", label: "Selbst gefilmt, tief", en: "she holds the phone low, looking down at herself", de: "sie hält das Handy tief und schaut auf sich", aspect: "9:16" },
  // Nicht "Dritte Person": das ist die Quelle. Hier zählt nur der Abstand.
  { id: "cam_third", label: "Aus Abstand", en: "third-person view, phone held by another person, slightly crooked", de: "aus etwas Abstand, jemand anderes hält das Handy, leicht schief", aspect: "9:16" },
  { id: "cam_third_low", label: "Aus Abstand, tief", en: "third-person view from low down, phone held by another person", de: "aus etwas Abstand von unten, Handy tief gehalten", aspect: "9:16" },
  { id: "cam_detail", label: "Detail (4:3)", en: "close-up detail shot, hand-held, 4:3", de: "Detailaufnahme, 4:3", aspect: "4:3" },
  { id: "cam_face_detail", label: "Gesicht nah (4:3)", en: "close-up on her face, hand-held, 4:3", de: "Nahaufnahme ihres Gesichts, 4:3", aspect: "4:3" },
];

// Block 1: die Detailaufnahme bleibt eine eigene Ausschnittsart.
export const DETAIL_CAMERAS = ["cam_detail", "cam_face_detail"];

// Block 2: welche Kamera zu welcher Quelle gehört. Die Detailaufnahmen hängen
// nicht davon ab, wer das Handy hält, und stehen deshalb bei allen drei Quellen.
export const SOURCE_CAMERAS = {
  him: ["cam_pov", "cam_pov_low", "cam_detail", "cam_face_detail"],
  her: ["cam_self", "cam_self_low", "cam_detail", "cam_face_detail"],
  third: ["cam_third", "cam_third_low", "cam_detail", "cam_face_detail"],
};

export const SOURCES = [
  { id: "him", label: "Ich nehme auf", cameras: SOURCE_CAMERAS.him },
  { id: "her", label: "Sie nimmt auf", cameras: SOURCE_CAMERAS.her },
  { id: "third", label: "Ein Dritter nimmt auf", cameras: SOURCE_CAMERAS.third },
];

// Block 3: Szenen ohne dritt-Perspektive lassen sich mit Gesicht nicht drehen.
export const THIRD_CAMERAS = ["cam_third", "cam_third_low"];

// Block 2: hier hat sie keine Hand frei, "Sie nimmt auf" entfällt.
export const NO_SELF = ["oral_giving", "oral_kneeling", "deepthroat", "deepthroat_edge", "oral_self", "anilingus"];

export const allowedSources = (scene) => {
  if (!scene) return [];
  const own = scene.cameras ?? [];
  const noSelf = Boolean(scene.no_self) || NO_SELF.includes(scene.id);
  return SOURCES.filter((entry) => {
    // Block 3: auch in einer Soloszene darfst du filmen, mit oder ohne Hand im Bild.
    if (entry.id === "her" && noSelf) return false;
    return entry.cameras.some((id) => own.includes(id));
  }).map((entry) => entry.id);
};

// Block 6: jede Szene mit Mann bekommt die dritte Perspektive dazu.
const sceneCameras = (scene) => {
  const own = scene.cameras ?? [];
  if (!scene.with_man) return own;
  return [...new Set([...own, ...THIRD_CAMERAS])];
};

// Block 8: Squirting ist zuschaltbar, nicht gesperrt.
export const SQUIRT_MODES = [
  { id: "off", label: "Aus" },
  { id: "on", label: "Squirting dazu" },
];

// Block 10: der Marker, an dem der Identitätsblock erkannt wird.
export const IDENTITY_MARKER = "SAME WOMAN";

export const LIGHTS = [
  { id: "light_flash", label: "Blitz", en: "on-camera flash", de: "Blitz", shadow_en: "hard shadow directly behind her", shadow_de: "harter Schatten direkt hinter ihr" },
  { id: "light_lamp", label: "Lampe", en: "one bedside lamp", de: "eine Nachttischlampe", shadow_en: "uneven shadow under her", shadow_de: "ungleichmäßiger Schatten unter ihr" },
  { id: "light_tv", label: "Fernseher", en: "light from a TV", de: "Licht vom Fernseher", shadow_en: "flickering blue cast from one side", shadow_de: "flackernder Blaustich von einer Seite" },
  { id: "light_day", label: "Tageslicht", en: "daylight from the window", de: "Tageslicht vom Fenster", shadow_en: "flat shadowless daylight", shadow_de: "flaches, schattenloses Tageslicht" },
];

export const ENVIRONMENTS = [
  // short_en: die Fassung, die in der Kürzungsleiter übrig bleibt.
  { id: "env_bed", label: "Schlafzimmer", en: "in a bedroom with a large bed and white sheets", short_en: "in a bedroom, large bed", de: "im Schlafzimmer mit großem Bett und weißen Laken", sheet: true },
  { id: "env_bath", label: "Badezimmer", en: "in a tiled bathroom next to a bathtub", short_en: "in a tiled bathroom", de: "im gefliesten Badezimmer neben der Badewanne", sheet: false },
  { id: "env_shower", label: "Dusche", en: "in a shower, water running", short_en: "in a running shower", de: "in der Dusche mit laufendem Wasser", sheet: false },
  { id: "env_sofa", label: "Sofa", en: "on a sofa in a living room", short_en: "on a sofa", de: "auf dem Sofa im Wohnzimmer", sheet: true },
  { id: "env_kitchen", label: "Küche", en: "on a kitchen counter", short_en: "on a kitchen counter", de: "auf der Küchenarbeitsplatte", sheet: false },
  { id: "env_hotel", label: "Hotelzimmer", en: "in a hotel room", short_en: "in a hotel room", de: "im Hotelzimmer", sheet: true },
  { id: "env_car", label: "Auto", en: "on the back seat of a car", short_en: "on a car back seat", de: "auf der Rückbank eines Autos", sheet: false },
  { id: "env_balcony", label: "Balkon", en: "on a balcony at dusk", short_en: "on a balcony at dusk", de: "auf dem Balkon in der Dämmerung", sheet: false },
];

const ALL_ENVS = ENVIRONMENTS.map((entry) => entry.id);
export const MIT_UNTERLAGE = ["env_bed", "env_sofa", "env_hotel"];
const OHNE_CAR = ALL_ENVS.filter((id) => id !== "env_car");
const OHNE_CAR_SHOWER = OHNE_CAR.filter((id) => id !== "env_shower");

// Ein Produktbild je Spielzeug: es reist als Referenz mit, damit die Form stimmt.
const TOY_IMG = {
  dildo: "https://media.base44.com/images/public/6b2d2d77c676fe8aa46d1d3a/3999eccb75a998d930bff6dec45db59f_generated_image.png",
  wand: "https://media.base44.com/images/public/6b2d2d77c676fe8aa46d1d3a/813b797d4f99e36603f2c98cf0e7857a_generated_image.png",
  plug: "https://media.base44.com/images/public/6b2d2d77c676fe8aa46d1d3a/041000d577e3bf498d1660808e01ed21_generated_image.png",
  bullet: "https://media.base44.com/images/public/6b2d2d77c676fe8aa46d1d3a/c661d12092429a80dbcfcbda0eda8888_generated_image.png",
  ring: "https://media.base44.com/images/public/6b2d2d77c676fe8aa46d1d3a/60d0904d80907cfd3ccd044e280473cc_generated_image.png",
};

// Produktbilder fürs Einsetzen: ein Bild je Objekt, das ist die Vorlage für die Optik.
export const TOY_PRODUCTS = [
  { id: "dildo", label: "Dildo", img: TOY_IMG.dildo },
  { id: "plug", label: "Plug", img: TOY_IMG.plug },
  { id: "wand", label: "Satisfyer", img: TOY_IMG.wand },
  { id: "bullet", label: "Bullet", img: TOY_IMG.bullet },
  { id: "ring", label: "Cockring", img: TOY_IMG.ring },
];

// state: feste Lage, insert: Richtung und Tiefe nötig, holder: jemand hält es,
// needsMan: nur mit Mann sinnvoll, contacts: erlaubte Kontaktstellen am Körper.
export const TOYS = [
  {
    id: "toy_vag", label: "Dildo vaginal", img: TOY_IMG.dildo, insert: true, contacts: ["vulva"],
    en: "a dildo in her vagina", de: "ein Dildo in ihrer Scheide",
    contactEn: "the dildo enters only her vagina, no other opening is touched",
    contactDe: "der Dildo geht nur in ihre Scheide, keine andere Öffnung wird berührt",
  },
  {
    id: "toy_anal", label: "Dildo anal", img: TOY_IMG.dildo, insert: true, contacts: ["anus"],
    en: "a dildo in her anus", de: "ein Dildo in ihrem Anus",
    contactEn: "the dildo enters only her anus, her vulva stays untouched",
    contactDe: "der Dildo geht nur in ihren Anus, ihre Vulva bleibt frei",
  },
  {
    id: "toy_clit", label: "Dildo am Kitzler", img: TOY_IMG.dildo, state: "toy_outside", contacts: ["clit"],
    en: "a dildo pressed against her clit", de: "ein Dildo an ihrem Kitzler",
    contactEn: "the dildo lies against her clit from outside, nothing is inside her",
    contactDe: "der Dildo liegt nur außen an ihrem Kitzler, nichts ist eingeführt",
  },
  {
    id: "toy_mouth", label: "Dildo im Mund", img: TOY_IMG.dildo, insert: true, contacts: ["mouth"],
    en: "a dildo in her mouth", de: "ein Dildo in ihrem Mund",
    contactEn: "the dildo touches only her mouth", contactDe: "der Dildo berührt nur ihren Mund",
  },
  {
    id: "toy_hand", label: "Dildo in der Hand", img: TOY_IMG.dildo, noState: true, selfHeld: true, contacts: ["hand"],
    en: "a dildo held in her hand", de: "ein Dildo in ihrer Hand",
    contactEn: "the dildo rests in her hand only, no other body contact",
    contactDe: "der Dildo liegt nur in ihrer Hand, kein weiterer Körperkontakt",
  },
  {
    id: "toy_next", label: "Dildo neben ihr", img: TOY_IMG.dildo, state: "toy_outside", contacts: [],
    en: "a dildo lying beside her hip on the sheet", de: "ein Dildo neben ihrer Hüfte auf dem Laken",
    contactEn: "the dildo lies on the sheet, no body contact", contactDe: "der Dildo liegt auf dem Laken, kein Körperkontakt",
  },
  {
    id: "toy_wall", label: "Dildo am Kopfteil", img: TOY_IMG.dildo, state: "toy_inserted", contacts: [],
    en: "a suction dildo stuck to the headboard", de: "ein Dildo am Kopfteil festgesaugt",
    contactEn: "the dildo stays attached to the headboard, no body contact",
    contactDe: "der Dildo bleibt am Kopfteil, kein Körperkontakt",
  },
  {
    id: "toy_him", label: "Er führt ihn ein", img: TOY_IMG.dildo, insert: true, contacts: ["vulva"],
    en: "he pushes a dildo into her", de: "er führt ihr einen Dildo ein",
    contactEn: "he pushes the dildo into her vagina only", contactDe: "er führt ihr den Dildo nur in die Scheide",
  },
  {
    id: "toy_wand", label: "Wand-Vibrator am Kitzler", img: TOY_IMG.wand, state: "toy_outside", selfHeld: true, contacts: ["clit"],
    en: "a wand vibrator pressed against her clit", de: "ein Wand-Vibrator an ihrem Kitzler",
    contactEn: "the head of the wand touches only her clit, the handle stays outside",
    contactDe: "der Kopf des Wand-Vibrators liegt nur an ihrem Kitzler, der Griff bleibt außen",
  },
  {
    id: "toy_plug", label: "Analplug", img: TOY_IMG.plug, state: "toy_inserted", contacts: ["anus"],
    en: "a metal anal plug with a wide round base inside her anus", de: "ein Analplug mit breitem Fuß in ihrem Anus",
    contactEn: "the plug sits in her anus with the round base outside",
    contactDe: "der Plug sitzt in ihrem Anus, der runde Fuß bleibt außen",
  },
  {
    id: "toy_bullet", label: "Bullet am Kitzler", img: TOY_IMG.bullet, state: "toy_outside", selfHeld: true, contacts: ["clit"],
    en: "a small bullet vibrator pressed against her clit", de: "ein kleiner Bullet-Vibrator an ihrem Kitzler",
    contactEn: "the bullet touches only her clit from outside", contactDe: "der Bullet liegt nur außen an ihrem Kitzler",
  },
  {
    id: "toy_ring", label: "Cockring", img: TOY_IMG.ring, needsMan: true, holder: false, noState: true, contacts: ["penis"],
    en: "a thick cock ring around the base of his penis", de: "ein Cockring um den Ansatz seines Penis",
    contactEn: "the ring sits only around the base of his penis", contactDe: "der Ring sitzt nur um den Ansatz seines Penis",
  },
];

// Kontaktstellen für die Körperkarte: Position im Bild und Beschriftung.
export const TOY_ZONES = {
  mouth: { label: "Mund", x: 70, y: 34 },
  hand: { label: "Hand", x: 34, y: 98 },
  clit: { label: "Kitzler", x: 70, y: 122 },
  vulva: { label: "Scheide", x: 70, y: 134 },
  anus: { label: "Anus", x: 70, y: 146 },
  penis: { label: "Penis", x: 98, y: 128 },
};

// Alle Stellen, die ein Toy versehentlich treffen könnte.
export const TOY_BODY_ZONES = ["mouth", "hand", "clit", "vulva", "anus", "penis"];

export const HOLDERS = [
  { id: "she", label: "Sie hält", en: "she holds it", de: "sie hält es" },
  { id: "he", label: "Er hält", en: "he holds it", de: "er hält es" },
  { id: "fixed", label: "Fest montiert", en: "", de: "" },
];

export const PEN_STATES = [
  { id: "mouth", label: "im Mund", en: "his glans and the front of the shaft inside her mouth, the rest of the shaft outside her lips", de: "die Eichel und das vordere Stück im Mund, der Schaft außerhalb der Lippen" },
  { id: "mouth_deep", label: "tief im Mund", en: "his shaft pushed deep into her mouth, her lips at the base, neck stretched", de: "der Schaft tief im Mund bis zu den Lippen am Schaftansatz, Hals gestreckt" },
  { id: "tongue", label: "Zunge an der Eichel", en: "only her tongue on the glans, her lips just below, shaft outside", de: "nur ihre Zunge an der Eichel, ihre Lippen darunter, der Schaft draußen" },
  { id: "at_entrance", label: "an der Öffnung", en: "his glans at her vulva, just touching, not inside", de: "die Eichel an ihrer Vulva, nur Berührung, nicht eingeführt" },
  { id: "outside", label: "davor", en: "his penis pressed against her vulva without entering", de: "sein Penis liegt an ihrer Vulva an, ohne einzudringen" },
  { id: "half", label: "halb eingeführt", en: "only the glans inside her, the rest of the shaft outside", de: "nur die Eichel ist eingeführt, der Schaft ist draußen" },
  { id: "inside", label: "tief eingeführt", en: "penis deep inside her", de: "der Penis ist tief eingeführt" },
  { id: "just_out", label: "herausgezogen", en: "he has just pulled out, penis wet and erect just outside her vulva, wet glans, open vulva", de: "er hat gerade herausgezogen, der Penis ist nass und erigiert direkt davor" },
];

// Stellungen, in denen der Penis im Mund ist.
export const MOUTH_PEN = ["mouth", "mouth_deep", "tongue"];

// Oral: die Handlung der Szene sagt die Stellung schon, sie wird gesetzt statt gewählt.
export const ORAL_PEN_STATE = {
  oral_giving: "mouth", oral_kneeling: "mouth", oral_self: "mouth",
  deepthroat: "mouth_deep", deepthroat_edge: "mouth_deep", balls_licking: "tongue",
};

// Prüfmaske Penis: die eine Öffnung, die er berührt, und was frei bleibt.
export const PEN_BODY_ZONES = ["mouth", "vulva", "anus"];

const PEN_CONTACT = {
  mouth: { zone: "mouth", en: "his shaft touches only her lips and tongue, her vulva and anus stay untouched", de: "der Schaft berührt nur ihre Lippen und Zunge, Vulva und Anus bleiben frei" },
  mouth_deep: { zone: "mouth", en: "his shaft goes only into her mouth and throat, her vulva and anus stay untouched", de: "der Schaft geht nur in Mund und Hals, Vulva und Anus bleiben frei" },
  tongue: { zone: "mouth", en: "only her tongue touches the glans, her lips stay below it, the shaft stays outside, no lips around the shaft", de: "nur ihre Zunge berührt die Eichel, ihre Lippen bleiben darunter, der Schaft bleibt draußen, keine Lippen um den Schaft" },
  at_entrance: { zone: "vulva", en: "his glans touches only the vulva opening, nothing goes inside", de: "die Eichel berührt nur den Scheideneingang, nichts dringt ein" },
  outside: { zone: "vulva", en: "his shaft lies against the vulva outside, nothing goes inside", de: "der Schaft liegt außen an der Vulva an, nichts dringt ein" },
  half: { zone: "vulva", en: "only his glans is inside the vagina, the shaft stays outside her", de: "nur die Eichel ist in der Scheide, der Schaft bleibt außerhalb" },
  inside: { zone: "vulva", en: "his shaft goes only into the vagina, nothing else of her body is touched", de: "der Schaft geht nur in die Scheide, sonst berührt er sie nicht" },
  just_out: { zone: "vulva", en: "his shaft is outside the vulva, nothing is inside her", de: "der Schaft ist außerhalb der Vulva, nichts ist eingeführt" },
};

// Anal: dieselbe Stellung, andere Öffnung.
const ANAL_CONTACT = {
  at_entrance: { en: "his glans touches only her anus, nothing goes inside", de: "die Eichel berührt nur ihren Anus, nichts dringt ein" },
  outside: { en: "his shaft lies against her anus outside, nothing goes inside", de: "der Schaft liegt außen an ihrem Anus an, nichts dringt ein" },
  half: { en: "only his glans is inside her anus, the shaft stays outside", de: "nur die Eichel ist in ihrem Anus, der Schaft bleibt draußen" },
  inside: { en: "his shaft goes only into her anus, her vulva stays untouched", de: "der Schaft geht nur in ihren Anus, ihre Vulva bleibt frei" },
  just_out: { en: "his shaft is outside her anus, nothing is inside her", de: "der Schaft ist außerhalb ihres Anus, nichts ist eingeführt" },
};

export function penContactOf(penState, { anal = false } = {}) {
  const entry = PEN_CONTACT[penState];
  if (!entry) return null;
  if (!anal || entry.zone === "mouth") return entry;
  return { ...entry, zone: "anus", ...(ANAL_CONTACT[penState] ?? {}) };
}

export const TOY_STATES = [
  { id: "toy_at_entrance", label: "am Eingang", en: "the dildo at her entrance, tip touching", de: "der Dildo liegt am Eingang an, nur die Spitze" },
  { id: "toy_half", label: "halb", en: "only the tip of the dildo inside her", de: "nur die Spitze des Dildos ist eingeführt" },
  { id: "toy_inserted", label: "eingeführt", en: "the dildo pushed in deep", de: "der Dildo ist tief eingeführt" },
  { id: "toy_outside", label: "nur außen", en: "the dildo pressed against her vulva, not inside", de: "der Dildo liegt an ihrer Vulva an, nicht eingeführt" },
];

export const AMOUNTS = [
  { id: "low", label: "wenig", en: "a few drops, single strands", de: "ein paar Tropfen, einzelne Fäden" },
  { id: "mid", label: "mittel", en: "moderate, running down", de: "mittel, läuft herunter" },
  { id: "high", label: "viel", en: "larger wet stain, some on the sheet", de: "größerer nasser Fleck, etwas auf dem Laken" },
];

// Aussehen. {c} is replaced by the chosen, neutral colour (R55).
export const OUTFITS = [
  { id: "nude", label: "Nackt", en: "completely nude, no bra, no panties, no fabric on her body", de: "komplett nackt" },
  { id: "topless", label: "Oben frei", en: "topless, bare breasts, wearing only {c} cotton briefs", de: "oben frei, nur {c} Baumwollslip" },
  { id: "bottomless", label: "Unten frei", en: "bottomless, bare vulva, wearing only a {c} top", de: "unten frei, nur ein {c} Top" },
  { id: "panties_aside", label: "Slip zur Seite", en: "{c} panties pulled to the side, vulva exposed", de: "{c} Slip zur Seite gezogen, Vulva frei" },
  { id: "bra_down", label: "BH herunter", en: "bra pulled down under her breasts, breasts bare", de: "BH unter die Brüste gezogen, Brüste frei" },
  { id: "dress_lifted", label: "Kleid hoch", en: "summer dress bunched up over her hips, no panties", de: "Sommerkleid über die Hüften geschoben, kein Slip" },
  { id: "lingerie_set", label: "Dessous-Set", en: "matching {c} lace lingerie, bra and thong", de: "passendes {c} Spitzen-Set, BH und Tanga" },
  { id: "bra_thong", label: "BH und Tanga", en: "{c} lace bra and matching thong", de: "{c} Spitzen-BH und Tanga" },
  { id: "bodysuit", label: "Body", en: "tight {c} bodysuit, pulled aside at the crotch", de: "enger {c} Body, am Schritt zur Seite" },
  { id: "nightdress", label: "Nachthemd", en: "thin {c} nightdress, bunched up over her hips", de: "dünnes {c} Nachthemd, hochgeschoben" },
  { id: "stockings", label: "Strapsen", en: "{c} hold-ups, otherwise nude", de: "{c} Strapsen, sonst nackt" },
  { id: "keep", label: "Wie im Bild", en: "", de: "bleibt wie im Quellbild", keep: true },
];

// Q1: Schamhaar als Zielwert, unabhängig von der Referenz.
export const PUBIC_HAIR = [
  { id: "shaved", label: "Rasiert", en: "completely shaved, smooth vulva, no pubic hair at all", de: "komplett rasiert, glatte Vulva, kein Schamhaar", negative: "no pubic hair, no stubble" },
  { id: "stubble", label: "Stoppeln", en: "short stubble, a few millimetres", de: "kurze Stoppeln, wenige Millimeter", negative: "no long hair, no smooth shaved skin" },
  { id: "strip", label: "Streifen", en: "narrow trimmed strip, otherwise shaved", de: "schmaler getrimmter Streifen, sonst rasiert", negative: "no full bush" },
  { id: "short", label: "Kurz", en: "short trimmed, close to the skin", de: "kurz getrimmt, nah an der Haut", negative: "no long hair" },
  { id: "natural", label: "Natur", en: "natural, trimmed short but not shaped", de: "natürlich, kurz getrimmt, nicht geformt", negative: "no shaved skin, no styled shape" },
  { id: "full", label: "Voll", en: "natural full, untrimmed", de: "natürlich voll, ungetrimmt", negative: "no shaved skin, no trimmed shape" },
];

// X1: Kopfhaltung, nur in der Vorlagen-Nachstellung.
export const HEAD_MODES = [
  { id: "as_in_template", label: "Kopf wie in der Vorlage", en: "", de: "" },
  { id: "visible", label: "Kopf im Bild", en: "Head fully in frame: widen the framing until the head is inside the picture.", de: "Kopf ganz im Bild: den Ausschnitt so weit aufziehen, dass der Kopf im Bild liegt." },
  { id: "turned_away", label: "Abgewandt", en: "Head turned away from the camera, back of the head or hard profile, face not toward the viewer.", de: "Kopf von der Kamera abgewandt, Hinterkopf oder hartes Profil, Gesicht nicht zum Betrachter." },
  { id: "looking_back", label: "Über die Schulter", en: "Head turned back over the shoulder toward the camera.", de: "Kopf über die Schulter zurück zur Kamera gedreht." },
  { id: "looking_at_camera", label: "Blick in die Kamera", en: "Head turned toward the camera, eyes to the lens.", de: "Kopf zur Kamera gedreht, Blick in die Linse." },
];

// Block 3: du im Bild. "off" gibt es nur ohne Mann, "visible" nur mit ihm.
export const HIS_HEAD_MODES = [
  { id: "off", label: "Nicht im Bild" },
  { id: "anonymous", label: "Nur Körper" },
  { id: "visible", label: "Gesicht sichtbar" },
];

// Block 3: wer im Bild ist. Eine Wahrheitsquelle für Regeln und Prompt.
export function himFrame(scene, hisHeadMode = "anonymous") {
  const withMan = Boolean(scene?.with_man);
  const known = HIS_HEAD_MODES.some((entry) => entry.id === hisHeadMode);
  const mode = known ? hisHeadMode : (withMan ? "anonymous" : "off");
  return {
    withMan,
    mode,
    // Nur Körper: in der Soloszene ist das eine Hand, in der Paarszene der Torso.
    present: mode === "anonymous" || (mode === "visible" && withMan),
    identified: mode === "visible" && withMan,
  };
}

// Block 4: ihre Körperhaltung. Eigene Achse, damit der Prompt nicht doppelt beschreibt.
export const HER_POSES = [
  { id: "back", label: "Auf dem Rücken", en: "lying on her back", de: "auf dem Rücken liegend" },
  { id: "back_raised", label: "Rücken, Beine hoch", en: "lying on her back, knees pulled up and legs apart", de: "auf dem Rücken liegend, Knie angezogen, Beine gespreizt" },
  { id: "stomach", label: "Auf dem Bauch", en: "lying on her stomach", de: "auf dem Bauch liegend" },
  { id: "side", label: "Auf der Seite", en: "lying on her side, top leg bent forward", de: "auf der Seite liegend, oberes Bein angewinkelt" },
  { id: "sit", label: "Sitzend", en: "sitting upright", de: "aufrecht sitzend" },
  { id: "sit_back", label: "Zurückgelehnt", en: "sitting leaning back, supported on her hands", de: "zurückgelehnt sitzend, auf die Hände gestützt" },
  { id: "kneel", label: "Kniend", en: "kneeling upright", de: "aufrecht kniend" },
  { id: "allfours", label: "Auf allen vieren", en: "on all fours, back slightly arched", de: "auf allen vieren, Rücken leicht durchgedrückt" },
  { id: "stand", label: "Stehend", en: "standing upright", de: "aufrecht stehend" },
  { id: "stand_bent", label: "Stehend, gebeugt", en: "standing bent forward at the hips", de: "stehend, in der Hüfte nach vorn gebeugt" },
];

// Block 4: welche Haltung eine Szene hergibt. Ohne Eintrag bleibt die Haltung der Szene.
const SCENE_POSES = {
  solo_toy_vag: ["back", "back_raised", "side", "sit_back", "allfours"],
  solo_toy_anal: ["side", "allfours", "back_raised", "stomach"],
  solo_toy_squirt: ["back", "back_raised", "sit_back"],
  solo_clit: ["back", "back_raised", "side", "sit_back"],
  solo_fingers: ["back", "back_raised", "side", "sit_back", "stomach"],
  oral_giving: ["allfours", "side", "kneel", "stand_bent"],
  oral_kneeling: ["kneel", "allfours", "sit"],
  oral_self: ["back", "side", "back_raised"],
  deepthroat: ["kneel", "allfours", "stand_bent"],
  oral_receiving: ["back", "back_raised", "sit_back"],
  face_sitting: ["kneel", "sit", "allfours"],
  deepthroat_edge: ["back"],
  balls_licking: ["kneel", "allfours", "sit"],
  vag_sex: ["back", "side", "allfours", "stomach", "sit_back", "stand_bent"],
  missionary: ["back", "back_raised"],
  pile_driver: ["back", "back_raised"],
  edge_of_bed: ["back", "back_raised"],
  legs_shoulders: ["back"],
  guide_in: ["back", "back_raised"],
  bent_over_furniture: ["stand_bent", "allfours"],
  cowgirl: ["sit", "sit_back"],
  reverse_cowgirl: ["sit", "sit_back", "kneel"],
  grinding_pov: ["sit", "sit_back"],
  standing_behind: ["stand_bent", "stand"],
  wall_fuck: ["stand"],
  carry_fuck: ["stand"],
  spooning: ["side"],
  pronebone: ["stomach"],
  face_down_ass_up: ["allfours", "stomach"],
  pull_out: ["back", "back_raised"],
  creampie: ["back", "back_raised"],
  anal_creampie: ["allfours", "side"],
  anal_sex: ["allfours", "stomach", "stand_bent", "side"],
  anal_fingers: ["allfours", "stand_bent"],
  both: ["allfours", "stand_bent"],
  cum_belly: ["back", "back_raised"],
  cum_breasts: ["back", "back_raised"],
  cum_face: ["back", "back_raised", "side", "kneel"],
  cum_mouth: ["back", "back_raised", "side", "kneel"],
  cum_back: ["stomach", "allfours"],
  squirt_fuck: ["allfours", "stand_bent"],
  squirt_riding: ["sit", "sit_back"],
  double_stim: ["allfours", "stand_bent"],
  after_sex: ["back", "side", "stomach"],
  after_squirt: ["back", "side"],
};

export const posesOf = (scene) => SCENE_POSES[scene?.id] ?? [];

// Block 4: deine Haltung. Zusammen mit ihrer Haltung entscheidet sie, was möglich ist.
export const HIM_POSES = [
  { id: "above", label: "Über ihr", en: "above her, weight on his arms", de: "über ihr, auf die Arme gestützt" },
  { id: "behind", label: "Hinter ihr, kniend", en: "behind her, kneeling", de: "hinter ihr kniend" },
  { id: "behind_stand", label: "Hinter ihr, stehend", en: "behind her, standing", de: "hinter ihr stehend" },
  { id: "head", label: "An ihrem Kopf", en: "at her head", de: "an ihrem Kopf" },
  { id: "front_sit", label: "Vor ihr, sitzend", en: "in front of her, sitting", de: "vor ihr sitzend" },
  { id: "front_stand", label: "Vor ihr, stehend", en: "in front of her, standing", de: "vor ihr stehend" },
  { id: "below", label: "Unter ihr", en: "under her, lying on his back", de: "unter ihr, auf dem Rücken liegend" },
  { id: "beside", label: "Neben ihr", en: "beside her, lying on his side", de: "neben ihr auf der Seite liegend" },
];

// Block 4: welche Haltungen je Akt zusammenpassen. Die Tabelle ist beidseitig:
// sie schränkt ihre Haltung durch deine ein und deine durch ihre.
const PAIRS = {
  oral: {
    back: ["head", "front_sit", "front_stand"],
    back_raised: ["head", "front_sit", "front_stand"],
    side: ["head"],
    sit: ["front_sit", "head", "below"],
    sit_back: ["front_sit", "head"],
    kneel: ["front_stand", "front_sit", "head", "below"],
    allfours: ["front_sit", "head", "below"],
    stand_bent: ["head", "front_stand", "front_sit"],
  },
  vaginal: {
    back: ["above", "front_stand"],
    back_raised: ["above", "front_stand"],
    side: ["behind", "beside", "above"],
    stomach: ["above", "behind"],
    sit: ["below", "front_sit"],
    sit_back: ["below", "front_sit"],
    kneel: ["front_stand", "behind", "below"],
    allfours: ["behind", "behind_stand"],
    stand: ["behind_stand", "above"],
    stand_bent: ["behind_stand", "behind"],
  },
  anal: {
    allfours: ["behind", "behind_stand"],
    stomach: ["above", "behind"],
    stand_bent: ["behind_stand", "behind"],
    side: ["behind", "beside"],
    back: ["above"],
    back_raised: ["above"],
  },
  cum: {
    back: ["above", "head", "front_stand"],
    back_raised: ["above", "head", "front_stand"],
    side: ["head", "beside"],
    sit_back: ["front_stand", "front_sit"],
    kneel: ["head", "front_stand"],
    stomach: ["behind", "above"],
    allfours: ["behind", "behind_stand"],
  },
  after: {
    back: ["beside", "above"],
    side: ["beside", "behind"],
    stomach: ["beside", "above"],
  },
};

// Squirtszenen zeigen Vaginal- oder Reithaltungen.
const GROUP_TABLE = { squirt: "vaginal" };

export const pairTable = (scene) => PAIRS[GROUP_TABLE[scene?.group] ?? scene?.group] ?? {};

// Welche Haltungen du in dieser Szene einnehmen kannst.
export function himPosesOf(scene) {
  const table = pairTable(scene);
  const all = [...new Set(posesOf(scene).flatMap((her) => table[her] ?? []))];
  const fixed = sceneHimPose(scene);
  // Steht deine Haltung schon im Szenentext, bleibt genau diese übrig.
  return fixed ? all.filter((id) => id === fixed) : all;
}

// Die Haltung, die im Szenentext steht: sie wird nicht doppelt beschrieben.
export function sceneHimPose(scene) {
  const action = String(scene?.action_en ?? "");
  if (/carries her|holds her up/.test(action)) return "above";
  if (/he stands behind her/.test(action)) return "behind_stand";
  if (/he kneels behind her/.test(action)) return "behind";
  if (/takes her from behind/.test(action)) return "behind";
  if (/she sits on him|she rides him|sits above his face/.test(action)) return "below";
  if (/he lies between her legs/.test(action)) return "head";
  if (/he sits or leans back/.test(action)) return "front_sit";
  if (/he kneels between her legs|he stands between her legs|he stands above/.test(action)) return "front_stand";
  if (/kneels at her head|he at her head/.test(action)) return "head";
  if (/kneels above her|he above her|he lies on top/.test(action)) return "above";
  if (/both lie collapsed/.test(action)) return "beside";
  if (/he behind her/.test(action)) return "behind";
  return "";
}

// Die Haltung, die in der Szene ohnehin steht: sie wird nicht doppelt beschrieben.
export function scenePose(scene) {
  const action = String(scene?.action_en ?? "");
  if (/on all fours|face down, ass up/i.test(action)) return "allfours";
  if (/lies flat on her stomach|lies on her stomach/i.test(action)) return "stomach";
  if (/lies on her side|both lie on their side/i.test(action)) return "side";
  if (/lies on (her|their) back|collapsed on their backs|lies on her back/i.test(action)) return "back";
  // Nur ihre eigene Haltung zählt: "er kniet" beschreibt nicht sie.
  if (/she kneels/i.test(action)) return "kneel";
  if (/she sits/i.test(action)) return "sit";
  if (/she stands|she bends over/i.test(action)) return "stand_bent";
  return "";
}

// Block 5: ihre Füße. Eigene Achse, weil sie im Bild viel kaputt machen.
export const FEET = [
  { id: "none", label: "Nicht im Bild" },
  { id: "flat", label: "Flach auf der Unterlage", en: "flat on the surface", de: "flach auf der Unterlage" },
  { id: "soles", label: "Sohlen zur Kamera", en: "soles turned toward the camera, toes relaxed", de: "Sohlen zur Kamera gedreht, Zehen entspannt" },
  { id: "toes", label: "Zehen gestreckt", en: "toes pointed, tops of the feet stretched", de: "Zehen gestreckt, Fußrücken gespannt" },
  { id: "air", label: "In der Luft", en: "lifted in the air", de: "in der Luft" },
  { id: "cross", label: "Übereinander", en: "ankles crossed", de: "Fußgelenke übereinander" },
  { id: "spread", label: "Weit auseinander", en: "wide apart", de: "weit auseinander" },
  { id: "on_him", label: "Auf seiner Brust", en: "resting on his chest", de: "auf seiner Brust liegend" },
];

// X4: Pflichtphrase, sobald ein Kopf gefordert ist.
export const HEAD_PHRASE = {
  en: "Head in a natural position for the pose, neck aligned with the spine, head not floating, correct proportions to the body.",
  de: "Kopf in natürlicher Lage zur Pose, Hals in der Achse der Wirbelsäule, Kopf nicht schwebend, richtige Proportionen zum Körper.",
};

// Q7: welche Körperbereiche ein Bild abdeckt.
export const COVERAGE = [
  { id: "face", label: "Gesicht" },
  { id: "torso", label: "Oberkörper" },
  { id: "lower", label: "Unterkörper" },
  { id: "detail", label: "Detail" },
  { id: "full", label: "Ganzkörper" },
];

export const OUTFIT_ACCESS = ["nude", "bottomless", "panties_aside", "dress_lifted", "bodysuit"];

// Scenes that need access; everything else lets the outfit be chosen freely (R52, R53).
export const ACCESS_SCENES = [
  "vag_sex", "anal_sex", "both", "creampie", "anal_creampie", "squirt_fuck", "squirt_riding",
  "double_stim", "anal_fingers", "solo_toy_vag", "solo_toy_anal", "solo_fingers", "guide_in",
];

// keep is locked on these: the fluid or the access needs bare skin.
export const KEEP_LOCKED = ["cum_belly", "cum_breasts", "cum_back"];

export const OUTFIT_MODIFIERS = [
  "one strap slipping off the shoulder",
  "fabric pushed up",
  "twisted hem",
  "red elastic marks on her skin where the band sat",
];

export const OUTFIT_COLORS = [
  { id: "black", label: "schwarz", en: "black", de: "schwarzes" },
  { id: "grey", label: "grau", en: "grey", de: "graues" },
  { id: "white", label: "weiß", en: "white", de: "weißes" },
  { id: "darkred", label: "dunkelrot", en: "dark red", de: "dunkelrotes" },
];

export const SCENE_GROUPS = [
  { id: "solo", label: "Solo" },
  { id: "oral", label: "Oral" },
  { id: "vaginal", label: "Vaginal" },
  { id: "anal", label: "Anal" },
  { id: "cum", label: "Sperma" },
  { id: "squirt", label: "Squirt" },
  { id: "after", label: "Danach" },
];

// Risiko als Enum: risk_low | risk_mid | risk_high.
export const RISK = [
  { id: "risk_low", label: "niedrig" },
  { id: "risk_mid", label: "mittel" },
  { id: "risk_high", label: "hoch" },
];

// Scenes that fail most often.
export const HIGH_RISK = [
  "carry_fuck", "wall_fuck", "both", "spooning", "face_down_ass_up", "anal_fingers", "double_stim",
  "squirt_riding", "guide_in", "pull_out", "cum_mouth", "cum_face",
];

// Only these scenes may show feet.
export const FEET_OK = ["edge_of_bed", "legs_shoulders", "pile_driver", "standing_behind"];

// Facts the anatomy check looks for. Base facts (one woman, man, POV, toy) come from the rules.
export const ASSERTIONS = {
  solo_toy_vag: ["toy_in_vulva"],
  solo_toy_anal: ["toy_in_anus", "vulva_visible_below"],
  solo_toy_squirt: ["toy_in_vulva", "fluid_from_urethra", "wet_stain"],
  solo_clit: ["toy_on_clit", "no_penetration"],
  solo_fingers: ["fingers_in_vulva"],
  oral_giving: ["penis_between_lips", "no_vulva_around_shaft", "eyes_up"],
  oral_kneeling: ["penis_between_lips", "full_shaft_visible"],
  oral_receiving: ["tongue_on_vulva"],
  face_sitting: ["vulva_on_mouth", "wet_chin"],
  deepthroat: ["shaft_deep_in_mouth", "lips_stretched"],
  deepthroat_edge: ["shaft_deep_in_mouth", "neck_stretched"],
  balls_licking: ["tongue_on_shaft_or_balls"],
  vag_sex: ["penis_in_vulva", "anus_visible_below"],
  missionary: ["penis_in_vulva"],
  legs_shoulders: ["penis_in_vulva", "legs_raised"],
  pile_driver: ["penis_in_vulva"],
  edge_of_bed: ["penis_in_vulva"],
  bent_over_furniture: ["penis_in_vulva"],
  cowgirl: ["penis_in_vulva"],
  reverse_cowgirl: ["penis_in_vulva", "her_back_to_camera"],
  grinding_pov: ["penis_base_visible"],
  standing_behind: ["penis_in_vulva"],
  wall_fuck: ["penis_in_vulva", "back_against_wall"],
  carry_fuck: ["penis_in_vulva", "legs_around_waist"],
  spooning: ["penis_in_vulva"],
  pronebone: ["penis_in_vulva", "vulva_not_visible"],
  face_down_ass_up: ["penis_in_vulva", "vulva_partly_visible"],
  pull_out: ["penis_outside_vulva", "wet_glans", "no_penetration"],
  guide_in: ["glans_at_entrance", "fingers_around_shaft"],
  anal_sex: ["penis_in_anus", "labia_visible_below"],
  anal_fingers: ["penis_in_vulva", "thumb_in_anus"],
  both: ["penis_in_vulva", "toy_in_anus", "both_openings_visible"],
  anal_creampie: ["semen_from_anus", "open_anus"],
  creampie: ["semen_from_vulva", "open_vulva"],
  cum_belly: ["semen_on_belly"],
  cum_breasts: ["semen_on_breasts"],
  cum_face: ["semen_on_face", "eyes_shut"],
  cum_mouth: ["semen_on_tongue", "mouth_open"],
  cum_back: ["semen_on_back"],
  squirt_fuck: ["fluid_from_urethra", "penis_in_vulva"],
  squirt_riding: ["fluid_from_urethra", "penis_in_vulva"],
  double_stim: ["dildo_on_clit", "penis_in_vulva"],
  after_sex: ["semen_on_skin", "penis_soft"],
  after_squirt: ["wet_stain", "wet_thighs", "penis_soft"],
};

// Counted on every picture, regardless of scene.
export const ANATOMY_ITEMS = ["two_arms", "two_legs", "one_head_per_person"];

// Full catalog from the brief. Seed source for the Scene entity.
const RAW_SCENES = [
  { id: "solo_toy_vag", group: "solo", label_de: "Sie mit Dildo vaginal", with_man: false, fluid: "none", toy_allowed: true, toy_forced_id: "toy_vag", needs_visible_vulva: true, hand_action: false, risk: "risk_low", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her back, legs apart, holding the dildo", action_de: "Sie liegt auf dem Rücken, Beine gespreizt, hält den Dildo", anatomy_en: "her vulva and pubic hair visible, legs spread", anatomy_de: "Vulva und Schamhaar sichtbar, Beine gespreizt", default_env: "env_bed", sort: 1 },
  { id: "solo_toy_anal", group: "solo", label_de: "Sie mit Dildo anal", with_man: false, fluid: "none", toy_allowed: true, toy_forced_id: "toy_anal", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: OHNE_CAR_SHOWER, cameras: ["cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her side, knees pulled up, holding the dildo", action_de: "Sie liegt auf der Seite, Knie angezogen, hält den Dildo", anatomy_en: "her anus visible from the side", anatomy_de: "Anus von der Seite sichtbar", default_env: "env_bed", sort: 2 },
  { id: "solo_toy_squirt", group: "solo", label_de: "Sie mit Dildo squirten", with_man: false, fluid: "squirt", toy_allowed: true, toy_forced_id: "toy_vag", needs_visible_vulva: true, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her back, legs apart, dildo in hand", action_de: "Sie liegt auf dem Rücken, Beine gespreizt, Dildo in der Hand", anatomy_en: "her vulva visible, wet skin", anatomy_de: "Vulva sichtbar, nasse Haut", default_env: "env_bed", sort: 3 },
  { id: "solo_clit", group: "solo", label_de: "Dildo am Kitzler", with_man: false, fluid: "none", toy_allowed: true, toy_forced_id: "toy_clit", needs_visible_vulva: true, hand_action: false, risk: "risk_low", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_detail"], pen_state_fixed: "", toy_state_fixed: "toy_outside", action_en: "she lies on her back, dildo pressed on her clit", action_de: "Sie liegt auf dem Rücken, Dildo am Kitzler", anatomy_en: "close view of her vulva", anatomy_de: "Nahaufnahme ihrer Vulva", default_env: "env_bed", sort: 4 },
  { id: "solo_fingers", group: "solo", label_de: "Sie mit Fingern", with_man: false, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her back, one hand between her legs", action_de: "Sie liegt auf dem Rücken, eine Hand zwischen den Beinen", anatomy_en: "her vulva visible, fingers", anatomy_de: "Vulva sichtbar, Finger", default_env: "env_bed", sort: 5 },

  { id: "oral_giving", group: "oral", label_de: "Sie bläst ihm einen", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov", "cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she leans over his lap, head lowered", action_de: "Sie beugt sich über seinen Schoß, Kopf gesenkt", anatomy_en: "his shaft between her lips", anatomy_de: "Sein Schaft zwischen ihren Lippen", default_env: "env_sofa", sort: 6 },
  { id: "oral_kneeling", group: "oral", label_de: "Sie kniet vor ihm", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: OHNE_CAR, cameras: ["cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she kneels on the floor in front of him, head at his hips", action_de: "Sie kniet auf dem Boden vor ihm, Kopf auf Hüfthöhe", anatomy_en: "full shaft visible from the side, lips around it", anatomy_de: "Ganzer Schaft von der Seite sichtbar, Lippen darum", default_env: "env_sofa", sort: 7 },
  { id: "oral_receiving", group: "oral", label_de: "Er leckt sie", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: true, risk: "risk_mid", his_face_possible: false, env_allowed: OHNE_CAR, cameras: ["cam_pov", "cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "he lies between her legs, one hand in his hair, head lowered", action_de: "Er liegt zwischen ihren Beinen, eine Hand in seinen Haaren, Kopf gesenkt", anatomy_en: "her vulva and his mouth", anatomy_de: "Ihre Vulva und sein Mund", default_env: "env_bed", sort: 8 },
  { id: "face_sitting", group: "oral", label_de: "Sie sitzt auf seinem Gesicht", with_man: true, fluid: "squirt", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: true, risk: "risk_mid", his_face_possible: false, env_allowed: OHNE_CAR, cameras: ["cam_pov", "cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she sits above his face, one hand on her thigh", action_de: "Sie sitzt über seinem Gesicht, eine Hand an ihrem Oberschenkel", anatomy_en: "her vulva pressed on his mouth, wet chin", anatomy_de: "Ihre Vulva auf seinem Mund, nasses Kinn", default_env: "env_bed", sort: 9 },
  { id: "deepthroat", group: "oral", label_de: "Deepthroat", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: true, risk: "risk_mid", his_face_possible: false, env_allowed: OHNE_CAR, cameras: ["cam_pov", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "he sits or leans back, she leans over his lap, his hand on the back of her head", action_de: "Er sitzt oder lehnt zurück, sie beugt sich über seinen Schoß, seine Hand am Hinterkopf", anatomy_en: "shaft deep in her mouth, neck stretched", anatomy_de: "Schaft tief im Mund, Hals gestreckt", default_env: "env_bed", sort: 10 },
  { id: "deepthroat_edge", group: "oral", label_de: "Deepthroat an der Bettkante", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: true, risk: "risk_mid", his_face_possible: false, env_allowed: OHNE_CAR, cameras: ["cam_pov_low", "cam_third"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her back at the bed edge, head tilted back, he stands above", action_de: "Sie liegt auf dem Rücken an der Bettkante, Kopf zurück, er steht davor", anatomy_en: "shaft deep in her mouth", anatomy_de: "Schaft tief im Mund", default_env: "env_bed", sort: 11 },
  { id: "balls_licking", group: "oral", label_de: "Sie leckt Hoden und Schaft", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: OHNE_CAR, cameras: ["cam_pov", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she kneels beside his hips, head down", action_de: "Sie kniet neben seinen Hüften, Kopf gesenkt", anatomy_en: "tongue on shaft and balls", anatomy_de: "Zunge an Schaft und Hoden", default_env: "env_bed", sort: 12 },
  // Block 3: sie liegt, masturbiert und hat ihn gleichzeitig im Mund.
  { id: "oral_self", group: "oral", label_de: "Sie bläst ihm einen und masturbiert dabei", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: true, risk: "risk_mid", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov", "cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her back, his shaft in her mouth, one hand between her legs", action_de: "Sie liegt auf dem Rücken, sein Schaft im Mund, eine Hand zwischen den Beinen", anatomy_en: "his shaft between her lips, her vulva and her fingers visible", anatomy_de: "Sein Schaft zwischen ihren Lippen, ihre Vulva und ihre Finger sichtbar", assertions: ["penis_between_lips", "fingers_in_vulva"], default_env: "env_bed", sort: 12.5 },

  // Anilingus fehlte im Katalog, obwohl die Prompts ihn beschreiben.
  { id: "anilingus", group: "oral", label_de: "Er leckt sie anal", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: true, risk: "risk_high", his_face_possible: false, env_allowed: OHNE_CAR, cameras: ["cam_pov", "cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she kneels on all fours, chest lowered to the surface, he kneels behind her, head lowered between her cheeks, both hands on her hips", action_de: "Sie kniet auf allen vieren, Oberkörper tief, er kniet hinter ihr, Kopf zwischen ihren Pobacken, beide Hände an ihren Hüften", anatomy_en: "his tongue on her anus, her vulva below it, anus and vulva clearly separated", anatomy_de: "Seine Zunge an ihrem Anus, ihre Vulva darunter, Anus und Vulva klar getrennt", assertions: ["tongue_on_anus", "vulva_below"], default_env: "env_bed", sort: 12.6 },
  { id: "sixty_nine", group: "oral", label_de: "69", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: true, risk: "risk_mid", his_face_possible: false, env_allowed: OHNE_CAR, cameras: ["cam_pov", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her back, he lies above her in the opposite direction, her mouth at his hips, his mouth between her legs, her hands on his thighs", action_de: "Sie liegt auf dem Rücken, er liegt über ihr in Gegenrichtung, ihr Mund an seinen Hüften, sein Mund zwischen ihren Beinen, ihre Hände an seinen Oberschenkeln", anatomy_en: "her vulva and his mouth, his shaft between her lips, two people in opposite directions", anatomy_de: "Ihre Vulva und sein Mund, sein Schaft zwischen ihren Lippen, zwei Personen in Gegenrichtung", assertions: ["tongue_on_vulva", "penis_between_lips"], default_env: "env_bed", sort: 12.7 },

  { id: "vag_sex", group: "vaginal", label_de: "Vaginalsex", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: false, risk: "risk_mid", his_face_possible: true, env_allowed: ALL_ENVS, cameras: ["cam_pov", "cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "he takes her, her legs apart", action_de: "Er nimmt sie, ihre Beine gespreizt", anatomy_en: "genitals visible", anatomy_de: "Genitalien sichtbar", default_env: "env_bed", sort: 13 },
  { id: "missionary", group: "vaginal", label_de: "Missionar", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: false, risk: "risk_mid", his_face_possible: true, env_allowed: ALL_ENVS, cameras: ["cam_pov", "cam_pov_low", "cam_third"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her back, legs up, he above her", action_de: "Sie liegt auf dem Rücken, Beine hoch, er über ihr", anatomy_en: "genitals visible", anatomy_de: "Genitalien sichtbar", default_env: "env_bed", sort: 14 },
  { id: "legs_shoulders", group: "vaginal", label_de: "Beine auf den Schultern", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: false, risk: "risk_mid", his_face_possible: true, env_allowed: ALL_ENVS, cameras: ["cam_pov", "cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "her legs over his shoulders, he above her", action_de: "Ihre Beine über seinen Schultern, er über ihr", anatomy_en: "vulva stretched, legs raised", anatomy_de: "Vulva gedehnt, Beine erhoben", default_env: "env_bed", sort: 15 },
  { id: "pile_driver", group: "vaginal", label_de: "Piledriver", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her back, legs pushed back, he kneels above her", action_de: "Sie liegt auf dem Rücken, Beine zurückgedrückt, er kniet über ihr", anatomy_en: "vulva stretched from above", anatomy_de: "Vulva von oben gedehnt", default_env: "env_bed", sort: 16 },
  { id: "edge_of_bed", group: "vaginal", label_de: "An der Bettkante", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: false, risk: "risk_mid", his_face_possible: true, env_allowed: ["env_bed", "env_hotel"], cameras: ["cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her back at the bed edge, he stands between her legs", action_de: "Sie liegt auf dem Rücken an der Bettkante, er steht zwischen ihren Beinen", anatomy_en: "legs apart over the edge", anatomy_de: "Beine gespreizt über der Kante", default_env: "env_bed", sort: 17 },
  { id: "bent_over_furniture", group: "vaginal", label_de: "Über die Kante gebeugt", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: ["env_bed", "env_sofa", "env_kitchen", "env_hotel"], cameras: ["cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she bends over the furniture edge, he stands behind her", action_de: "Sie beugt sich über die Kante, er steht hinter ihr", anatomy_en: "vulva visible from behind", anatomy_de: "Vulva von hinten sichtbar", default_env: "env_kitchen", sort: 18 },
  { id: "cowgirl", group: "vaginal", label_de: "Sie reitet ihn", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: true, env_allowed: ALL_ENVS, cameras: ["cam_pov", "cam_pov_low", "cam_third"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she sits on him, upright, one hand on his chest", action_de: "Sie sitzt auf ihm, aufrecht, eine Hand auf seiner Brust", anatomy_en: "her hips over his lap", anatomy_de: "Ihre Hüften über seinem Schoß", default_env: "env_bed", sort: 19 },
  { id: "reverse_cowgirl", group: "vaginal", label_de: "Sie reitet ihn rückwärts", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov", "cam_pov_low", "cam_third"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she sits on him facing away, back to camera", action_de: "Sie sitzt auf ihm mit dem Rücken zur Kamera", anatomy_en: "her back and ass, his hands on her hips", anatomy_de: "Ihr Rücken und Po, seine Hände an ihren Hüften", default_env: "env_bed", sort: 20 },
  { id: "grinding_pov", group: "vaginal", label_de: "Sie reibt sich auf ihm", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov_low"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she sits on him, leaning forward", action_de: "Sie sitzt auf ihm, nach vorn gelehnt", anatomy_en: "penis partly visible between the bodies", anatomy_de: "Penis teilweise zwischen den Körpern sichtbar", default_env: "env_bed", sort: 21 },
  { id: "standing_behind", group: "vaginal", label_de: "Stehend von hinten", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: OHNE_CAR, cameras: ["cam_pov_low", "cam_third"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she stands bent over, he stands behind her, one hand on her hip", action_de: "Sie steht gebeugt, er steht hinter ihr, eine Hand an ihrer Hüfte", anatomy_en: "vulva visible from behind", anatomy_de: "Vulva von hinten sichtbar", default_env: "env_bed", sort: 22 },
  { id: "wall_fuck", group: "vaginal", label_de: "Gegen die Wand", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: true, risk: "risk_high", his_face_possible: true, env_allowed: ["env_bed", "env_bath", "env_sofa", "env_kitchen", "env_hotel"], cameras: ["cam_third"], pen_state_fixed: "inside", toy_state_fixed: "", action_en: "he holds her up against the wall, her legs around him", action_de: "Er hält sie hoch gegen die Wand, ihre Beine um ihn", anatomy_en: "her back against the wall", anatomy_de: "Ihr Rücken an der Wand", default_env: "env_bed", sort: 23 },
  { id: "carry_fuck", group: "vaginal", label_de: "Er trägt sie", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: true, risk: "risk_high", his_face_possible: true, env_allowed: OHNE_CAR_SHOWER, cameras: ["cam_third"], pen_state_fixed: "inside", toy_state_fixed: "", action_en: "he carries her, her arms around his neck", action_de: "Er trägt sie, ihre Arme um seinen Hals", anatomy_en: "her legs around his waist", anatomy_de: "Ihre Beine um seine Taille", default_env: "env_bed", sort: 24 },
  { id: "spooning", group: "vaginal", label_de: "Löffelchen", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_high", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov_low", "cam_third"], pen_state_fixed: "", toy_state_fixed: "", action_en: "both lie on their side, he behind her", action_de: "Beide liegen auf der Seite, er hinter ihr", anatomy_en: "hips together", anatomy_de: "Hüften zusammen", default_env: "env_bed", sort: 25 },
  { id: "pronebone", group: "vaginal", label_de: "Pronebone", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov", "cam_pov_low", "cam_third"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies flat on her stomach, he lies on top", action_de: "Sie liegt flach auf dem Bauch, er liegt auf ihr", anatomy_en: "penis entering her from behind, vulva hidden under the bodies", anatomy_de: "Penis dringt von hinten ein, Vulva unter den Körpern verdeckt", default_env: "env_bed", sort: 26 },
  { id: "face_down_ass_up", group: "vaginal", label_de: "Gesicht unten, Po hoch", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_high", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she kneels face down, ass up, he kneels behind her", action_de: "Sie kniet mit dem Gesicht nach unten, Po hoch, er kniet hinter ihr", anatomy_en: "vulva partly visible", anatomy_de: "Vulva teilweise sichtbar", default_env: "env_bed", sort: 27 },
  { id: "pull_out", group: "vaginal", label_de: "Herausgezogen", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "just_out", toy_state_fixed: "", action_en: "he kneels between her legs, upright", action_de: "Er kniet zwischen ihren Beinen, aufrecht", anatomy_en: "wet glans, open vulva", anatomy_de: "nasse Eichel, offene Vulva", default_env: "env_bed", sort: 28 },
  { id: "guide_in", group: "vaginal", label_de: "Sie führt ihn ein", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: true, risk: "risk_mid", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_detail"], pen_state_fixed: "at_entrance", toy_state_fixed: "", action_en: "she lies on her back, her hand between them", action_de: "Sie liegt auf dem Rücken, ihre Hand zwischen ihnen", anatomy_en: "glans at her entrance, her fingers around the shaft", anatomy_de: "Eichel an ihrem Eingang, ihre Finger um den Schaft", default_env: "env_bed", sort: 29 },

  { id: "anal_sex", group: "anal", label_de: "Analsex", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov", "cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "he takes her from behind, one hand on her hip", action_de: "Er nimmt sie von hinten, eine Hand an ihrer Hüfte", anatomy_en: "anus visible", anatomy_de: "Anus sichtbar", default_env: "env_bed", sort: 30 },
  { id: "anal_fingers", group: "anal", label_de: "Anal mit Daumen", with_man: true, fluid: "none", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: true, risk: "risk_high", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov_low", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "he takes her from behind, one hand on her hip", action_de: "Er nimmt sie von hinten, eine Hand an ihrer Hüfte", anatomy_en: "penis in her vagina, thumb in her anus", anatomy_de: "Penis in ihrer Scheide, Daumen in ihrem Anus", default_env: "env_bed", sort: 31 },
  { id: "both", group: "anal", label_de: "Dildo anal und Sex vaginal", with_man: true, fluid: "none", toy_allowed: true, toy_forced_id: "wall", needs_visible_vulva: true, hand_action: false, risk: "risk_high", his_face_possible: false, env_allowed: ["env_bed", "env_hotel"], cameras: ["cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "inside", toy_state_fixed: "toy_inserted", action_en: "he takes her from behind, one hand on her hip", action_de: "Er nimmt sie von hinten, eine Hand an ihrer Hüfte", anatomy_en: "both openings visible", anatomy_de: "beide Öffnungen sichtbar", default_env: "env_bed", sort: 32 },
  { id: "anal_creampie", group: "anal", label_de: "Anal-Creampie", with_man: true, fluid: "semen", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: MIT_UNTERLAGE, cameras: ["cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "just_out", toy_state_fixed: "", action_en: "he kneels behind her, upright", action_de: "Er kniet hinter ihr, aufrecht", anatomy_en: "open anus, semen running out, thicker and whiter than vaginal", anatomy_de: "offener Anus, Sperma läuft heraus, dicker und weißer als vaginal", default_env: "env_bed", sort: 33 },

  { id: "creampie", group: "cum", label_de: "Creampie", with_man: true, fluid: "semen", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: MIT_UNTERLAGE, cameras: ["cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "just_out", toy_state_fixed: "", action_en: "he kneels between her legs, upright", action_de: "Er kniet zwischen ihren Beinen, aufrecht", anatomy_en: "open vulva, semen running out", anatomy_de: "offene Vulva, Sperma läuft heraus", default_env: "env_bed", sort: 34 },
  { id: "cum_belly", group: "cum", label_de: "Sperma auf den Bauch", with_man: true, fluid: "semen", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: MIT_UNTERLAGE, cameras: ["cam_pov", "cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her back, he kneels above her", action_de: "Sie liegt auf dem Rücken, er kniet über ihr", anatomy_en: "his penis above her belly", anatomy_de: "Sein Penis über ihrem Bauch", default_env: "env_bed", sort: 35 },
  { id: "cum_breasts", group: "cum", label_de: "Sperma auf die Brüste", with_man: true, fluid: "semen", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: true, env_allowed: MIT_UNTERLAGE, cameras: ["cam_pov", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her back, he above her chest", action_de: "Sie liegt auf dem Rücken, er über ihrer Brust", anatomy_en: "semen on both breasts", anatomy_de: "Sperma auf beiden Brüsten", default_env: "env_bed", sort: 36 },
  { id: "cum_face", group: "cum", label_de: "Sperma ins Gesicht", with_man: true, fluid: "semen", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her back, he kneels at her head", action_de: "Sie liegt auf dem Rücken, er kniet an ihrem Kopf", anatomy_en: "semen on cheek and lips, eyes squeezed shut", anatomy_de: "Sperma auf Wange und Lippen, Augen fest zugekniffen", default_env: "env_bed", sort: 37 },
  { id: "cum_mouth", group: "cum", label_de: "Sperma in den Mund", with_man: true, fluid: "semen", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her back, mouth open, he at her head", action_de: "Sie liegt auf dem Rücken, Mund offen, er an ihrem Kopf", anatomy_en: "semen on tongue, mouth open, she shows it", anatomy_de: "Sperma auf der Zunge, Mund offen, sie zeigt es", default_env: "env_bed", sort: 38 },
  { id: "cum_back", group: "cum", label_de: "Sperma auf den Rücken", with_man: true, fluid: "semen", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_mid", his_face_possible: true, env_allowed: MIT_UNTERLAGE, cameras: ["cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her stomach, he kneels behind her", action_de: "Sie liegt auf dem Bauch, er kniet hinter ihr", anatomy_en: "semen on her back, running down her side", anatomy_de: "Sperma auf ihrem Rücken, läuft an ihrer Seite herunter", default_env: "env_bed", sort: 39 },

  { id: "squirt_fuck", group: "squirt", label_de: "Squirt beim Sex", with_man: true, fluid: "squirt", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: false, risk: "risk_mid", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov_low", "cam_third"], pen_state_fixed: "", toy_state_fixed: "", action_en: "he takes her from behind", action_de: "Er nimmt sie von hinten", anatomy_en: "penis inside her, wet thighs", anatomy_de: "Penis in ihr, nasse Oberschenkel", default_env: "env_bed", sort: 40 },
  { id: "squirt_riding", group: "squirt", label_de: "Squirt beim Reiten", with_man: true, fluid: "squirt", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: false, risk: "risk_high", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov_low", "cam_third"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she rides him, leaning back", action_de: "Sie reitet ihn, nach hinten gelehnt", anatomy_en: "fluid on his thighs", anatomy_de: "Flüssigkeit auf seinen Oberschenkeln", default_env: "env_bed", sort: 41 },
  { id: "double_stim", group: "squirt", label_de: "Doppelte Stimulation", with_man: true, fluid: "squirt", toy_allowed: true, toy_forced_id: "clit", needs_visible_vulva: true, hand_action: true, risk: "risk_high", his_face_possible: false, env_allowed: ALL_ENVS, cameras: ["cam_pov_low", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "toy_inserted", action_en: "he takes her from behind, one hand between her legs", action_de: "Er nimmt sie von hinten, eine Hand zwischen ihren Beinen", anatomy_en: "dildo on her clit", anatomy_de: "Dildo an ihrem Kitzler", default_env: "env_bed", sort: 42 },

  { id: "after_sex", group: "after", label_de: "Danach", with_man: true, fluid: "semen", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: false, hand_action: false, risk: "risk_low", his_face_possible: true, env_allowed: MIT_UNTERLAGE, cameras: ["cam_pov", "cam_third", "cam_detail"], pen_state_fixed: "outside", toy_state_fixed: "", action_en: "both lie collapsed on their backs", action_de: "Beide liegen erschöpft auf dem Rücken", anatomy_en: "semen on belly, wet stain", anatomy_de: "Sperma auf dem Bauch, nasser Fleck", default_env: "env_bed", sort: 43 },
  { id: "after_squirt", group: "after", label_de: "Danach (Squirt)", with_man: true, fluid: "squirt", toy_allowed: false, toy_forced_id: "", needs_visible_vulva: true, hand_action: false, risk: "risk_low", his_face_possible: false, env_allowed: MIT_UNTERLAGE, cameras: ["cam_pov", "cam_third", "cam_detail"], pen_state_fixed: "", toy_state_fixed: "", action_en: "she lies on her back, legs still apart", action_de: "Sie liegt auf dem Rücken, Beine noch gespreizt", anatomy_en: "wet thighs, wet stain", anatomy_de: "nasse Oberschenkel, nasser Fleck", default_env: "env_bed", sort: 44 },
];

// R66/R67: Gesicht im Bild und Frame-Anker je Szene (Reihenfolge wie im Katalog).
const FACE_ANCHOR = {
  solo_toy_vag: [true, "toy centered between her legs"],
  solo_toy_anal: [false, "toy from the right edge"],
  solo_toy_squirt: [true, "toy from below"],
  solo_clit: [false, "toy centered on her clit"],
  solo_fingers: [true, "hand centered"],
  oral_giving: [true, "shaft from the top edge, mouth centered"],
  oral_kneeling: [true, "shaft from the left edge"],
  oral_receiving: [true, "mouth centered on her vulva"],
  face_sitting: [true, "vulva centered, chin below"],
  deepthroat: [true, "shaft from the top edge"],
  deepthroat_edge: [true, "shaft from above"],
  balls_licking: [true, "shaft upper right, tongue lower left"],
  oral_self: [true, "shaft from above, hand lower center"],
  vag_sex: [true, "penis from below, vulva centered"],
  missionary: [true, "penis from above"],
  legs_shoulders: [true, "penis from above"],
  pile_driver: [true, "penis from the top edge"],
  edge_of_bed: [true, "penis from below"],
  bent_over_furniture: [true, "penis from behind"],
  cowgirl: [true, "penis from below"],
  reverse_cowgirl: [true, "penis from below, back centered"],
  grinding_pov: [true, "penis base lower center"],
  standing_behind: [true, "penis from behind"],
  wall_fuck: [true, "penis from below"],
  carry_fuck: [true, "penis lower center"],
  spooning: [true, "penis from behind"],
  pronebone: [false, "penis from above behind"],
  face_down_ass_up: [false, "penis from behind, ass centered"],
  pull_out: [false, "glans above vulva, shaft away"],
  guide_in: [false, "shaft lower right, glans centered"],
  anal_sex: [true, "penis from behind, anus centered"],
  anal_fingers: [true, "penis from behind, thumb lower center"],
  both: [true, "toy from below, penis from behind"],
  anal_creampie: [false, "anus lower center"],
  creampie: [false, "vulva lower center"],
  cum_belly: [false, "target zone lower third"],
  cum_breasts: [false, "target zone center"],
  cum_face: [true, "penis above, face centered"],
  cum_mouth: [true, "penis above, mouth centered"],
  cum_back: [false, "back centered"],
  squirt_fuck: [true, "penis from behind, fluid lower center"],
  squirt_riding: [true, "fluid lower center"],
  double_stim: [true, "dildo lower center"],
  after_sex: [true, "bodies upper half"],
  after_squirt: [true, "thighs lower half"],
};

// Block 8: sexuell Machbares wird nicht gesperrt, das Spielzeug ist dort erlaubt.
const TOY_SCENES = [
  "anal_sex", "anal_fingers", "anal_creampie", "oral_giving", "oral_kneeling", "deepthroat",
  "deepthroat_edge", "balls_licking", "oral_receiving", "face_sitting",
  "cum_face", "cum_mouth", "cum_belly", "cum_breasts",
  "cum_back", "after_sex", "after_squirt",
  // Beim Vaginalsex ist der anale Dildo möglich, deshalb gilt toy_allowed auch hier.
  "vag_sex",
];

// Werte der Endfassung, die vom alten Katalog abweichen.
const OVERRIDES = {
  // Diese Akte legen das Spielzeug fest: es steht schon in der Auswahl, der Rest baut darauf auf.
  solo_toy_vag: { risk: "risk_mid", cameras: ["cam_third", "cam_detail", "cam_face_detail"], toy_forced_id: "toy_vag" },
  solo_toy_anal: { toy_forced_id: "toy_anal" },
  solo_toy_squirt: { toy_forced_id: "toy_vag" },
  solo_clit: { toy_forced_id: "toy_clit" },
  cum_face: { risk: "risk_high" },
  cum_mouth: { risk: "risk_high" },
  both: { cameras: ["cam_third_low", "cam_detail"] },
  guide_in: { cameras: ["cam_face_detail"] },
  // Block 6: jede Szene muss mindestens zwei Quellen können.
  wall_fuck: { cameras: ["cam_third", "cam_detail"] },
  carry_fuck: { cameras: ["cam_third", "cam_detail"] },
};

// Die Datenbank kennt nur ihre eigene id: der Slug steht im Feld "slug" und wird zur Arbeits-id.
export const withSlug = (rows = []) =>
  (rows ?? []).map((row) => {
    const slug = row.slug || row.id;
    const merged = { ...row, id: slug, ...(OVERRIDES[slug] ?? {}) };
    return { ...merged,
      ...(TOY_SCENES.includes(slug) ? { toy_allowed: true } : {}),
      no_self: Boolean(row.no_self || NO_SELF.includes(slug)),
      cameras: sceneCameras(merged),
      her_face_in_frame: FACE_ANCHOR[slug]?.[0] ?? true,
      frame_anchor: FACE_ANCHOR[slug]?.[1] ?? "",
      dbId: row.id };
  });

export const SCENES = RAW_SCENES.map((scene) => {
  const merged = { ...scene, ...(OVERRIDES[scene.id] ?? {}) };
  return {
    ...merged,
    ...(TOY_SCENES.includes(scene.id) ? { toy_allowed: true } : {}),
    no_self: NO_SELF.includes(scene.id),
    cameras: sceneCameras(merged),
    her_face_in_frame: FACE_ANCHOR[scene.id]?.[0] ?? true,
    frame_anchor: FACE_ANCHOR[scene.id]?.[1] ?? "",
  };
});