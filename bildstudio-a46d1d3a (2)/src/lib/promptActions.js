// Positionen und Aktionen für Prompts: was gewählt ist, steht ausformuliert im Prompt.
import { HER_POSES } from "@/lib/sceneCatalog";

// Ihre Haltung, dieselben Worte wie im Szenenaufbau.
export const POSITIONS = HER_POSES;

export const ACTIONS = [
  { id: "anilingus", label: "Anilingus", en: "his tongue on her anus, rimming her", needsHim: true },
  { id: "oral", label: "Er leckt sie", en: "his mouth on her vulva, licking her", needsHim: true },
  { id: "vaginal", label: "Vaginal", en: "his penis inside her vagina", needsHim: true },
  { id: "anal", label: "Anal", en: "his penis inside her anus", needsHim: true },
  { id: "fingers", label: "Mit der Hand", en: "his fingers inside her", needsHim: true },
  { id: "solo", label: "Sie allein", en: "she is alone in the frame", needsHim: false },
];

export const positionOf = (id) => POSITIONS.find((entry) => entry.id === id) ?? null;
export const actionOf = (id) => ACTIONS.find((entry) => entry.id === id) ?? null;