// Einführung und Halten: dieselben Regeln für Prüfung, Prompt und Bildkontrolle.

// Ein Spielzeug braucht ein Bild aus der Ansicht, in der es im Prompt steht.
export const TOY_VIEWS = [
  {
    id: "front",
    label: "von vorne",
    en: "straight frontal product view, the object upright, its front facing the viewer, the whole object inside the frame",
  },
  {
    id: "side",
    label: "von der Seite",
    en: "exact side profile product view, the object lying horizontally, its full length and its base visible",
  },
  {
    id: "top",
    label: "von oben",
    en: "product view from straight above, looking down on the object, its full shape visible",
  },
];

export const viewOf = (id) => TOY_VIEWS.find((view) => view.id === id) ?? TOY_VIEWS[0];

// "Dildo vaginal" ist eine Szene, das Produkt heißt "Dildo".
export const toyProductName = (label) => String(label ?? "")
  .replace(/\s+(?:vaginal|anal|am Kitzler|im Mund|in der Hand|neben ihr|am Kopfteil)$/i, "")
  .replace(/\s+/g, " ")
  .trim();

// Was der Prompt verbietet, zählt nicht als Person: "no penis in her" ist kein Mann.
const WITHOUT_NEGATIVE = (text) => String(text ?? "")
  .replace(/\bnegative\s*:\s*[\s\S]*$/i, " ")
  .replace(/\b(?:no|without|not|kein\w*|ohne)\b[^.,;]*/gi, " ");

// Ein Prompt mit ihm braucht zwei Personen, alles andere eine.
export const personsNeeded = (text) => {
  const raw = WITHOUT_NEGATIVE(text);
  // Jede Erwähnung eines Mannes – auch "sein Mund" oder "er leckt" – braucht seine Referenz.
  const pronoun = /\b(?:his|him|he|man|men|male|er|ihm|ihn|seine[mnrs]?)\b/i.test(raw);
  // "shaft" und "glans" gehören auch zum Dildo: ohne Spielzeug im Text ist es ein Mann.
  const toy = /\b(?:dildo|plug|vibrator|bullet|cockring|satisfyer|toy|spielzeug)\b/i.test(raw);
  const bodyPart = !toy && /\b(?:penis|glans|shaft|cock|testicles|scrotum|balls)\b/i.test(raw);
  const needsHim = pronoun || bodyPart || /\b(?:two people|both of them|zwei personen)\b/i.test(raw);
  return { count: needsHim ? 2 : 1, needsHim };
};

const MALE_WORD = /\b(?:his|him|he|man|men|male)\b/i;
// Nur eine Handlung zählt: ein genannter Mann ohne Aufgabe steht im Bild und tut nichts.
const MALE_ACTION = /\b(?:his (?:hands?|fists?|fingers?|mouth|tongue|hips|penis|shaft|cock|body|torso|arms|thighs|knees|chest|head)|he (?:holds|grips|grasps|kneels|stands|lies|sits|leans|presses|inserts|pushes|fucks|licks|sucks|moves|watches|pulls|guides))\b/i;
// Ihre Hand: genannt oder als Tätigkeit, je Satz zählt die Handlung einmal.
// Nur gezählte Hände zählen: "her fist" kann dieselbe Hand sein.
const HER_HAND = /\b(?:her (?:left|right|other|free|own) (?:hands?|fists?|fingers?)|one (?:hand|fist)|another hand|the other hand)\b/gi;
const SHE_ACTS = /\bshe (?:holds|grips|grasps|presses|reaches|guides|inserts|pushes|rubs|strokes|slides|touches|supports)\b/gi;

// Wie viele Hände der Prompt ihr gibt: mehr als zwei kann kein Bild zeigen.
const herHands = (text) => String(text ?? "")
  .split(/(?<=[.!?])\s+|,\s+/)
  .reduce((units, sentence) => {
    const named = (sentence.match(HER_HAND) ?? []).length;
    const acts = (sentence.match(SHE_ACTS) ?? []).length;
    return units + Math.max(named, acts);
  }, 0);

// Personen-Fehler: vertauschte Rollen, zu viele Hände, doppeldeutige Lippen.
export const personProblems = (text) => {
  const problems = [];
  const raw = String(text ?? "").trim();
  if (!raw) return problems;

  // Sie hat zwei Hände, er zwei: eine dritte Handaufgabe wird zur Hand des anderen.
  if (herHands(raw) > 2) {
    problems.push("Sie hat mehr als zwei Hände: eine Handaufgabe gehört ihm, oder eine fällt weg.");
  }

  // "lips" heißt Mund. Für die Schamlippen immer labia schreiben.
  for (const sentence of raw.split(/(?<=[.!?])\s+/)) {
    // "vaginal lips" und "labia" sind richtig und zählen nicht als Mund.
    const cleaned = sentence.replace(/\b(?:vaginal|labia|labial|pussy|inner|outer)\s+lips\b/gi, "labia");
    if (!/\blips\b/i.test(cleaned) || !/\b(?:shaft|dildo|toy|plug|vibrator)\b/i.test(cleaned)) continue;
    if (/\b(?:mouth|tongue|throat|oral|kiss)\b/i.test(cleaned)) continue;
    problems.push("lips ist doppeldeutig: für die Schamlippen labia oder vaginal lips schreiben, lips nur für den Mund.");
    break;
  }

  // Ein Mann, der nur genannt wird, steht im Bild und tut nichts.
  if (MALE_WORD.test(WITHOUT_NEGATIVE(raw)) && !MALE_ACTION.test(WITHOUT_NEGATIVE(raw))) {
    problems.push("Der Mann wird genannt, hat aber keine Handlung. Entweder bekommt er eine Aufgabe oder er kommt nicht vor.");
  }

  // "no additional people" schließt den Mann aus, der im Bild stehen soll.
  if (MALE_WORD.test(WITHOUT_NEGATIVE(raw)) && /\bno additional people\b/i.test(raw)) {
    problems.push("Das Negativ verbietet jede weitere Person, obwohl ein Mann im Bild ist. Bei zwei Personen heißt es no third person.");
  }

  return problems;
};

const ZONES = [
  ["vagina", /\b(?:in (?:her|the) (?:vagina|pussy|cunt)|vaginal(?:ly)?)\b/i],
  ["anus", /\b(?:in (?:her|the) (?:ass|anus|butt)|anal(?:ly)?|rectal)\b/i],
  ["mouth", /\b(?:in (?:her|the) mouth|orally|between (?:her|the) lips)\b/i],
];

const TOY_WORD = /\b(?:dildo|plug|vibrator|bullet|cockring|satisfyer|toy|spielzeug)\b/i;
const PENETRATES = /\b(?:penetrat\w*|insert\w*|enter\w*|inside|deep|buried|dringt|einführt)\b/i;
const HAND = /\b(?:hand|hands|fist|fingers?)\b/i;
// Anilingus ist Mundarbeit an ihrem Anus.
const ORAL_ANAL = /\b(?:anilingus|rimming|rim ?job|licks? her (?:ass|anus|butt)|tongue (?:in|at|on) her (?:ass|anus))\b/i;

// "keine Hand am Spielzeug" ist kein Widerspruch, sondern eine Ansage.
const NEGATED = /\b(?:no|without|not|kein\w*|ohne)\b[^.,;]*/gi;

// Was der Prompt falsch festlegt, wird benannt: die Prüfung korrigiert es danach.
export const contactProblems = (text) => {
  const problems = [];
  const raw = String(text ?? "");
  if (!raw.trim()) return problems;
  const sentences = raw.split(/(?<=[.!?])\s+/).map((entry) => entry.trim()).filter(Boolean);
  // Für die Hand-Prüfung zählt nur, was die Hand tut, nicht was sie nicht tut.
  const positive = raw.replace(NEGATED, " ");

  // Anal: es dringt ein Penis oder ein Spielzeug ein, niemals eine Hand.
  if (/\b(?:anal|anus|rectal|arsch)\b/i.test(raw)) {
    const handPenetrates = positive.split(/(?<=[.!?])\s+/).some((sentence) => HAND.test(sentence) && PENETRATES.test(sentence)
      && !/\b(?:penis|glans|shaft|dildo|plug|vibrator|bullet|cockring|satisfyer|toy)\b/i.test(sentence));
    if (handPenetrates) {
      problems.push("Bei anal dringt ein Penis oder ein Spielzeug ein, keine Hand. Bitte das eindringende Objekt benennen.");
    }
  }

  // Anilingus ist Mundarbeit von ihm: zwei Personen, keine Hand.
  if (ORAL_ANAL.test(raw)) {
    if (!/\b(?:his|him|he|man|er|ihm|ihn)\b/i.test(raw)) {
      problems.push("Anilingus braucht zwei Personen: benenne ihn und seine Handlung.");
    }
    const handActs = sentences.some((sentence) => HAND.test(sentence) && /(?:ass|anus|anal|arsch)/i.test(sentence)
      && !/\b(?:mouth|tongue|lips|face|mund|zunge)\b/i.test(sentence));
    if (handActs) problems.push("Anilingus ist Mundarbeit: sein Mund oder seine Zunge, keine Hand.");
  }

  // Ein Spielzeug sitzt an genau einer Stelle.
  for (const sentence of sentences) {
    if (!TOY_WORD.test(sentence)) continue;
    const zones = ZONES.filter(([, pattern]) => pattern.test(sentence)).map(([zone]) => zone);
    if (zones.length > 1) {
      problems.push("Das Spielzeug sitzt an zwei Stellen gleichzeitig. Bitte genau eine Stelle benennen.");
      break;
    }
  }

  // "keine Hand am Spielzeug" und "Hand am Spielzeug" schließen sich aus.
  if (/\bno hand\b|\bwithout (?:a|his|her) hand\b|\bkeine hand\b/i.test(raw)
    && /\b(?:hand|hands) (?:on|around|holding|holds|grips|gripping)\b/i.test(positive)) {
    problems.push("Der Prompt sagt einmal „keine Hand“ und einmal „Hand am Spielzeug“. Bitte eine Fassung wählen.");
  }

  return problems;
};