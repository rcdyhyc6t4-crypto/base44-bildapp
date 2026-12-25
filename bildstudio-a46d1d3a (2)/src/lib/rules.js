// Availability engine and prompt checks. Used unchanged by the page and by the server.
import {
  ACCESS_SCENES, AMOUNTS, ANATOMY_ITEMS, ASSERTIONS, CAMERAS, DETAIL_CAMERAS, ENVIRONMENTS, FEET, HER_POSES,
  HIS_HEAD_MODES, HIM_POSES, HOLDERS, IDENTITY_MARKER, KEEP_LOCKED, LIGHTS, MOUTH_PEN, NO_SELF, ORAL_PEN_STATE,
  OUTFIT_ACCESS, OUTFITS, PEN_STATES, SOURCES, SQUIRT_MODES, THIRD_CAMERAS, TOYS, TOY_STATES, allowedSources, himFrame,
  himPosesOf, pairTable, penContactOf, posesOf, sceneHimPose, scenePose,
} from "@/lib/sceneCatalog";

// R81
// Nur Übertreibungen, die das Bild kaputt machen. Qualitätswörter wie "photorealistic",
// "cinematic" oder "8k" stehen hier nicht: die Prüfung verlangt sie selbst im Look-Block.
export const FORBIDDEN = [
  "explosive", "massive", "fountain", "jet", "spray", "gush", "huge load", "thick white",
];

// Risiko als Enum risk_low | risk_mid | risk_high; alte Werte bleiben lesbar.
export function riskOf(scene) {
  const raw = String(scene?.risk ?? "").replace("risk_", "");
  if (raw === "hoch") return "high";
  if (raw === "mittel") return "mid";
  if (raw === "niedrig") return "low";
  return raw || "mid";
}

// toy_forced_id ist der neue Feldname, toy_forced bleibt als Altbestand lesbar.
const forcedToy = (scene) => scene?.toy_forced_id || scene?.toy_forced || "";

const FIXED_PEN_REASON = {
  at_entrance: "Diese Szene zeigt den Moment davor.",
  half: "Diese Szene zeigt nur die Eichel.",
  inside: "Er hält sie, die Einführung liegt fest.",
  just_out: "Diese Szene zeigt den Moment nach dem Herausziehen.",
  outside: "Sie liegen danach, nichts ist eingeführt.",
};

const FIELD_OPTIONS = {
  cameraId: CAMERAS, lightId: LIGHTS, envId: ENVIRONMENTS, toyId: TOYS, holderId: HOLDERS,
  penState: PEN_STATES, toyState: TOY_STATES, amount: AMOUNTS, outfit: OUTFITS, source: SOURCES,
  hisHeadMode: HIS_HEAD_MODES, squirt: SQUIRT_MODES,
};

// Block 1: die Quelle steht vor der Kamera, sie bestimmt den Ausschnitt.
const FIELD_KEYS = {
  source: "source",
  cameraId: "camera", lightId: "light", envId: "env", toyId: "toy",
  holderId: "holder", penState: "pen", toyState: "toyState", amount: "amount", outfit: "outfit",
  hisHeadMode: "headMode", squirt: "squirt",
};

const DAYLIGHT_ENVS = ["env_balcony", "env_car"];

// Gruppen ohne Bezug zur Szene verschwinden still, statt eine Meldung zu erzeugen.
const SILENT_WHEN_HIDDEN = {
  amount: "amount", penState: "pen", toyId: "toy", holderId: "holder", toyState: "toyState",
};

// Hier hat er sie auf dem Arm: keine Hand für den Dildo frei.
const NO_HIM_HAND = ["wall_fuck", "carry_fuck"];

// Ihr Mund ist in diesen Szenen schon belegt.
const MOUTH_BUSY = ["oral_giving", "oral_kneeling", "deepthroat", "deepthroat_edge", "balls_licking", "cum_mouth"];

// Ein Kopfteil, an dem das Spielzeug hält, gibt es nur im Bett.
const HEADBOARD_ENVS = ["env_bed", "env_hotel"];

// Szenen, in denen sein Penis nicht im Bild ist: dort gibt es keine Stellung.
const PEN_OFF_SCENES = ["oral_receiving", "face_sitting", "anal_fingers"];

// Block 2/5: die Kameras, die eine Szene mit dieser Quelle wirklich hergibt.
// Ist keine dabei, kommt die erste Kamera der Quelle dazu: die Kamera wird nie leer.
export function cameraPool(scene, source) {
  const sceneCams = scene?.cameras ?? [];
  const sourceCams = SOURCES.find((entry) => entry.id === source)?.cameras ?? [];
  const own = sourceCams.filter((id) => !DETAIL_CAMERAS.includes(id));
  const pool = sceneCams.filter((id) => own.includes(id));
  if (!pool.length && own.length) pool.push(own[0]);
  // Detail und Gesicht nah gehören zu jeder Quelle: eine Detailaufnahme hängt
  // nicht davon ab, wer das Handy hält.
  if (sceneCams.some((id) => DETAIL_CAMERAS.includes(id))) {
    for (const id of DETAIL_CAMERAS) if (!pool.includes(id)) pool.push(id);
  }
  return pool;
}

// Block 4: Szenen, die mit dieser Quelle gar nicht gehen.
export function sceneHiddenReason(entry, { source = "third", hisHeadMode = "anonymous" } = {}) {
  const sources = allowedSources(entry);
  // Ohne gewählte Quelle bleibt jeder Akt wählbar: die Quelle entscheidet erst danach.
  if (source && !sources.includes(source)) {
    const noSelf = Boolean(entry.no_self) || NO_SELF.includes(entry.id);
    return noSelf && source === "her" ? "Sie hat in dieser Stellung keine Hand frei." : "Aus dieser Quelle nicht aufnehmbar.";
  }
  // Block 3: mit Gesicht im Bild braucht es eine dritte Perspektive.
  if (hisHeadMode === "visible" && entry.with_man && !(entry.cameras ?? []).some((id) => THIRD_CAMERAS.includes(id))) {
    return "Ohne dritt-Perspektive nicht drehbar, solange dein Gesicht im Bild ist.";
  }
  // Ein Ausschnitt kann dein Gesicht nicht zeigen: dann fehlt die weite Perspektive.
  if (source && hisHeadMode === "visible" && entry.with_man) {
    const wide = cameraPool(entry, source).filter((id) => !DETAIL_CAMERAS.includes(id));
    if (!wide.length) return "Diese Szene zeigt nur einen Ausschnitt: dein Gesicht wäre nicht im Bild.";
  }
  if ((entry.fluid ?? "none") === "squirt" && !entry.needs_visible_vulva) return "Squirt braucht eine sichtbare Vulva.";
  // Pronebone-Regel: auf dem Bauch fließt nichts.
  if (entry.id === "pronebone" && (entry.fluid ?? "none") !== "none") return "Auf dem Bauch fließt nichts.";
  // Der Ausschnitt hängt an der Quelle: ohne Quelle gibt es hier nichts zu prüfen.
  if (source) {
    const pool = cameraPool(entry, source);
    const details = (entry.cameras ?? []).some((id) => DETAIL_CAMERAS.includes(id));
    if (!pool.length && !details) return "Keine Perspektive für diese Quelle.";
  }
  return "";
}

// Q11/Q12: wie viele Referenzen gebraucht werden und ob ein Gesicht Pflicht ist.
export function minReferences(scene) {
  // Block 12: ohne Gesicht genügt eine Referenz, mit Gesicht sind es zwei.
  return scene?.her_face_in_frame === false ? 1 : 2;
}

// Q9–Q12: Ampel, Bedarf und Sperre aus der Abdeckung der gewählten Referenzen.
export function referencePlan({ scene, mode, himIdentified = false, baseUsable = true, baseFrontal = true, refs = [] }) {
  if (mode === "mode_background") return { need: 0, faceRequired: false, blocked: false, warn: "" };
  const faceRule = scene?.her_face_in_frame !== false;
  const tags = new Set((refs ?? []).flatMap((ref) => ref?.coverage ?? []));
  const need = minReferences(scene, { himIdentified, baseUsable, baseFrontal });
  const hasFace = tags.has("face") || tags.has("full");
  return {
    need,
    hasFace,
    lights: {
      face: hasFace,
      torso: tags.has("torso") || tags.has("full") || tags.has("detail"),
      lower: tags.has("lower") || tags.has("detail") || tags.has("full"),
    },
    faceRequired: faceRule && !baseUsable,
    blocked: faceRule && !baseUsable && !hasFace,
    warn: faceRule && !baseFrontal ? "Basisbild ist seitlich oder abgewandt: zwei Referenzen, eine frontal, eine Dreiviertel." : "",
  };
}

// Block 1: genau eine Wahrheitsquelle. Was hier einen Grund bekommt, wird nicht
// gerendert, und der Server liest exakt dieselben Maps.
export function computeAvailability(input) {
  const { scene, scenes = [], cameraId, envId, lightId, toyId, holderId, penState, toyState, amount, resolution } = input;
  const { outfit = "nude", hasHimSet: hasHimFlag = false, sourceIsResult = false, hisHeadMode = "anonymous" } = input;
  const { refCount = 0, faceProtect = true, source = "third", squirt = "off", hisPose = "", himPose = "" } = input;
  // Die Du-Referenz kommt als Flag oder als Bild-id: beides zählt,
  // ein eigenes Gesichtsbild genauso.
  const hasHimSet = Boolean(hasHimFlag || input.himAssetId || input.himFaceAssetId);

  const hidden = {
    source: {}, camera: {}, headMode: {}, scene: {}, pen: {}, outfit: {}, amount: {}, toy: {},
    holder: {}, light: {}, env: {}, resolution: {}, toyState: {}, squirt: {}, pose: {}, feet: {}, himPose: {},
  };
  const autoSet = {};
  const warnings = [];
  const withMan = Boolean(scene?.with_man);
  const fluid = scene?.fluid ?? "none";
  const toyAllowed = Boolean(scene?.toy_allowed);
  const toyForced = forcedToy(scene);
  const group = scene?.group ?? "";
  const allowedEnvs = scene?.env_allowed ?? [];
  const risk = riskOf(scene);
  const noSelf = Boolean(scene?.no_self) || NO_SELF.includes(scene?.id);

  // Block 3: du im Bild. Ohne verankerte Referenz gibt es kein Gesicht: dann
  // zählt nur "nur Körper" und es entsteht keine falsche Warnung.
  const frame = himFrame(scene, hisHeadMode);
  const himIdentified = frame.identified && hasHimSet;
  const himPresent = frame.present;
  const pose = hisPose || scenePose(scene);
  const vulvaVisible = Boolean(scene?.needs_visible_vulva) || /vulva/i.test(String(scene?.frame_anchor ?? ""));

  // ---- Block 2: Quellen ----
  const sources = allowedSources(scene);
  for (const entry of SOURCES) {
    if (sources.includes(entry.id)) continue;
    hidden.source[entry.id] = noSelf && entry.id === "her"
      ? "Sie hat in dieser Stellung keine Hand frei."
      : "Diese Szene lässt diese Quelle nicht zu.";
  }
  // Block 3: mit deinem Gesicht im Bild braucht es eine weite Perspektive.
  if (himIdentified) {
    for (const entry of SOURCES) {
      if (hidden.source[entry.id]) continue;
      const wide = cameraPool(scene, entry.id).filter((id) => THIRD_CAMERAS.includes(id));
      if (!wide.length) hidden.source[entry.id] = "Mit deinem Gesicht im Bild fehlt hier eine weite Perspektive.";
    }
  }

  // ---- Block 3: du im Bild ----
  // In einer Soloszene ist dein Körper nicht Teil des Bildes: nur eine Hand,
  // die die Kamera hält, ist möglich. In einer Paarszene ist er es immer.
  if (!withMan) {
    hidden.headMode.visible = "Soloszene: dein Gesicht ist nicht Teil des Bildes.";
  } else {
    hidden.headMode.off = "In dieser Szene ist dein Körper Teil des Bildes.";
    if (!hasHimSet) hidden.headMode.visible = "Braucht eine Referenz von dir.";
  }

  // ---- Block 4: ihre Haltung und deine, sie schränken sich gegenseitig ein ----
  const poses = posesOf(scene);
  const table = pairTable(scene);
  const himOptions = himPosesOf(scene);
  const himFixed = sceneHimPose(scene);
  // Ihre Haltung führt: sie ist immer gesetzt, deine nur, wenn du sie wählst.
  const herValid = poses.filter((id) => table[id]);
  const herChosen = poses.includes(pose) ? pose : (herValid[0] ?? "");
  const himChosen = himOptions.includes(himPose) ? himPose : himFixed;
  const herByHim = (id) => !himChosen || (table[id] ?? []).includes(himChosen);
  const himByHer = (id) => !herChosen || (table[herChosen] ?? []).includes(id);
  // Eine Seite wird nie leer: passt nichts mehr, bleibt die Auswahl stehen.
  const pruneHer = herValid.some(herByHim);
  // Deine Haltungen schränkt nur eine ausdrückliche Wahl ihrer Haltung ein.
  const pruneHim = poses.includes(hisPose) && himOptions.some(himByHer);
  for (const entry of HER_POSES) {
    if (!poses.includes(entry.id)) hidden.pose[entry.id] = "Diese Haltung gibt die Szene nicht her.";
    else if (pruneHer && !herByHim(entry.id)) hidden.pose[entry.id] = "Passt nicht zu deiner Haltung.";
  }
  for (const entry of HIM_POSES) {
    if (!himOptions.includes(entry.id)) {
      hidden.himPose[entry.id] = himFixed ? "Diese Szene legt deine Haltung fest." : "Diese Haltung gibt der Akt nicht her.";
    } else if (pruneHim && !himByHer(entry.id)) {
      hidden.himPose[entry.id] = "Passt nicht zu ihrer Haltung.";
    }
  }

  // ---- Block 5: ihre Füße ----
  const feetAllowed = !DETAIL_CAMERAS.includes(cameraId);
  const feetUp = ["stand", "stand_bent"].includes(herChosen);
  const himNear = ["above", "head", "front_stand"].includes(himChosen || himFixed);
  const feetOnHim = ["back", "back_raised", "side"].includes(herChosen) && himNear;
  for (const entry of FEET) {
    if (entry.id === "none") continue;
    if (!feetAllowed) hidden.feet[entry.id] = "Eine Detailaufnahme zeigt keine Füße.";
    else if (entry.id === "on_him" && !(withMan && feetOnHim)) hidden.feet[entry.id] = withMan ? "Deine Brust ist hier nicht in Reichweite." : "Ohne Mann liegt niemand darunter.";
    else if (entry.id === "air" && ["stand", "stand_bent", "kneel"].includes(herChosen)) hidden.feet[entry.id] = "Im Stehen und Knien heben sich die Füße nicht.";
    else if (entry.id === "soles" && feetUp) hidden.feet[entry.id] = "Im Stehen stehen die Füße auf dem Boden.";
  }

  // ---- Kameras: Quelle und Kopfmodus (Block 2, 3, 5) ----
  const pool = cameraPool(scene, source);
  for (const camera of CAMERAS) {
    if (!pool.includes(camera.id)) hidden.camera[camera.id] = "Diese Perspektive gibt es hier nicht.";
  }
  if (himIdentified) {
    hidden.camera.cam_pov = "POV zeigt dein Gesicht nicht.";
    hidden.camera.cam_pov_low = "POV zeigt dein Gesicht nicht.";
    // Eine Detailaufnahme kann dein Gesicht nicht zeigen.
    for (const id of DETAIL_CAMERAS) hidden.camera[id] = "Detailaufnahme zeigt dein Gesicht nicht.";
  }

  // ---- Umfeld ----
  for (const entry of ENVIRONMENTS) {
    if (!allowedEnvs.includes(entry.id)) hidden.env[entry.id] = "Dieses Umfeld passt nicht zur Szene.";
  }

  // ---- Licht ----
  if (envId === "env_balcony") {
    hidden.light.light_tv = "Auf dem Balkon gibt es keinen Fernseher.";
    hidden.light.light_lamp = "Auf dem Balkon steht keine Lampe.";
    hidden.light.light_day = "In der Dämmerung gibt es kein Tageslicht.";
  }
  if (envId === "env_shower") hidden.light.light_flash = "In der Dusche blitzt niemand.";
  if (envId === "env_car") hidden.light.light_tv = "Im Auto gibt es keinen Fernseher.";
  if (envId === "env_bath") hidden.light.light_tv = "Im Badezimmer gibt es keinen Fernseher.";

  // ---- Menge ----
  if (fluid === "none") {
    for (const entry of AMOUNTS) hidden.amount[entry.id] = "Diese Szene zeigt keine Flüssigkeit.";
  }
  if (scene?.id === "cum_face") {
    hidden.amount.mid = "Ins Gesicht passt nur wenig.";
    hidden.amount.high = "Ins Gesicht passt nur wenig.";
  }
  if (scene?.id === "cum_mouth") hidden.amount.high = "In den Mund passt nur wenig.";

  // ---- Spielzeug und Halter (Block 8) ----
  if (!toyAllowed) {
    for (const toy of TOYS) hidden.toy[toy.id] = "Diese Szene nutzt kein Spielzeug.";
    for (const holder of HOLDERS) hidden.holder[holder.id] = "Kein Spielzeug im Bild.";
  }
  const handAction = withMan && (Boolean(scene?.hand_action) || (scene?.id === "both" && holderId === "he"));
  // "Er führt es ein" ist erlaubt, außer er hat sie gerade auf dem Arm.
  if (NO_HIM_HAND.includes(scene?.id)) hidden.toy.toy_him = "Er hält sie, keine Hand frei.";
  // Ihr Mund ist schon belegt: dort passt kein Spielzeug mehr.
  if (MOUTH_BUSY.includes(scene?.id)) hidden.toy.toy_mouth = "Ihr Mund ist schon belegt.";
  // "Am Kopfteil" gibt es nur, wo ein Bett steht.
  if (toyAllowed && !toyForced && !HEADBOARD_ENVS.includes(envId)) hidden.toy.toy_wall = "Hier gibt es kein Kopfteil.";
  // Wer ihn einführt, hält ihn auch.
  if (toyId === "toy_him" && withMan && !toyForced) autoSet.holderId = "he";
  // Ein festgelegtes Spielzeug wird gesetzt, alle anderen fallen weg.
  const forcedToyId = toyForced === "wall" ? "toy_wall" : toyForced === "clit" ? "toy_clit" : toyForced;
  const mountedToy = toyForced === "wall" || toyForced === "clit";
  if (forcedToyId && TOYS.some((toy) => toy.id === forcedToyId)) {
    autoSet.toyId = forcedToyId;
    for (const toy of TOYS) {
      if (toy.id === forcedToyId) continue;
      hidden.toy[toy.id] = toyForced === "wall" ? "Am Kopfteil ist das Spielzeug festgesaugt."
        : toyForced === "clit" ? "Der Kitzler ist hier schon belegt."
          : "Diese Szene legt das Spielzeug fest.";
    }
  }
  // Gewähltes Spielzeug: feste Lage, Mann nötig, kein Halter.
  const chosenToy = TOYS.find((toy) => toy.id === toyId);
  if (chosenToy?.needsMan && !withMan) hidden.toy[chosenToy.id] = "Dafür braucht es einen Mann.";
  if (chosenToy?.state) {
    autoSet.toyState = chosenToy.state;
    for (const entry of TOY_STATES) {
      if (entry.id !== chosenToy.state) hidden.toyState[entry.id] = "Dieses Spielzeug hat eine feste Lage.";
    }
  }

  // Anal: der vaginale Dildo ist erlaubt, der anale gesperrt.
  if (group === "anal" && toyAllowed && !toyForced) {
    hidden.toy.toy_anal = "Anal ist hier schon belegt.";
    if (toyId && toyId !== "toy_vag") autoSet.toyId = "toy_vag";
  }
  // Vaginalsex: umgekehrt.
  if (scene?.id === "vag_sex" && toyAllowed && !toyForced) {
    hidden.toy.toy_vag = "Die Scheide ist schon belegt.";
    if (toyId && toyId !== "toy_anal") autoSet.toyId = "toy_anal";
  }
  // Block 8: bei Anal mit Penetration liegt ihre Hand nicht am Dildo.
  if (group === "anal" && penState === "inside" && !toyForced) {
    hidden.holder.she = "Bei Anal liegen ihre Hände nicht am Dildo.";
    hidden.holder.he = "Seine Hände liegen an ihren Hüften.";
    hidden.toy.toy_him = "Seine Hände liegen an ihren Hüften.";
    autoSet.holderId = "fixed";
    hidden.toy.toy_anal = "Der Anus ist durch den Penis belegt.";
  }
  // Fest montiert: nur "Fest montiert" bleibt als Halter.
  if (mountedToy && scene?.id !== "both") {
    autoSet.holderId = "fixed";
    hidden.holder.she = "Das Spielzeug ist fest montiert.";
    hidden.holder.he = "Das Spielzeug ist fest montiert.";
  }
  if (!withMan) hidden.holder.he = "Ohne Mann hält niemand anders.";
  // Paarszenen: sie hält den Dildo nicht.
  // Ein Dildo im Paarbild braucht einen Halter; Wand, Bullet und Hand hält sie selbst.
  if (withMan && toyAllowed && !chosenToy?.selfHeld) hidden.holder.she = "Im Paarbild braucht der Dildo einen Halter.";

  // ---- Einführung (Block 7) ----
  // Ein Fingersatz zeigt keinen Penis: dort gibt es keine Einführung.
  const penShown = withMan && group !== "after" && !PEN_OFF_SCENES.includes(scene?.id);
  if (!penShown) {
    for (const entry of PEN_STATES) hidden.pen[entry.id] = withMan ? "In dieser Szene gibt es keine Einführung." : "Ohne Mann keine Einführung.";
  } else {
    // Mund und Öffnung schließen sich aus: das gilt in jeder Szene.
    const oral = group === "oral";
    for (const entry of PEN_STATES) {
      const mouth = MOUTH_PEN.includes(entry.id);
      if (oral && !mouth) hidden.pen[entry.id] = "In dieser Szene ist der Penis im Mund, nicht zwischen den Beinen.";
      if (!oral && mouth) hidden.pen[entry.id] = "In dieser Szene ist der Penis nicht im Mund.";
    }
    // Die Stellung der Szene ist ein Vorschlag, keine Sperre: die Tiefe bleibt wählbar.
    if (scene?.pen_state_fixed) autoSet.penState = scene.pen_state_fixed;
    else if (ORAL_PEN_STATE[scene?.id]) autoSet.penState = ORAL_PEN_STATE[scene.id];
  }
  // Ein Spielzeug mit eigener Lage (Wand, Bullet) schlägt die Lage der Szene.
  if (scene?.toy_state_fixed && !chosenToy?.state) {
    autoSet.toyState = scene.toy_state_fixed;
    for (const entry of TOY_STATES) hidden.toyState[entry.id] = "Diese Szene ist festgelegt.";
  }

  // ---- Aussehen (R51–R61) ----
  if (ACCESS_SCENES.includes(scene?.id)) {
    for (const entry of OUTFITS) {
      if (OUTFIT_ACCESS.includes(entry.id)) continue;
      hidden.outfit[entry.id] = entry.keep ? "Zugang blockiert." : "Diese Szene braucht Zugang.";
    }
  }
  // keep ist gesperrt, wo Flüssigkeit oder Zugang nackte Haut braucht.
  if (KEEP_LOCKED.includes(scene?.id)) hidden.outfit.keep = "Hier muss die Stelle frei sein.";
  if (scene?.id === "cum_belly" || scene?.id === "cum_breasts") hidden.outfit.bodysuit = "Bauch oder Brust muss frei sein.";
  if (scene?.id === "cum_breasts") hidden.outfit.dress_lifted = "Bauch oder Brust muss frei sein.";

  // ---- Du im Bild (Block 3) ----
  // Ohne Referenz bleibt der Mann anonym: das braucht kein Bild von dir.
  if (himIdentified) {
    // Der Hinweis zur Position steht direkt unter dem Kopfmodus, nicht als Warnung davor.
    if (resolution === "1K") warnings.push("2K ist mit dir im Bild empfohlen.");
    if (DETAIL_CAMERAS.includes(cameraId)) warnings.push("Detailaufnahme zeigt dein Gesicht nicht.");
  }
  if (hisHeadMode === "anonymous" && (scene?.id === "cum_face" || scene?.id === "face_sitting")) {
    warnings.push("Torso meist außerhalb, keine Wiedererkennung.");
  }

  // ---- Warnungen ----
  if (resolution === "4K") warnings.push("12 Cent pro Lauf.");
  if (penState === "outside" || penState === "at_entrance") {
    if (cameraId === "cam_pov_low") warnings.push("Von unten sieht man die Einführung schlecht.");
    else if (cameraId !== "cam_detail") warnings.push("Detailaufnahme empfohlen.");
  }
  if (fluid !== "none" && resolution === "1K") warnings.push("2K ist bei Flüssigkeit empfohlen.");
  // Die Szene schlägt eine Tiefe vor; eine andere Wahl ist erlaubt und wird nur benannt.
  if (scene?.pen_state_fixed && penState && penState !== scene.pen_state_fixed) {
    const fixed = PEN_STATES.find((entry) => entry.id === scene.pen_state_fixed);
    const reason = FIXED_PEN_REASON[scene.pen_state_fixed];
    warnings.push(`Die Szene ist für „${fixed?.label ?? scene.pen_state_fixed}" gedacht.${reason ? ` ${reason}` : ""}`);
  }
  // R5: Blitz bei Flüssigkeit ist erlaubt, die Kantenphrase wandert in den Prompt.
  if (fluid !== "none" && lightId === "light_flash") warnings.push("Blitz bei Flüssigkeit: die Kanten können ausbrennen.");
  if (cameraId === "cam_pov" && scene?.id === "oral_receiving") warnings.push("POV zeigt ihr Gesicht nicht, Detailaufnahme empfohlen.");
  if (lightId === "light_flash" && DAYLIGHT_ENVS.includes(envId)) warnings.push("Blitz am Tag wirkt gestellt.");
  if (DETAIL_CAMERAS.includes(cameraId) && scene?.id === "cum_face") warnings.push("Augen können angeschnitten werden.");
  if (DETAIL_CAMERAS.includes(cameraId) && pool.length > 1) warnings.push("Ausschnitt prüfen: Detailaufnahme einer Ganzkörperszene.");
  if (risk === "high") warnings.push("Risikoszene: rechne mit Ausschuss und mehreren Anläufen.");

  // R68/R69: Gesichtsschutz ist Standard, sobald ihr Gesicht im Bild ist.
  const faceProtectOn = faceProtect && scene?.her_face_in_frame !== false;
  if (faceProtectOn) {
    if (resolution === "1K") autoSet.resolution = "2K";
    if (risk === "high" && resolution !== "4K") warnings.push("Risikoszene mit Gesicht: 4K empfohlen.");
  }
  // R67/R72/R73: Mindestzahl der Referenzen.
  const needed = minReferences(scene, { himIdentified });
  if (refCount < needed) {
    warnings.push(`${needed} Referenzen nötig${himIdentified ? " (du bist im Bild)" : risk === "high" ? " (Risikoszene)" : ""}.`);
  }
  if (outfit === "keep" && sourceIsResult) warnings.push("Drift: das Ergebnis als Vorlage verändert die Frau. Besser das Original als Referenz setzen.");

  // ---- Block 4: Szenenliste ----
  // Akte werden nicht von einer Haltung ausgeblendet: jeder Akt bringt seine
  // Haltungen mit. Sonst ist ein Akt aus einer anderen Stellung nicht mehr erreichbar.
  for (const entry of scenes) {
    const reason = sceneHiddenReason(entry, { source, hisHeadMode });
    if (reason) hidden.scene[entry.id] = reason;
  }

  // ---- Block 8: Squirting nur mit sichtbarer Vulva ----
  if (!vulvaVisible) hidden.squirt.on = "Squirting braucht eine sichtbare Vulva.";
  else if (fluid === "squirt") hidden.squirt.on = "Diese Szene squirten ohnehin.";

  // Zusatzregel: bleibt genau eine Option übrig, wird sie gesetzt und als Zeile gezeigt.
  const collapse = (key, field, options) => {
    const visible = options.filter((option) => !hidden[key][option.id]);
    if (visible.length === 1 && field) autoSet[field] = visible[0].id;
    return visible.length;
  };
  collapse("source", "source", SOURCES);
  collapse("camera", "cameraId", CAMERAS);
  collapse("headMode", "hisHeadMode", HIS_HEAD_MODES);
  collapse("pen", "penState", PEN_STATES);
  collapse("toy", "toyId", TOYS);
  collapse("holder", "holderId", HOLDERS);
  collapse("light", "lightId", LIGHTS);
  collapse("env", "envId", ENVIRONMENTS);
  collapse("amount", "amount", AMOUNTS);
  collapse("outfit", "outfit", OUTFITS);

  // Prüfungen: Gesicht, wenn es im Bild ist, sonst der Körper gegen die Referenz.
  const faceCheck = Boolean(scene) && scene.her_face_in_frame !== false;
  const bodyCheck = Boolean(scene) && scene.her_face_in_frame === false;

  return {
    hidden, autoSet, warnings, risk,
    // Altname für Aufrufer, die nur den Kopfmodus lesen.
    disabled: hidden, hisHead: hidden.headMode,
    handAction,
    suggestedResolution: risk === "high" || fluid !== "none" ? "2K" : "1K",
    show: {
      pen: penShown,
      // R68: der Schalter erscheint, sobald ihr Gesicht im Bild ist.
      faceProtect: Boolean(scene) && scene.her_face_in_frame !== false,
      toy: toyAllowed,
      // Block 8: Halter und Spielzeugzustand nur, wenn wirklich ein Spielzeug gewählt ist.
      holder: toyAllowed && Boolean(toyId) && chosenToy?.holder !== false,
      toyState: toyAllowed && Boolean(toyId) && !chosenToy?.noState,
      amount: fluid !== "none",
      fluidPass: fluid !== "none",
      headMode: Boolean(scene),
      pose: poses.length > 1,
      himPose: himOptions.length > 0,
      // Ohne Szene gibt es keine Füße zu wählen.
      feet: feetAllowed && Boolean(scene),
      squirt: !hidden.squirt.on,
      clothingColor: Boolean(outfit && outfit !== "nude" && outfit !== "keep"),
    },
    faceCheck,
    bodyCheck,
    faceProtect: faceProtectOn,
    minRefs: needed,
  };
}

// Replaces invalid selections with the first valid option; reports every change.
export function resolveSelection({ scene, scenes = [], selection, hasHimSet = false }) {
  let current = { ...selection };
  const changes = [];

  // Block 4: eine Haltung aus einer anderen Szene fällt weg, statt ersetzt zu werden.
  const poseIds = posesOf(scene);
  if (current.hisPose && !poseIds.includes(current.hisPose)) current.hisPose = "";
  const himIds = himPosesOf(scene);
  if (current.himPose && (!himIds.length || !himIds.includes(current.himPose))) current.himPose = "";

  const sceneReason = scene ? computeAvailability({ ...current, scene, scenes, hasHimSet }).hidden.scene[scene.id] : null;
  if (scene && sceneReason) {
    const allowed = scenes.filter((entry) => !computeAvailability({ ...current, scene, scenes, hasHimSet }).hidden.scene[entry.id]);
    if (allowed.length) {
      changes.push({ field: "Szene", reason: sceneReason });
      current.sceneId = allowed[0].id;
    }
  }

  for (let pass = 0; pass < 3; pass += 1) {
    const availability = computeAvailability({ ...current, scene, scenes, hasHimSet });
    let changed = false;

    for (const [field, value] of Object.entries(availability.autoSet)) {
      if (current[field] !== value) {
        current[field] = value;
        changed = true;
      }
    }

    for (const [field, key] of Object.entries(FIELD_KEYS)) {
      // Festgelegte Werte bleiben stehen, auch wenn ihre Gruppe gesperrt ist.
      if (availability.autoSet[field] != null && availability.autoSet[field] === current[field]) continue;
      const reason = availability.hidden[key][current[field]];
      if (!reason) continue;
      const options = FIELD_OPTIONS[field].filter((option) => !availability.hidden[key][option.id]);
      if (options.length) {
        current[field] = options[0].id;
        changes.push({ field, reason });
        changed = true;
      } else if (field === "cameraId") {
        // Block 5: die Kamera wird nie leer.
        const pool = cameraPool(scene, current.source);
        current.cameraId = pool[0] ?? "";
        changes.push({ field, reason: "Perspektive gewechselt." });
        changed = true;
      } else if (current[field]) {
        current[field] = "";
        // Gruppen, die die Szene gar nicht zeigt, verschwinden ohne Meldung.
        const group = SILENT_WHEN_HIDDEN[field];
        if (!group || availability.show[group]) changes.push({ field, reason });
        changed = true;
      }
    }

    if (!changed) break;
  }

  // Nur ungültige Werte fallen weg: was leer ist, bleibt leer, bis es gewählt wird.
  const finalRules = computeAvailability({ ...current, scene, scenes, hasHimSet });
  if (current.feet && finalRules.hidden.feet[current.feet]) current.feet = "";
  if (current.hisPose && finalRules.hidden.pose[current.hisPose]) current.hisPose = "";
  if (current.himPose && finalRules.hidden.himPose[current.himPose]) current.himPose = "";

  const seen = new Set();
  const unique = changes.filter((change) => {
    if (seen.has(change.field)) return false;
    seen.add(change.field);
    return true;
  });
  return { selection: current, changes: unique };
}

// R81 and R82 on the finished text.
export function scanPrompt(text) {
  const clean = String(text ?? "");
  const forbidden = FORBIDDEN.filter((term) => {
    const pattern = new RegExp(`(?<!no )\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    return pattern.test(clean);
  });
  const chars = clean.length;
  return { forbidden, chars };
}

// Physik: eine gewählte Haltung schließt bestimmte Körperlagen aus.
// Geprüft wird am fertigen Prompt, damit kein Text gegen die Haltung läuft.
const HER_LYING = /\bshe (?:lies|is lying)\b/i;
const HER_KNEELING = /\bshe (?:is )?kneel/i;
const HER_STANDING = /\bshe (?:is )?stand/i;
const ON_ALL_FOURS = /\bon all fours\b/i;
const KNEES_ON_SURFACE = /\bknees?\b[^.]{0,25}\b(?:press|sink|rest|dig)\w*\b[^.]{0,25}\b(?:mattress|bed|sheet|floor|tiles)\b/i;

const POSE_PHYSICS = {
  back: [
    [HER_KNEELING, "Sie liegt auf dem Rücken: sie kann nicht knien."],
    [KNEES_ON_SURFACE, "Sie liegt auf dem Rücken: die Knie liegen nicht in der Matratze."],
    [ON_ALL_FOURS, "Sie liegt auf dem Rücken: nicht auf allen vieren."],
    [HER_STANDING, "Sie liegt auf dem Rücken: sie steht nicht."],
  ],
  back_raised: [
    [HER_KNEELING, "Sie liegt auf dem Rücken: sie kann nicht knien."],
    [KNEES_ON_SURFACE, "Sie liegt auf dem Rücken: die Knie liegen nicht in der Matratze."],
    [ON_ALL_FOURS, "Sie liegt auf dem Rücken: nicht auf allen vieren."],
    [HER_STANDING, "Sie liegt auf dem Rücken: sie steht nicht."],
  ],
  stomach: [
    [/\blying on her back\b/i, "Sie liegt auf dem Bauch, nicht auf dem Rücken."],
    [ON_ALL_FOURS, "Sie liegt auf dem Bauch: nicht auf allen vieren."],
    [HER_STANDING, "Sie liegt auf dem Bauch: sie steht nicht."],
  ],
  side: [
    [HER_KNEELING, "Sie liegt auf der Seite: sie kann nicht knien."],
    [KNEES_ON_SURFACE, "Sie liegt auf der Seite: die Knie liegen nicht in der Matratze."],
    [ON_ALL_FOURS, "Sie liegt auf der Seite: nicht auf allen vieren."],
    [HER_STANDING, "Sie liegt auf der Seite: sie steht nicht."],
  ],
  sit: [
    [HER_LYING, "Sie sitzt: sie liegt nicht."],
    [ON_ALL_FOURS, "Sie sitzt: nicht auf allen vieren."],
    [HER_STANDING, "Sie sitzt: sie steht nicht."],
  ],
  sit_back: [
    [HER_LYING, "Sie sitzt zurückgelehnt: sie liegt nicht."],
    [ON_ALL_FOURS, "Sie sitzt: nicht auf allen vieren."],
    [HER_STANDING, "Sie sitzt: sie steht nicht."],
  ],
  kneel: [
    [HER_LYING, "Sie kniet: sie liegt nicht."],
    [ON_ALL_FOURS, "Sie kniet aufrecht: nicht auf allen vieren."],
    [HER_STANDING, "Sie kniet: sie steht nicht."],
  ],
  allfours: [
    [HER_STANDING, "Sie ist auf allen vieren: sie steht nicht."],
    [/\blying on her back\b/i, "Sie ist auf allen vieren: nicht auf dem Rücken."],
  ],
  stand: [
    [HER_LYING, "Sie steht: sie liegt nicht."],
    [HER_KNEELING, "Sie steht: sie kniet nicht."],
    [ON_ALL_FOURS, "Sie steht: nicht auf allen vieren."],
  ],
  stand_bent: [
    [HER_LYING, "Sie steht: sie liegt nicht."],
    [HER_KNEELING, "Sie steht: sie kniet nicht."],
    [ON_ALL_FOURS, "Sie steht: nicht auf allen vieren."],
  ],
};

// Was der Prompt über ihren Körper sagt, muss zur gewählten Haltung passen.
export function poseProblems(selection, scene, prompt) {
  const text = String(prompt ?? "");
  if (!text) return [];
  const pose = selection?.hisPose || scenePose(scene) || "";
  const problems = [];
  for (const [pattern, message] of POSE_PHYSICS[pose] ?? []) {
    if (pattern.test(text)) problems.push(message);
  }
  // Die Auflage muss zur Haltung passen.
  const lying = ["back", "back_raised", "side", "stomach"].includes(pose);
  if (lying && KNEES_ON_SURFACE.test(text) && !problems.some((entry) => /Knie/.test(entry))) {
    problems.push("Die Haltung ist liegend: die Knie liegen nicht in der Matratze.");
  }
  return [...new Set(problems)];
}

// Section 9: the same checks on the server, answered with 409.
export function validateSceneRequest({ scene, scenes = [], selection, prompt = "", requireRefs = true }) {
  if (!scene) return ["Szene nicht gefunden."];
  // Der Server bekommt die Du-Referenz als Bild-id, nicht als Flag.
  const hasHimSet = Boolean(selection.himAssetId || selection.himFaceAssetId);
  const availability = computeAvailability({ ...selection, hasHimSet, scene, scenes });
  const hidden = availability.hidden;
  const problems = [];
  // Block 1: festgelegte Werte sind keine Fehler, auch wenn sie als verborgen gelten.
  const forced = availability.autoSet;
  const isForced = (field, value) => forced[field] != null && forced[field] === value;

  if (hidden.scene[scene.id]) problems.push(hidden.scene[scene.id]);
  if (selection.source && hidden.source[selection.source]) problems.push(hidden.source[selection.source]);
  if (selection.cameraId && hidden.camera[selection.cameraId]) problems.push(hidden.camera[selection.cameraId]);
  // Block 5: mit gewählter Quelle gehört ein Ausschnitt dazu, ohne Quelle prüft nichts.
  if (selection.source && !selection.cameraId) problems.push("Bitte eine Perspektive wählen.");
  if (selection.envId && hidden.env[selection.envId]) problems.push(hidden.env[selection.envId]);
  if (selection.lightId && hidden.light[selection.lightId]) problems.push(hidden.light[selection.lightId]);
  // Gruppen, die die Szene gar nicht zeigt, prüfen nichts: der Restwert ist kein Fehler.
  const show = availability.show;
  if (show.toy && selection.toyId && hidden.toy[selection.toyId]) problems.push(hidden.toy[selection.toyId]);
  if (show.holder && selection.holderId && hidden.holder[selection.holderId]) problems.push(hidden.holder[selection.holderId]);
  if (show.pen && selection.penState && hidden.pen[selection.penState] && !isForced("penState", selection.penState)) problems.push(hidden.pen[selection.penState]);
  if (show.toy && selection.toyState && hidden.toyState[selection.toyState] && !isForced("toyState", selection.toyState)) problems.push(hidden.toyState[selection.toyState]);
  if (show.amount && selection.amount && hidden.amount[selection.amount]) problems.push(hidden.amount[selection.amount]);
  if (selection.outfit && hidden.outfit[selection.outfit]) problems.push(hidden.outfit[selection.outfit]);
  if (hidden.headMode[selection.hisHeadMode]) problems.push(hidden.headMode[selection.hisHeadMode]);
  if (show.pose && selection.hisPose && hidden.pose[selection.hisPose]) problems.push(hidden.pose[selection.hisPose]);
  if (show.himPose && selection.himPose && hidden.himPose[selection.himPose]) problems.push(hidden.himPose[selection.himPose]);
  if (selection.feet && hidden.feet[selection.feet]) problems.push(hidden.feet[selection.feet]);

  // R67/R72/R73: ohne genug Referenzen startet kein Lauf. Ein Prompt lässt sich
  // trotzdem bauen: die Referenzen entscheiden erst beim Senden.
  const refs = (selection.identityAssetIds ?? []).filter(Boolean).length;
  const needed = minReferences(scene);
  if (requireRefs && refs < needed) {
    problems.push(scene.her_face_in_frame === false
      ? "Mindestens eine Referenz nötig."
      : `Mindestens ${needed} Referenzen nötig.`);
  }

  if (prompt) {
    const scan = scanPrompt(prompt);
    if (scan.forbidden.length) problems.push(`Verbotene Wörter: ${scan.forbidden.join(", ")}.`);
    if (!new RegExp(IDENTITY_MARKER, "i").test(prompt)) problems.push("Der Identitätsblock fehlt.");
    // Physik: der Text darf der gewählten Haltung nicht widersprechen.
    problems.push(...poseProblems(selection, scene, prompt));
  }

  return [...new Set(problems)];
}

// R84: an assertion never demands a place the scene hides.
const PRESENCE_FACTS = [
  "penis_in_vulva", "labia_visible_below", "anus_visible_below", "both_openings_visible",
  "open_vulva", "semen_from_vulva", "vulva_on_mouth",
];

export function sceneAssertions(scene, cameraId, { envRef = false, squirt = "off", toyId = null, penState = null, himInFrame = null, feet = "none" } = {}) {
  if (!scene) return [];
  // Block 3: in einer Soloszene ist deine Hand im Bild, aber kein Mann.
  const manInFrame = himInFrame == null ? Boolean(scene.with_man) : Boolean(himInFrame);
  const base = ["exactly_one_woman", manInFrame ? "one_man" : "no_man_in_frame", "fingers_counted"];
  // Block 5: gewählte Füße werden gezählt.
  if (feet && feet !== "none") base.push("exactly_two_feet");
  if (cameraId === "cam_pov" || cameraId === "cam_pov_low") base.push("no_phone_in_frame");
  // R88: mit Umfeldbild wird der Hintergrund mitgeprüft.
  if (envRef) base.push("background_matches_env_ref");
  // Block 2: die Rasur ist ein harter Fakt, wo sie zu sehen ist.
  if (scene.her_face_in_frame === false || scene.needs_visible_vulva) base.push("pubic_hair_shaved");
  // Block 2: der Penis ist nur ein Fakt, wo er im Bild ist.
  if (/penis|glans|shaft/i.test(String(scene.anatomy_en ?? ""))) base.push("penis_shaved");
  // Block 2: ein Kopf pro Person nur, wenn ihr Gesicht im Bild ist.
  if (scene.her_face_in_frame !== false) base.push("one_head_per_person");
  // Section 9: das Spielzeug ist sichtbar und sitzt an der erlaubten Stelle.
  const chosenToy = scene.toy_allowed && toyId ? TOYS.find((entry) => entry.id === toyId) ?? null : null;
  const toyZones = chosenToy?.contacts ?? [];
  if (chosenToy) {
    base.push("toy_visible");
    for (const zone of toyZones) base.push(`toy_at_${zone}`);
    for (const zone of ["mouth", "clit", "vulva", "anus"]) {
      if (!toyZones.includes(zone)) base.push(`toy_not_at_${zone}`);
    }
  }
  // Prüfmaske Penis: er berührt genau eine Öffnung, die anderen bleiben frei.
  const penContact = penState ? penContactOf(penState, { anal: scene.group === "anal" }) : null;
  if (penContact) {
    base.push(`penis_at_${penContact.zone}`);
    for (const zone of ["mouth", "vulva", "anus"]) {
      if (zone !== penContact.zone) base.push(`penis_not_at_${zone}`);
    }
    // Bei anal dringt der Penis ein, keine Hand.
    if (penContact.zone === "anus") base.push("penis_penetrates_not_hand");
  }
  // Dasselbe gilt für ein Spielzeug: es dringt ein, eine Hand hält es nur.
  if (toyZones.includes("anus")) base.push("toy_penetrates_not_hand");
  // Block 8: zugeschaltetes Squirting braucht die richtige Quelle.
  if (squirt === "on") base.push("fluid_from_urethra");
  if (cameraId === "cam_detail" && (scene.needs_visible_vulva || /vulva/.test(String(scene.anatomy_en ?? "")))) {
    base.push("vulva_not_smeared");
    // Block 6: die Detailaufnahme braucht eine scharfe Vulva.
    base.push("vulva_sharp");
  }

  const anatomy = String(scene.anatomy_en ?? "");
  const hidden = ["vulva", "labia", "anus"].filter((term) => new RegExp(`${term}[^,]*hidden`, "i").test(anatomy));
  const own = (scene.assertions ?? ASSERTIONS[scene.id] ?? []).filter((assertion) => {
    // Ein anderes Spielzeug als der Dildo, oder eine andere Stelle: die
    // Spielzeug-Fakten der Szene gelten dann nicht mehr.
    if (chosenToy && /dildo|toy/i.test(assertion)) {
      if (!/dildo/i.test(chosenToy.en) && /dildo/i.test(assertion)) return false;
      const zone = ["vulva", "anus", "clit", "mouth"].find((entry) => assertion.includes(entry));
      if (zone && !toyZones.includes(zone)) return false;
      return true;
    }
    if (!PRESENCE_FACTS.includes(assertion)) return true;
    return !hidden.some((term) => assertion.includes(term));
  });

  return [...new Set([...base, ...own, ...ANATOMY_ITEMS])];
}

// R88: the same assertion failed twice in a row.
export function repeatedFindings(previous = [], current = []) {
  const before = new Set((previous ?? []).filter((finding) => finding.result === "fail").map((finding) => finding.assertion));
  return (current ?? []).filter((finding) => finding.result === "fail" && before.has(finding.assertion)).map((finding) => finding.assertion);
}