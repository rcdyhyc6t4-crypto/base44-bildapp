// Assembles the prompt from the fixed blocks. Pure: the page shows it, the server sends it.
import {
  AMOUNTS, BLOCKS, CAMERAS, ENVIRONMENTS, FEET, FEET_OK, HEAD_MODES, HEAD_PHRASE, HER_POSES, HIM_POSES, HOLDERS,
  LIGHTS, OUTFIT_COLORS, OUTFIT_MODIFIERS, OUTFITS, PEN_STATES, PUBIC_HAIR, TOYS, TOY_STATES, himFrame, himPosesOf,
  penContactOf, sceneHimPose, scenePose, posesOf,
} from "@/lib/sceneCatalog";

// Abschnitt 2: gezählt wird in Zeichen, nie in Wörtern.
export const TARGET_CHARS = 1250;
export const hardLimit = (charLimit) => Math.floor((charLimit ?? 1500) * 0.9);

// Abschnitt 7: harte Obergrenzen je Block, gekürzt wird beim Erzeugen.
export const BUDGETS = {
  identity: 170, identityCompact: 115,
  maleAnon: 110, maleAnonCompact: 90,
  maleIdentity: 130, maleIdentityCompact: 105,
  penis: 150, penisCompact: 100,
  action: 100, intro: 55, anatomy: 150, outfit: 70, env: 90, envRef: 200, anchor: 60, camera: 70, light: 50,
  amateurCore: 130, amateurDetails: 200, negativeCore: 85, negativeDetails: 180,
};

// Stufe 16: das Kernset, das nie gestrichen wird.
export const CORE_ROLES = [
  // Block 1: der Mann und der Rahmen dürfen nie verschwinden, auch nicht auf der Leiter.
  "identity", "faceProtect", "male", "maleRef", "maleHands", "bodies", "penis", "penisShaved", "povFrame",
  // Block 4/5: eine gewählte Haltung und gewählte Füße sind Inhalt, keine Zutat.
  "action", "poseBody", "himBody", "feet", "intro", "direction", "anatomy", "pubicHair", "squirtExtra", "anchor", "outfit",
  "camera", "amateurCore", "negativeCore", "env", "light",
];

// Die sechzehn Stufen der Kürzungsleiter, eingefroren.
export const LADDER_STAGES = [
  "Extras", "AMATEUR_DETAILS", "NEGATIVE_DETAILS", "POSE_REF", "TOY_REF", "Menge", "Knie/Auflage",
  "AMATEUR", "NEGATIVE", "env", "light", "SQUIRT/SEMEN", "IDENTITY", "PENIS", "MALE", "Kernset", "Notkürzung",
];

const LABELS = {
  identity: "IDENTITY", male: "MALE", penis: "PENIS", action: "action", intro: "Einführungsphrase",
  anatomy: "anatomy", outfit: "outfit", env: "env", camera: "camera", light: "light",
  extras: "Extras", amateurCore: "AMATEUR", amateurDetails: "AMATEUR_DETAILS",
  negativeCore: "NEGATIVE", negativeDetails: "NEGATIVE_DETAILS",
};

const cap = (text) => {
  const value = String(text ?? "").trim();
  return value ? `${value.charAt(0).toUpperCase()}${value.slice(1)}` : "";
};
const sentence = (text) => {
  const value = cap(text);
  return value && !/[.!?]$/.test(value) ? `${value}.` : value;
};

// Cuts a block to its budget on a word boundary, without a dangling comma.
const cut = (text, max) => {
  const value = String(text ?? "").trim();
  if (!max || value.length <= max) return value;
  const head = value.slice(0, max);
  // Ganze Sätze bleiben ganz, statt mitten im Satz zu enden.
  const sentenceAt = head.lastIndexOf(". ");
  if (sentenceAt > max * 0.4) return head.slice(0, sentenceAt + 1);
  const atWord = head.slice(0, head.lastIndexOf(" "));
  const out = (atWord.length > max * 0.5 ? atWord : head).replace(/[\s,;:.]+$/, "");
  // Ein gekürzter Satz endet sauber, sonst hängt er am nächsten Block.
  return out ? `${out}.` : out;
};

const SHEET_ENVS = ["env_bed", "env_sofa", "env_hotel"];
const WET_ENVS = ["env_bath", "env_shower"];
const ORAL_BLOW = ["oral_giving", "oral_kneeling", "deepthroat", "deepthroat_edge", "oral_self"];
const STANDING = ["wall_fuck", "carry_fuck"];
const BODIES = ["carry_fuck", "wall_fuck", "both", "spooning"];
const VAGINAL_PEN = [
  "vag_sex", "missionary", "legs_shoulders", "pile_driver", "edge_of_bed", "bent_over_furniture",
  "cowgirl", "reverse_cowgirl", "grinding_pov", "standing_behind", "wall_fuck", "carry_fuck",
  "spooning", "pronebone", "face_down_ass_up", "anal_fingers", "both", "squirt_fuck", "squirt_riding", "double_stim",
];
const VAGINAL_OPEN = [
  "vag_sex", "missionary", "legs_shoulders", "pile_driver", "edge_of_bed", "bent_over_furniture",
  "standing_behind", "squirt_fuck", "anal_fingers", "both",
];

export const aspectOf = (cameraId) => CAMERAS.find((camera) => camera.id === cameraId)?.aspect ?? "9:16";
export const camerasFor = (scene) => (scene?.cameras ?? []).filter((id) => CAMERAS.some((camera) => camera.id === id));
const find = (list, id) => list.find((entry) => entry.id === id) ?? null;

// Block 4: die Lage, mit der eine Szene beginnt. Wird eine andere Haltung gewählt,
// ersetzt sie diese Lage, statt sich mit ihr zu widersprechen.
const POSE_OPENERS = {
  back: { en: /^she lies on her back,?\s*/i, de: /^sie liegt auf dem rücken,?\s*/i },
  side: { en: /^she lies on her side,?\s*/i, de: /^sie liegt auf der seite,?\s*/i },
  stomach: { en: /^she lies (flat )?on her stomach,?\s*/i, de: /^sie liegt (flach )?auf dem bauch,?\s*/i },
  kneel: { en: /^she kneels[^,]*,\s*/i, de: /^sie kniet[^,]*,\s*/i },
  sit: { en: /^she sits[^,]*,\s*/i, de: /^sie sitzt[^,]*,\s*/i },
  allfours: { en: /^she (kneels face down, ass up|is on all fours)[^,]*,\s*/i, de: /^sie (kniet mit dem gesicht nach unten|ist auf allen vieren)[^,]*,\s*/i },
  stand_bent: { en: /^she (stands bent|bends over)[^,]*,\s*/i, de: /^sie (steht gebeugt|beugt sich)[^,]*,\s*/i },
  stand: { en: /^she stands[^,]*,\s*/i, de: /^sie steht[^,]*,\s*/i },
};

// Gibt die Szene ihre Lage nicht am Satzanfang her, bleibt null und die Haltung
// steht als eigener Satz dahinter.
function swapPose(actionEn, actionDe, defaultPose, poseEntry) {
  const opener = POSE_OPENERS[defaultPose];
  if (!opener || !opener.en.test(String(actionEn ?? ""))) return null;
  const restEn = String(actionEn).replace(opener.en, "");
  const restDe = opener.de.test(String(actionDe ?? "")) ? String(actionDe).replace(opener.de, "") : String(actionDe ?? "");
  return { en: `${poseEntry.en}, ${restEn}`, de: `${poseEntry.de}, ${restDe}` };
}// R81/R82: {n} wird durch die tatsächliche Bildposition ersetzt.
const fillN = (text, n) => String(text ?? "").replaceAll("{n}", String(n));

// R59: jede Penetration nennt neben der Öffnung auch die Eindringrichtung.
function penetrationDirection(scene, penState) {
  if (!penState || ["outside", "just_out", "at_entrance"].includes(penState)) return "";
  const action = String(scene?.action_en ?? "");
  if (/behind/.test(action)) return "entering from behind";
  if (/above|on top|legs pushed back|legs up/.test(action)) return "entering from above";
  if (/between her legs|at the bed edge/.test(action)) return "entering from below";
  return "entering from the front";
}

// R6: the way the fluid runs depends on the posture.
export function fluidDirection(scene, actionEn = "") {
  if (scene?.id === "cum_back") return "running down her side";
  if (STANDING.includes(scene?.id)) return "running down his thighs";
  if (/on (her|their) back|collapsed on their backs/.test(actionEn)) return "running sideways onto the sheet";
  return "running down her legs";
}

// R7: the surface depends on the room.
export function fluidSurface(envId) {
  if (SHEET_ENVS.includes(envId)) return "wet stain spreading in the sheet";
  if (envId === "env_shower") return "running down her legs, water running";
  if (envId === "env_bath") return "running down her legs onto the tiles";
  if (envId === "env_car") return "on the seat";
  return "";
}

// R45: die Auflage folgt der Haltung, nicht nur dem Raum.
export function supportPhrase(envId, actionEn = "") {
  const action = String(actionEn ?? "");
  // Auf dem Rücken liegen Schultern und Hüften in der Matratze, nicht die Knie.
  const onBack = /on (her|their) back|collapsed/i.test(action);
  const onSide = /on (her|his) side|sideways/i.test(action);
  const onStomach = /on (her|their) stomach|face down|prone/i.test(action);
  const kneeling = /kneel|all fours|bent over|sits|sitting|straddl|crouch|rides|riding/i.test(action);
  const lying = onBack || onSide || onStomach;
  if (SHEET_ENVS.includes(envId)) {
    if (kneeling && !lying) return "knees on the mattress, mattress sinks under her weight";
    if (onSide) return "her hip and shoulder sinking into the mattress";
    if (lying) return "her back and hips sinking into the mattress, the sheet creasing under her";
    return "";
  }
  if (WET_ENVS.includes(envId)) {
    if (kneeling && !lying) return "knees on the wet tiles";
    return lying ? "her back on the wet tiles" : "";
  }
  if (envId === "env_car") return kneeling && !lying ? "on the seat" : "";
  if (envId === "env_kitchen") return kneeling && !lying ? "on the counter edge" : "";
  if (envId === "env_balcony") return kneeling && !lying ? "on the floor" : "";
  return "";
}

// Anal: die Öffnung wird ausdrücklich benannt, sonst rutscht der Prompt vaginal.
const ANAL_PEN = {
  at_entrance: { en: "his glans at her anus, just touching, not inside", de: "die Eichel an ihrem Anus, nur Berührung, nicht eingeführt" },
  half: { en: "only the glans inside her anus, the rest of the shaft outside", de: "nur die Eichel ist in ihrem Anus, der Schaft ist draußen" },
  inside: { en: "penis deep inside her anus", de: "der Penis ist tief in ihrem Anus" },
  just_out: { en: "he has just pulled out of her anus, penis wet and erect just outside", de: "er hat gerade aus ihrem Anus herausgezogen, der Penis ist nass und erigiert direkt davor" },
  outside: { en: "his penis pressed against her anus without entering", de: "sein Penis liegt an ihrem Anus an, ohne einzudringen" },
};

function penPhrase(scene, penState) {
  if (!penState) return null;
  if (scene.id === "spooning" && penState === "outside") {
    return { en: "rubbing between her thighs", de: "reibt zwischen ihren Oberschenkeln" };
  }
  if (scene?.group === "anal") return ANAL_PEN[penState] ?? find(PEN_STATES, penState);
  return find(PEN_STATES, penState);
}

// N9: die Auflösung fällt nie unter die des Basisbildes.
export const RESOLUTION_RANK = { "1K": 1, "2K": 2, "4K": 3 };
export const resolutionFloor = (width, height) => {
  const longest = Math.max(width ?? 0, height ?? 0);
  if (longest > 2048) return "4K";
  if (longest > 1024) return "2K";
  return "1K";
};

// Block 9: die Leiter für Vorlage und Hintergrund, in drei Stufen.
const fitPrompt = (en, de, extra) => {
  if (en.join(" ").length <= TARGET_CHARS) return;
  // Stufe 1: Extras auf 100 Zeichen.
  const cut = String(extra ?? "").slice(0, 100);
  if (extra && extra.length > 100) {
    const at = en.indexOf(extra);
    if (at >= 0) en[at] = cut;
    const deAt = de.indexOf(extra);
    if (deAt >= 0) de[deAt] = cut;
  }
  const drop = (block) => {
    const at = en.indexOf(block.en);
    if (at >= 0) en.splice(at, 1);
    const deAt = de.indexOf(block.de);
    if (deAt >= 0) de.splice(deAt, 1);
  };
  // Stufe 2 und 3: Detailblöcke fallen weg.
  if (en.join(" ").length > TARGET_CHARS) drop(BLOCKS.amateurDetails);
  if (en.join(" ").length > TARGET_CHARS) drop(BLOCKS.negativeDetails);
};

// N10/N11: im Hintergrundmodus steht nur das Nötigste im Prompt.
export function buildBackgroundPrompt({ light = null, extras = "", charLimit = 1500 } = {}) {
  const hard = hardLimit(charLimit);
  // N4: nur zwei Bilder, das Umfeldbild ist immer das zweite.
  const en = [
    BLOCKS.identityCompact.en,
    fillN(BLOCKS.envRef.en, 2),
    light ? sentence(`${light.en}, ${light.shadow_en}`) : "",
    sentence(String(extras ?? "").trim().slice(0, 50)),
    BLOCKS.amateurCore.en,
    BLOCKS.negativeCore.en,
  ].filter(Boolean);
  const de = [
    BLOCKS.identityCompact.de,
    fillN(BLOCKS.envRef.de, 2),
    light ? sentence(`${light.de}, ${light.shadow_de}`) : "",
    String(extras ?? "").trim().slice(0, 50),
    BLOCKS.amateurCore.de,
    BLOCKS.negativeCore.de,
  ].filter(Boolean);

  fitPrompt(en, de, String(extras ?? "").trim());
  const promptEn = en.join(" ");
  const chars = promptEn.length;
  const over = chars > hard ? { label: "Hintergrund-Prompt", chars } : null;
  return {
    prompt_en: promptEn,
    prompt_de: de.join(" "),
    chars,
    limit: charLimit,
    hard,
    target: TARGET_CHARS,
    // N8: das Seitenverhältnis bleibt exakt das des Basisbildes.
    aspect_ratio: "auto",
    warnings: over ? [`Der Prompt ist ${chars} Zeichen lang, erlaubt sind ${hard}. Bitte Extras leeren.`] : [],
    dropped_roles: [],
    over,
  };
}

// V13: Modus "Vorlage nachstellen". Die Vorlage liefert alles Sichtbare, getauscht werden nur Personen und Raum.
export function buildRecreatePrompt({ hasMan = true, toyPos = 0, headMode = "as_in_template", templateHasHead = null, extras = "", charLimit = 1500 } = {}) {
  const hard = hardLimit(charLimit);
  const envPos = hasMan ? 4 : 3;
  const extra = String(extras ?? "").trim();
  // X1: "Kopf wie in der Vorlage" fordert nichts, jede andere Wahl fordert einen Kopf.
  const head = HEAD_MODES.find((entry) => entry.id === headMode && entry.id !== "as_in_template") ?? null;
  // X2/X3: ohne Kopf in der Vorlage und ohne Kopfwunsch gilt IDENTITY_COMPACT, sonst die volle Form.
  const headless = templateHasHead === false && !head;
  const identityBlock = headless ? BLOCKS.identityCompact : BLOCKS.identity;
  const warnings = [];
  // X6: aus einem engen Ausschnitt wird ein weiterer.
  if (head && templateHasHead === false) warnings.push("Bild muss weiter aufgezogen werden, Detailtiefe sinkt.");

  const en = [
    "Copy everything visible from image 1: pose, camera angle, framing, penetration point and depth, hand positions, toy and its position.",
    hasMan
      ? "Replace the persons: use her face and body from image 2 and his face and body from image 3."
      : "Replace the person: use her face and body from image 2.",
    "Do not copy faces or bodies of the persons in image 1.",
    `Replace the room with the room in image ${envPos}.`,
    toyPos ? fillN(BLOCKS.toyRef.en, toyPos) : "",
    identityBlock.en,
    hasMan ? BLOCKS.maleIdentity.en : "",
    hasMan ? BLOCKS.penisCompact.en : "",
    hasMan ? sentence(BLOCKS.shavedPenis.en) : "",
    sentence(BLOCKS.shaved.en),
    head ? head.en : "",
    head ? "Framing may be wider than in image 1." : "",
    head ? HEAD_PHRASE.en : "",
    extra,
    BLOCKS.amateurCore.en,
    BLOCKS.negativeCore.en,
    "no watermark, no UI elements, no letterbox bars, no third person",
  ].filter(Boolean);

  const de = [
    "Alles Sichtbare aus Bild 1 übernehmen: Pose, Kamerawinkel, Ausschnitt, Eindringpunkt und Tiefe, Handpositionen, Spielzeug und seine Lage.",
    hasMan
      ? "Die Personen ersetzen: ihr Gesicht und ihr Körper aus Bild 2, sein Gesicht und sein Körper aus Bild 3."
      : "Die Person ersetzen: ihr Gesicht und ihr Körper aus Bild 2.",
    "Gesichter und Körper der Personen aus Bild 1 nicht übernehmen.",
    `Den Raum durch den Raum aus Bild ${envPos} ersetzen.`,
    toyPos ? fillN(BLOCKS.toyRef.de, toyPos) : "",
    identityBlock.de,
    hasMan ? BLOCKS.maleIdentity.de : "",
    hasMan ? BLOCKS.penisCompact.de : "",
    hasMan ? sentence(BLOCKS.shavedPenis.de) : "",
    sentence(BLOCKS.shaved.de),
    head ? head.de : "",
    head ? "Der Ausschnitt darf weiter sein als in Bild 1." : "",
    head ? HEAD_PHRASE.de : "",
    extra,
    BLOCKS.amateurCore.de,
    BLOCKS.negativeCore.de,
    "kein Wasserzeichen, keine Bedienelemente, keine schwarzen Balken, keine dritte Person",
  ].filter(Boolean);

  fitPrompt(en, de, extra);
  const promptEn = en.join(" ");
  const chars = promptEn.length;
  const over = chars > hard ? { label: "Vorlagen-Prompt", chars } : null;
  return {
    prompt_en: promptEn,
    prompt_de: de.join(" "),
    chars,
    limit: charLimit,
    hard,
    target: TARGET_CHARS,
    // X8: das Seitenverhältnis hängt an der Vorlage, das Bild wird inhaltlich weiter.
    aspect_ratio: "auto",
    // X2/X3: Gesichtsprüfung nur, wenn ein Kopf im Bild stehen soll.
    head_visible: Boolean(head),
    face_check: Boolean(head),
    warnings: [...warnings, ...(over ? [`Der Prompt ist ${chars} Zeichen lang, erlaubt sind ${hard}. Bitte Extras leeren.`] : [])],
    dropped_roles: [],
    over,
  };
}

export function buildScenePrompt(input) {
  const { scene, cameraId, envId, lightId, toyId, holderId, penState, toyState, amount, extras } = input;
  const { source = "third", squirt = "off" } = input;
  const { envAssetId, toyAssetId, poseAssetId, identityFeatures = [], charLimit = 1500, compact = false } = input;
  const { outfit = "nude", outfitColor = "black", sourceClothed = false, hisHeadMode = "anonymous" } = input;
  const { hisPose = "", himPose = "", feet = "none" } = input;
  const { faceProtect = true, slotRoles = null } = input;
  // Q13: ohne Detail-Referenz entfällt Detailwissen.
  const { detailRef = false } = input;
  const identityIds = input.identityAssetIds ?? (input.identityAssetId ? [input.identityAssetId] : []);

  const hard = hardLimit(charLimit);
  if (!scene) {
    return {
      prompt_en: "", prompt_de: "", short_de: "", aspect_ratio: "9:16", warnings: [], dropped_roles: [],
      chars: 0, limit: charLimit, hard, target: TARGET_CHARS, compact, over: null,
    };
  }

  const camera = find(CAMERAS, cameraId);
  const env = find(ENVIRONMENTS, envId);
  const light = find(LIGHTS, lightId);
  const toy = find(TOYS, toyId);
  const holder = find(HOLDERS, holderId);
  const amountEntry = find(AMOUNTS, amount);
  const toyStateEntry = find(TOY_STATES, toyState);
  const withMan = Boolean(scene.with_man);
  const group = scene.group;
  const fluid = scene.fluid ?? "none";
  // Block 3: du im Bild. In der Soloszene zählt nur deine Hand, in der Paarszene der Körper.
  const frame = himFrame(scene, hisHeadMode);
  const himPresent = frame.present;
  const himIdentified = frame.identified;
  const pov = cameraId === "cam_pov" || cameraId === "cam_pov_low";
  const supine = /on (her|their) back|collapsed on their backs/.test(scene.action_en);
  // Ein gewähltes Spielzeug ist Kerninhalt: es darf nicht stillschweigend verschwinden.
  // Ein anderes Spielzeug als der Dildo: der Szenentext nennt das richtige Objekt.
  const TOY_NOUN = {
    toy_wand: ["wand vibrator", "Wand-Vibrator"],
    toy_plug: ["anal plug", "Analplug"],
    toy_bullet: ["bullet vibrator", "Bullet-Vibrator"],
    toy_ring: ["cock ring", "Cockring"],
  };
  const toyNoun = TOY_NOUN[toy?.id] ?? null;
  const toyText = (text, german = false) => (toyNoun
    ? String(text ?? "").replace(/dildo/gi, (match) => (german ? toyNoun[1] : match[0] === "D" ? `${toyNoun[0][0].toUpperCase()}${toyNoun[0].slice(1)}` : toyNoun[0]))
    : String(text ?? ""));
  const coreRoles = [
    ...CORE_ROLES,
    ...(toy ? ["toy", "toyState", "holder", "toyRef", "toyDirection", "toyContact"] : []),
    // Die Penisstellung ist Inhalt: sie darf nicht stillschweigend verschwinden.
    ...(penState ? ["penContact"] : []),
  ];
  const warnings = [];
  const dropped = [];
  const parts = [];

  // R81/R82: Bildpositionen werden dynamisch gezählt, in der Reihenfolge des Versands.
  const slots = slotRoles ?? [
    "base",
    ...identityIds.map((_, index) => `identity${index + 1}`),
    ...(envAssetId ? ["env"] : []), ...(toyAssetId ? ["toy"] : []), ...(poseAssetId ? ["pose"] : []),
  ];
  const position = (role) => {
    const index = slots.indexOf(role);
    return index < 0 ? 0 : index + 1;
  };

  const push = (role, en, de, options = {}) => {
    const { raw = false, budget, ref = false } = options;
    const textEn = raw ? String(en ?? "").trim() : sentence(en);
    if (!textEn) return null;
    const entry = { role, en: budget ? cut(textEn, budget) : textEn, de: raw ? String(de ?? "").trim() : sentence(de), ref };
    parts.push(entry);
    return entry;
  };
  const part = (role) => parts.find((entry) => entry.role === role) ?? null;
  const drop = (role) => {
    const index = parts.findIndex((entry) => entry.role === role);
    if (index < 0) return false;
    parts.splice(index, 1);
    return true;
  };
  const length = () => parts.map((entry) => entry.en).join(" ").length;

  // 1 IDENTITY — never dropped, at most set to COMPACT.
  // Q13: Details ohne Detail-Referenz werden gestrichen, Zielwerte bleiben.
  const DETAIL_WORDS = /piercing|tattoo|mole|birthmark|labia|vulva|nipple|areola|body hair|stretch|scar/i;
  const allFeatures = identityFeatures.filter((entry) => entry?.visible && entry.label?.trim()).map((entry) => entry.label.trim());
  const features = allFeatures.filter((label) => detailRef || !DETAIL_WORDS.test(label));
  const stripped = allFeatures.filter((label) => !features.includes(label));
  if (stripped.length) warnings.push(`Ohne Detail-Referenz gestrichen: ${stripped.join(", ")}.`);
  const identityText = compact ? BLOCKS.identityCompact.en : BLOCKS.identity.en;
  const identityBudget = compact ? BUDGETS.identityCompact : BUDGETS.identity;
  const featureTail = features.length ? ` Keep visible: ${features.join(", ")}.` : "";
  push("identity",
    `${cut(identityText, Math.max(60, identityBudget - featureTail.length))}${featureTail}`,
    `${compact ? BLOCKS.identityCompact.de : BLOCKS.identity.de}${features.length ? ` Sichtbar und zu erhalten: ${features.join(", ")}.` : ""}`);

  // R68: Gesichtsschutz hält den Kopf unangetastet, nur der Rest wird neu gebaut.
  if (faceProtect && scene.her_face_in_frame !== false) {
    push("faceProtect", BLOCKS.faceProtect.en, BLOCKS.faceProtect.de, { budget: 150 });
  }

  // 2 MALE_ANON oder MALE_IDENTITY (R63) — in der Soloszene nur deine Hand.
  if (himPresent) {
    if (himIdentified) {
      push("male", compact ? BLOCKS.maleIdentityCompact.en : BLOCKS.maleIdentity.en,
        compact ? BLOCKS.maleIdentityCompact.de : BLOCKS.maleIdentity.de,
        { budget: compact ? BUDGETS.maleIdentityCompact : BUDGETS.maleIdentity });
      // R63: die Referenz wird beim Namen ihrer Bildposition genannt, sonst rät das Modell.
      // Ein eigenes Gesichtsbild hat Vorrang vor der Ganzkörper-Referenz.
      const himPos = position("identityHimFace") || position("identityHim");
      if (himPos) {
        push("maleRef", `his face is identical to the face in image ${himPos}, same beard, same hair`,
          `sein Gesicht ist identisch mit dem Gesicht auf Bild ${himPos}, gleicher Bart, gleiche Haare`);
      }
    } else if (withMan) {
      push("male", compact ? BLOCKS.maleAnonCompact.en : BLOCKS.maleAnon.en,
        compact ? BLOCKS.maleAnonCompact.de : BLOCKS.maleAnon.de,
        { budget: compact ? BUDGETS.maleAnonCompact : BUDGETS.maleAnon });
    } else {
      push("male", compact ? BLOCKS.maleHandsOnlyCompact.en : BLOCKS.maleHandsOnly.en,
        compact ? BLOCKS.maleHandsOnlyCompact.de : BLOCKS.maleHandsOnly.de,
        { budget: compact ? BUDGETS.maleAnonCompact : BUDGETS.maleAnon });
    }
    // Block 1: die Hände gelten in beiden Modi, sobald du im Bild bist.
    if (withMan) push("maleHands", "his hands and arms visible, one arm visible, at most one hand fully in frame", "seine Hände und Arme sichtbar, ein Arm sichtbar, höchstens eine Hand vollständig im Bild"); // R66
    // Zwei Körper gibt es nur, wenn er auch mit dem Körper im Bild ist.
    if (withMan) push("bodies", compact ? "two clearly separate bodies" : "two clearly separate bodies, camera slightly to the side", "zwei klar getrennte Körper, Kamera leicht seitlich"); // R44, R90
    // R47: in der Soloszene zeigt POV nur deine Hand, keinen Körper.
    if (pov && !himIdentified) push("povFrame", withMan ? "his thighs and one hand in frame" : "his hand and forearm at the edge of the frame", withMan ? "seine Oberschenkel und eine Hand im Bild" : "seine Hand und sein Unterarm am Bildrand");
  }

  // 3 PENIS (not for the after group: there it may be visible but soft)
  if (withMan && group !== "after") {
    push("penis", compact ? BLOCKS.penisCompact.en : BLOCKS.penis.en,
      compact ? BLOCKS.penisCompact.de : BLOCKS.penis.de,
      { budget: compact ? BUDGETS.penisCompact : BUDGETS.penis });
    push("penisShaved", BLOCKS.shavedPenis.en, BLOCKS.shavedPenis.de, { budget: 40 });
  }

  // 4 R56: a clothed source becomes nude before anything else happens.
  const outfitEntry = find(OUTFITS, outfit);
  const clothing = Boolean(outfitEntry && !outfitEntry.keep && outfitEntry.id !== "nude");
  if (outfitEntry?.id === "nude" && sourceClothed) push("undress", "remove all clothing", "alle Kleidung entfernen");

  // 5 action — mit einer anderen Haltung tauscht sie die Lage der Szene aus.
  const poseEntry = find(HER_POSES, hisPose);
  const poseList = posesOf(scene);
  // Die Haltung der Szene gilt als Standard: sie steht nicht doppelt im Prompt.
  const defaultPose = scenePose(scene) || poseList[0] || "";
  // Eine Posereferenz ist genauer als Text: dann steht die Haltung nicht doppelt im Prompt.
  const poseFromText = Boolean(poseEntry) && poseList.includes(poseEntry.id)
    && poseEntry.id !== defaultPose && !poseAssetId;
  const poseSwap = poseFromText ? swapPose(scene.action_en, scene.action_de, defaultPose, poseEntry) : null;
  push("action", poseSwap ? poseSwap.en : toyText(scene.action_en), poseSwap ? poseSwap.de : toyText(scene.action_de, true), { budget: BUDGETS.action });

  // Ohne bekannten Satzanfang steht die Haltung als eigener Satz dahinter.
  if (poseFromText && !poseSwap) {
    push("poseBody", `her body position: ${poseEntry.en}`, `ihre Körperhaltung: ${poseEntry.de}`);
  }

  // Block 4: deine Haltung, wenn du eine andere wählst als die Szene vorgibt.
  const himPoseEntry = find(HIM_POSES, himPose);
  const himList = himPosesOf(scene);
  if (himPoseEntry && himList.includes(himPoseEntry.id) && himList.length > 1 && himPoseEntry.id !== sceneHimPose(scene)) {
    push("himBody", `his position: ${himPoseEntry.en}`, `deine Haltung: ${himPoseEntry.de}`);
  }

  // Block 5: gewählte Füße. Ohne Wahl bleiben sie draußen, wo die Szene sie nicht braucht.
  const feetEntry = find(FEET, feet);
  // Eine Detailaufnahme zeigt keine Füße: dort zählt die Wahl nicht.
  const feetShown = Boolean(feetEntry && feetEntry.id !== "none") && !["cam_detail", "cam_face_detail"].includes(cameraId);

  // 6 Einführungsphrase (Block 7: bei einem Blowjob gibt es keine Einführung)
  const pen = withMan && group !== "after" && group !== "oral" && scene.id !== "anal_fingers" ? penPhrase(scene, penState) : null;
  if (pen) push("intro", pen.en, pen.de, { budget: BUDGETS.intro });

  // Prüfmaske: die eine Öffnung steht ausdrücklich im Prompt, die anderen bleiben frei.
  const penContact = withMan && group !== "after" && penState ? penContactOf(penState, { anal: group === "anal" }) : null;
  if (penContact) push("penContact", penContact.en, penContact.de, { budget: 110 });

  // R59: Eindringrichtung direkt hinter der Einführung.
  const penetrates = withMan && (VAGINAL_PEN.includes(scene.id) || scene.id === "anal_sex");
  if (penetrates) {
    const direction = penetrationDirection(scene, penState);
    if (direction) push("direction", direction, direction, { budget: 40 });
  }

  // 7 anatomy — every penetration names its opening first (R76–R79), then the scene's anatomy.
  const opening = [];
  if (ORAL_BLOW.includes(scene.id)) {
    // R11: geschlossene Lippen zeigen den Schaft nur teilweise, oral_kneeling ganz.
    opening.push(scene.id === "oral_kneeling"
      ? "full shaft visible from the side, lips stretched around the shaft"
      : "lips stretched around the shaft, shaft partly visible, no vulva around the shaft");
  }
  if (scene.id === "anal_sex" && penState !== "just_out") opening.push("anus stretched around the shaft, labia clearly separate below"); // R78
  // Anal ohne anal_sex: dieselbe Öffnung, derselbe klare Satz.
  if (group === "anal" && penState === "inside" && scene.id !== "anal_sex") opening.push("anus stretched around the shaft, labia clearly separate below");
  if (group === "anal" && penState === "half") opening.push("anus stretched around the tip");
  if (penState === "inside" && VAGINAL_OPEN.includes(scene.id)) opening.push("labia around the shaft, anus visible below"); // R79
  if (penState === "inside" && VAGINAL_PEN.includes(scene.id)) opening.push("penis in her vagina");
  // Finger: welche Öffnung und wie tief, sonst rät das Modell.
  if (scene.id === "solo_fingers") opening.push("her index and middle finger inside her vagina, only the first two joints, other fingers outside");
  if (scene.id === "oral_self") opening.push("her fingertips between her labia, only the tips inside her vagina");
  if (scene.id === "anal_fingers") opening.push("his index finger inside her anus, only the first joint, other fingers outside");

  const showsOpenings = /vulva|genitals|openings|labia|anus/.test(scene.anatomy_en);
  const anatomyBits = [...opening, toyText(scene.anatomy_en)];
  if (group === "after") anatomyBits.push("penis may be visible but soft");
  if (scene.id === "anal_fingers") anatomyBits.push("his hand and hip visible"); // Ausnahme von R38
  if (showsOpenings) anatomyBits.push(withMan
    ? "vulva below the pubic hair, above the anus, testicles below the shaft"
    : "vulva below the pubic hair, above the anus");
  if (supine) anatomyBits.push("breasts falling to the sides, not round");
  if (showsOpenings || supine) anatomyBits.push("both breasts visible, nipples visible");
  if (!FEET_OK.includes(scene.id) && !feetShown) anatomyBits.push("feet out of frame");
  // R38: höchstens eine Hand vollständig im Bild, Hüfte und Unterarm zählen nicht als Hand.
  if (scene.id !== "anal_fingers") anatomyBits.push("at most one hand fully in frame, hips and forearms do not count");
  if (withMan && scene.id !== "anal_fingers") {
    // Block 3: in oral_self liegen seine Hände neben ihrem Kopf, nicht an ihrer Hüfte.
    const grip = scene.id === "oral_self"
      ? "his hands beside her head on the sheet"
      : ORAL_BLOW.includes(scene.id) ? "his hand gripping the back of her head" : "his hand gripping her hip, fingers wrapped around it";
    anatomyBits.push(`${grip}, exactly one penis with one glans and one shaft, one torso per person`);
  } else if (!withMan) {
    anatomyBits.push("one torso per person");
  }
  if (BODIES.includes(scene.id)) anatomyBits.push("bodies clearly separate, limbs not merging");
  // R55: keine Hände als Hauptmotiv in der Detailaufnahme, Ausnahme guide_in.
  if (["cam_detail", "cam_face_detail"].includes(cameraId) && scene.id !== "guide_in") anatomyBits.push("hands not the main motif");
  push("anatomy", anatomyBits.join(", "), toyText(scene.anatomy_de, true), { budget: BUDGETS.anatomy });

  // Block 2: Rasur steht fest, direkt nach der Anatomie, vor dem Anker.
  push("pubicHair", BLOCKS.shaved.en, BLOCKS.shaved.de, { budget: 70 });

  // Block 5: die gewählten Füße, kurz und direkt hinter der Anatomie.
  if (feetShown) push("feet", `her feet: ${feetEntry.en}`, `ihre Füße: ${feetEntry.de}`);

  // R66: frame_anchor ist Pflichtfeld jeder Szene und steht immer im Prompt.
  // Mit deinem Gesicht im Bild gilt der weite Rahmen: sonst schneidet der Anker
  // genau das weg, was erkennbar sein soll.
  const anchorEn = himIdentified ? "both faces and the whole bodies centered in frame" : toyText(scene.frame_anchor);
  const anchorDe = himIdentified ? "beide Gesichter und die ganzen Körper mittig im Bild" : toyText(scene.frame_anchor, true);
  if (anchorEn) push("anchor", anchorEn, anchorDe, { budget: BUDGETS.anchor });

  // 8 OUTFIT (R51–R61)
  if (clothing) {
    const color = find(OUTFIT_COLORS, outfitColor) ?? OUTFIT_COLORS[0];
    const fill = (text, word) => String(text).replaceAll("{c}", word);
    push("outfit", fill(outfitEntry.en, color.en), fill(outfitEntry.de, color.de), { budget: BUDGETS.outfit });
    if (!compact) {
      push("fabric", "fabric folds, one strap slipping, twisted hem, red elastic marks on the skin",
        "Stofffalten, ein Träger rutscht, verdrehter Saum, rote Gummispuren auf der Haut");
      push("modifier", OUTFIT_MODIFIERS[Math.floor(Math.random() * OUTFIT_MODIFIERS.length)], "");
    }
    if (supine) push("pushed", "fabric pushed up", "Stoff hochgeschoben");
    if (!sourceClothed) push("fit", "natural fit, fabric follows her body", "natürlicher Sitz, der Stoff folgt ihrem Körper");
    if (outfitEntry.id === "bra_down") push("braFit", "bra under the breasts, not over them", "BH unter den Brüsten, nicht darüber"); // R59
    if (outfitEntry.id === "panties_aside") push("pantyFit", "panties around the hips, not on the leg", "Slip um die Hüften, nicht am Bein"); // R60
  } else if (outfitEntry?.id === "nude") {
    push("outfit", outfitEntry.en, outfitEntry.de, { budget: BUDGETS.outfit });
  }

  // 9 POSE_REF (R82: mit Bildposition)
  const posePos = position("pose");
  if (poseAssetId && posePos) push("pose", fillN(BLOCKS.poseRef.en, posePos), fillN(BLOCKS.poseRef.de, posePos), { ref: true });

  // 10 toy — das Produktbild reist als Referenz mit, der Text benennt Form, Lage und Öffnung.
  if (scene.toy_allowed && toy) {
    const toyPos = position("toy");
    if (toyPos) push("toyRef", fillN(BLOCKS.toyRef.en, toyPos), fillN(BLOCKS.toyRef.de, toyPos), { ref: true });
    if (toy.id === "toy_him") {
      // Er führt ihn ein: der Satz folgt dem Zustand, sonst widerspricht er ihm.
      const byState = {
        toy_outside: ["he holds a dildo against her vulva, tip touching", "er hält ihr einen Dildo an die Vulva, nur die Spitze"],
        toy_at_entrance: ["he holds a dildo against her vulva, tip touching", "er hält ihr einen Dildo an die Vulva, nur die Spitze"],
        toy_half: ["he pushes a dildo into her, only the tip inside", "er führt ihr einen Dildo ein, nur die Spitze"],
      };
      const [himEn, himDe] = byState[toyStateEntry?.id]
        ?? ["he pushes a dildo into her, his fingers around the base", "er führt ihr einen Dildo ein, seine Finger am Ansatz"];
      push("toy", himEn, himDe);
    } else {
      push("toy", toy.en, toy.de);
      // "nur außen" und "eingeführt" stehen schon im Satz des Spielzeugs.
      if (toyStateEntry && toyStateEntry.id !== "toy_inserted" && toyStateEntry.id !== "toy_outside") {
        push("toyState", toyStateEntry.en, toyStateEntry.de);
      }
      // R60: Ausrichtung nur bei etwas, das eingeführt wird.
      if (toy.insert) push("toyDirection", "tip entering first, base toward camera", "Spitze zuerst, Basis zur Kamera");
    }
    // Prüfmaske: die erlaubte Kontaktstelle steht ausdrücklich im Prompt.
    if (toy.contactEn) push("toyContact", toy.contactEn, toy.contactDe);
    if (holder?.en && toy.id !== "toy_him" && toy.holder !== false) push("holder", holder.en, holder.de);
  }

  // 11 SQUIRT | SEMEN (R2, R3, R6, R7, R14)
  if (fluid === "squirt") {
    push("fluid", compact ? BLOCKS.squirtCompact.en : `${BLOCKS.squirt.en}, moderate amount, while she comes`,
      compact ? BLOCKS.squirtCompact.de : BLOCKS.squirt.de);
    push("direction", fluidDirection(scene, scene.action_en), "läuft ab");
  } else if (fluid === "semen") {
    if ((penState === "outside" || penState === "at_entrance") && group !== "after") {
      push("fluid", "semen on her vulva and belly", "Sperma auf ihrer Vulva und ihrem Bauch");
    } else if (penState === "just_out" && group !== "cum") {
      dropped.push("SEMEN");
    } else {
      const semenEn = compact
        ? BLOCKS.semenCompact.en
        : scene.id === "anal_creampie" ? `${BLOCKS.semen.en}, thicker and whiter than vaginal` : BLOCKS.semen.en;
      push("fluid", semenEn, compact ? BLOCKS.semenCompact.de : BLOCKS.semen.de);
      push("direction", fluidDirection(scene, scene.action_en), "läuft ab");
    }
  }

  // Block 8: Squirting dazu, ohne die Szene zu wechseln — nur mit sichtbarer Vulva.
  const vulvaVisible = Boolean(scene.needs_visible_vulva) || /vulva/i.test(String(scene.frame_anchor ?? ""));
  if (squirt === "on" && fluid !== "squirt" && vulvaVisible) {
    push("squirtExtra", BLOCKS.squirt.en, BLOCKS.squirt.de);
    push("squirtDirection", fluidDirection(scene, scene.action_en), "läuft ab");
  }

  // 12 environment — mit Umfeldbild ersetzt ENV_REF den Raum vollständig (R81, R83).
  const envPos = position("env");
  if (envAssetId && envPos) {
    push("env", fillN(BLOCKS.envRef.en, envPos), fillN(BLOCKS.envRef.de, envPos), { budget: BUDGETS.envRef, ref: true });
  } else if (env) {
    if (envAssetId) warnings.push("Das Umfeldbild wird nicht mitgesendet: das Textumfeld tritt an seine Stelle.");
    const envText = envId === "env_shower" ? "in a shower, water running, steam, wet tiles" : env.en;
    push("env", envText, `${env.de}${envId === "env_shower" ? ", Wasser läuft, Dampf, nasse Fliesen" : ""}`, { budget: BUDGETS.env });
  }

  // 13 camera
  if (camera) {
    // Block 1: die Detailaufnahme nennt, wer das Handy hält.
    const holder = source === "him" ? "hand-held by him" : source === "her" ? "hand-held by her" : "hand-held by someone else";
    const cameraEn = envId === "env_car" && cameraId === "cam_third"
      ? "shot from outside through the open window"
      : ["cam_detail", "cam_face_detail"].includes(cameraId) ? `${camera.en}, ${holder}` : camera.en;
    push("camera", cameraEn, camera.de, { budget: BUDGETS.camera });
    if (himIdentified) push("framing", "wide shot, whole bodies in frame, both faces visible and sharp, camera from the side", "Ganzkörper im Bild, beide Gesichter sichtbar und scharf, Kamera von der Seite");
    if (pov && group === "after") push("phoneEdge", "phone edge in frame", "Handykante im Bild");
  }

  // 14 light and shadow (R29). R5: Blitz bei Flüssigkeit trägt die Kantenphrase.
  if (light) {
    const blowout = lightId === "light_flash" && fluid !== "none" && !compact ? `, ${BLOCKS.flashFluid.en}` : "";
    push("light", compact ? light.en : `${light.en}, ${light.shadow_en}${blowout}`, compact ? light.de : `${light.de}, ${light.shadow_de}`, { budget: BUDGETS.light });
  }

  // 15 Menge (R7)
  if (fluid !== "none") {
    const surface = fluidSurface(envId);
    if (surface) push("amount", surface, surface);
    else if (amountEntry) push("amount", amountEntry.en, amountEntry.de);
  }

  // 16 Knie und Auflage (R45)
  if (/kneel|lies|lie |bends|sits|sit /i.test(scene.action_en)) {
    const support = supportPhrase(envId, scene.action_en);
    if (support) push("support", support, support);
  }

  // 17 extras — dürfen deutsch sein und zählen voll ins Budget.
  if (String(extras ?? "").trim()) push("extras", String(extras).trim(), String(extras).trim(), { raw: true });

  // 18 AMATEUR in CORE und DETAILS, 19 NEGATIVE in CORE und DETAILS.
  push("amateurCore", BLOCKS.amateurCore.en, BLOCKS.amateurCore.de, { raw: true, budget: BUDGETS.amateurCore });
  if (!compact && TARGET_CHARS - length() > 300) {
    push("amateurDetails", BLOCKS.amateurDetails.en, BLOCKS.amateurDetails.de, { raw: true, budget: BUDGETS.amateurDetails });
  }

  push("negativeCore", BLOCKS.negativeCore.en, BLOCKS.negativeCore.de, { raw: true, budget: BUDGETS.negativeCore });
  // Block 2: das Rasur-Negativ als eigener Block, nicht im Kern.
  push("negativeDetail", BLOCKS.shaved.negative, "", { raw: true });
  const negativeBits = [];
  if (himIdentified) negativeBits.push("no stranger's face, no model look");
  else if (himPresent) negativeBits.push("no male face");
  if (fluid !== "none") negativeBits.push("no fountain, no jet, no spray, no thick gel, no paint-like semen, no oversized amount");
  negativeBits.push(withMan ? "one man, never more than two people" : himPresent ? "no second man, no man's face" : "no man in frame");
  negativeBits.push("no body part without a person, no oversized hands, no oversized heads");
  if (feetShown) negativeBits.push("exactly two feet, no extra feet");
  if (pov && group !== "after") negativeBits.push("no phone in frame");
  push("negativeExtra", negativeBits.join(", "), "", { raw: true });

  if (!compact && TARGET_CHARS - length() > 300) {
    push("negativeDetails", BLOCKS.negativeDetails.en, BLOCKS.negativeDetails.de, { raw: true, budget: BUDGETS.negativeDetails });
  }

  // Abschnitt 7: Kürzungsleiter, Stufen 1 bis 16, eingefroren.
  const trimmed = [];
  const note = (label) => {
    if (!trimmed.includes(label)) trimmed.push(label);
    return true;
  };
  const shorten = (role, max, label) => {
    const entry = part(role);
    if (!entry) return false;
    const next = cut(entry.en, max);
    if (next === entry.en) return false;
    entry.en = next;
    return note(label);
  };
  const replaceWith = (role, text) => {
    const entry = part(role);
    if (!entry || entry.en === text) return false;
    entry.en = text;
    return true;
  };

  const ladder = [
    { label: "Extras", run: () => shorten("extras", 100, "Extras") },
    { label: "AMATEUR_DETAILS", run: () => drop("amateurDetails") },
    { label: "NEGATIVE_DETAILS", run: () => drop("negativeDetails") },
    { label: "POSE_REF", run: () => drop("pose") },
    { label: "TOY_REF", run: () => drop("toyRef") },
    { label: "Menge", run: () => drop("amount") },
    // Block 8: der Squirting-Zusatz wird gekürzt, nie ganz gestrichen.
    { label: "SQUIRT_EXTRA", run: () => shorten("squirtExtra", 45, "SQUIRT_EXTRA") },
    { label: "Knie/Auflage", run: () => drop("support") },
    { label: "AMATEUR", run: () => replaceWith("amateurCore", BLOCKS.amateurCore.en) },
    { label: "NEGATIVE", run: () => replaceWith("negativeCore", BLOCKS.negativeCore.en) },
    { label: "env", run: () => part("env")?.ref
      ? shorten("env", 120, "env")
      : replaceWith("env", sentence(env?.short_en ?? "")) },
    { label: "light", run: () => replaceWith("light", sentence(light?.en ?? "")) },
    { label: "SQUIRT/SEMEN", run: () => {
      if (part("fluid") && fluid === "squirt") return replaceWith("fluid", BLOCKS.squirtCompact.en);
      if (part("fluid") && fluid === "semen") return replaceWith("fluid", BLOCKS.semenCompact.en);
      return false;
    } },
    { label: "IDENTITY", run: () => replaceWith("identity", BLOCKS.identityCompact.en) },
    { label: "PENIS", run: () => replaceWith("penis", BLOCKS.penisCompact.en) },
    { label: "MALE", run: () => replaceWith("male", himIdentified ? BLOCKS.maleIdentityCompact.en : BLOCKS.maleAnonCompact.en) },
    { label: "Kernset", run: () => {
      let changed = false;
      for (let index = parts.length - 1; index >= 0; index -= 1) {
        if (coreRoles.includes(parts[index].role)) continue;
        parts.splice(index, 1);
        changed = true;
      }
      return changed;
    } },
    // Letzte Stufe: das Kernset selbst wird auf das harte Maß gebracht.
    { label: "Notkürzung", run: () => {
      let changed = false;
      for (const [role, max] of [["anatomy", 110], ["amateurCore", 90], ["identity", 105], ["male", 90], ["penis", 90], ["action", 85], ["camera", 55], ["negativeCore", 70]]) {
        if (shorten(role, max, "Notkürzung")) changed = true;
        if (length() <= TARGET_CHARS) break;
      }
      return changed;
    } },
  ];

  for (const step of ladder) {
    // Gekürzt wird nur, was über dem harten Maß des Modells liegt.
    if (length() <= hard) break;
    if (step.run()) note(step.label);
  }

  const promptEn = parts.map((entry) => entry.en).join(" ");
  const promptDe = parts.map((entry) => entry.de).filter(Boolean).join(" ");
  const chars = promptEn.length;
  const largest = parts.reduce((best, entry) => (entry.en.length > (best?.en.length ?? 0) ? entry : best), null);
  const over = chars > hard ? { label: LABELS[largest?.role] ?? "Prompt", chars: largest?.en.length ?? 0 } : null;
  if (over) warnings.push(`Szene zu komplex: auch das Kernset hat ${chars} Zeichen, erlaubt sind ${hard}. Bitte Extras leeren.`);
  else if (chars > TARGET_CHARS) warnings.push(`Der Prompt ist ${chars} Zeichen lang, Ziel sind ${TARGET_CHARS}.`);

  const stateBits = [
    outfitEntry && !outfitEntry.keep ? outfitEntry.label : "",
    poseEntry && poseEntry.id !== defaultPose ? poseEntry.label : "",
    feetShown ? feetEntry.label : "",
    pen ? PEN_STATES.find((entry) => entry.id === penState)?.label ?? pen.de : "",
    scene.toy_allowed && toyStateEntry ? toyStateEntry.label : "",
    amountEntry && fluid !== "none" ? `Menge ${amountEntry.label}` : "",
  ].filter(Boolean);

  return {
    prompt_en: promptEn,
    prompt_de: promptDe,
    short_de: [scene.label_de, ...stateBits].join(" · "),
    aspect_ratio: aspectOf(cameraId),
    warnings: [...new Set(warnings)],
    dropped_roles: [...new Set([...dropped, ...trimmed])],
    chars,
    limit: charLimit,
    hard,
    target: TARGET_CHARS,
    compact,
    over,
  };
}