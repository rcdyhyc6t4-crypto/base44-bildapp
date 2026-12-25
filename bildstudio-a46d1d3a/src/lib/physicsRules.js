// Physik: Körperteile und Handlungen müssen zur gewählten Position passen.
// Diese Schicht prüft den fertigen Prompt gegen die Auswahl und blockiert das Absenden,
// statt nur zu warnen. Sie läuft auf der Seite (sofort) und auf dem Server (verbindlich).
import { poseProblems } from "@/lib/rules";

// Welche Öffnung die Szene zeigt.
const ACT_ZONE = { vaginal: "vulva", anal: "anus", oral: "mouth" };
const ZONE_LABEL = { vulva: "die Vagina", anus: "den Anus", mouth: "den Mund" };
const ZONE_WORDS = { vulva: "vagina|vulva|pussy|cunt", anus: "ass|anus|butt", mouth: "mouth|throat" };

// Eine Verneinung beschreibt keine Handlung: "her anus is untouched" ist kein Kontakt.
const NEGATED = /\b(?:no|without|not|kein\w*|ohne|untouched|free)\b[^.,;]*/gi;
const positive = (text) => String(text ?? "").replace(NEGATED, " ");

// Der Penis ist das Subjekt, die Öffnung das Ziel. Ein Spielzeug darf woanders sitzen:
// zwischen Penis und Öffnung darf kein Spielzeug stehen.
const GAP = "(?:(?!dildo|plug|vibrator|bullet|cockring|satisfyer|toy|spielzeug)[^.;]){0,40}?";
const penisInto = (zone) => new RegExp(
  `\\b(?:his|the)\\s+(?:penis|glans|shaft|cock)\\b${GAP}\\b(?:in|into|inside|enters?|penetrates?|pushes? into|slides? into)\\s+(?:her|the)\\s+(?:tight\\s+|wet\\s+|slick\\s+)?(?:${ZONE_WORDS[zone]})\\b`, "i");
const heInto = (zone) => new RegExp(
  `\\bhe\\s+(?:enters?|penetrates?|pushes? into|slides? into|fucks|is deep in|thrusts? into)\\s+(?:her|the)\\s+(?:tight\\s+|wet\\s+|slick\\s+)?(?:${ZONE_WORDS[zone]})\\b`, "i");

// Der Penis landet in einer anderen Öffnung als der gewählten Szene.
function zoneProblems(scene, prompt) {
  const act = ACT_ZONE[scene?.group];
  if (!act || !String(prompt ?? "").trim()) return [];
  for (const zone of ["vulva", "anus", "mouth"]) {
    if (zone === act) continue;
    if (penisInto(zone).test(positive(prompt)) || heInto(zone).test(positive(prompt))) {
      return [`Der Penis dringt in ${ZONE_LABEL[zone]} ein, die Szene ist aber ${ZONE_LABEL[act]}.`];
    }
  }
  return [];
}

// Die gewählte Tiefe gilt: "nur außen" ist kein tiefer Stoß.
const SHALLOW = ["at_entrance", "outside", "just_out", "half"];
const DEEP_WORDS = /\b(?:deep(?:ly)? (?:inside|in)|buried|to the hilt|fully inside|all the way in)\b/i;

function depthProblems(selection, prompt) {
  if (!SHALLOW.includes(selection?.penState)) return [];
  if (!DEEP_WORDS.test(positive(prompt))) return [];
  return ["Die Einführung steht auf „außen/an der Öffnung“: der Prompt lässt ihn tief eindringen."];
}

// Auch deine Haltung ist eine physikalische Vorgabe.
const HIM_PHYSICS = {
  above: [
    [/\bhe (?:kneels|stands) behind her\b/i, "Du bist über ihr: nicht hinter ihr."],
    [/\bhe (?:lies|is lying) (?:on his back|under her)\b/i, "Du bist über ihr: nicht unter ihr."],
  ],
  behind: [
    [/\bhe (?:kneels|stands) (?:in front of|between) (?:her|her legs)\b/i, "Du bist hinter ihr: nicht vor ihr."],
    [/\bhe (?:is )?(?:lying|lies) on his back\b/i, "Du bist hinter ihr, kniend: nicht auf dem Rücken."],
  ],
  behind_stand: [
    [/\bhe (?:kneels|is kneeling)\b/i, "Du stehst hinter ihr: du kniest nicht."],
    [/\bhe (?:is )?(?:lying|lies) (?:on his back|under her)\b/i, "Du stehst hinter ihr: du liegst nicht."],
  ],
  below: [
    [/\bhe (?:stands?|is standing|kneels)\b/i, "Du liegst unter ihr: du stehst nicht."],
  ],
};

function himPoseProblems(selection, prompt) {
  const rules = HIM_PHYSICS[selection?.himPose] ?? [];
  return rules.filter(([pattern]) => pattern.test(positive(prompt))).map(([, message]) => message);
}

// Alles auf einmal: was kollidiert, wird benannt und blockiert den Lauf.
export function physicsCheck({ selection = {}, scene = null, prompt = "" } = {}) {
  const problems = [
    ...poseProblems(selection, scene, prompt),
    ...zoneProblems(scene, prompt),
    ...depthProblems(selection, prompt),
    ...himPoseProblems(selection, prompt),
  ];
  return { blocked: problems.length > 0, problems: [...new Set(problems)] };
}