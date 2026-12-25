import { Eraser, ImageOff, ImagePlus, Mountain, Pencil, Sparkles } from "lucide-react";

const KEEP = "Keep everything else in the photo exactly as it is.";

// One entry per tool in the sidebar. `build` turns the typed text into the instruction for Seedream.
export const TOOLS = {
  create: {
    path: "/", improve: true, style: true, title: "Bild erstellen", icon: ImagePlus, promptLabel: "Was soll zu sehen sein?",
    placeholder: "z. B. Ein Wohnmobil an einem See in Norwegen, Abendsonne, realistisches Foto",
    build: (text) => text,
    info: "Beschreibe das Bild einfach auf Deutsch. Je genauer, desto besser. Vorlagen sind freiwillig: Seedream orientiert sich dann daran.",
  },
  edit: {
    path: "/bearbeiten", improve: true, style: true, title: "Bild bearbeiten", icon: Pencil, needsImage: true, promptLabel: "Was soll geändert werden?",
    placeholder: "z. B. Mach den Himmel blau und die Hauswand weiß",
    build: (text) => text,
    info: "Bild auswählen und reinschreiben, was anders sein soll. Du kannst das Ergebnis danach immer weiter bearbeiten.",
  },
  cutout: {
    path: "/hintergrund-weg", title: "Hintergrund weg", icon: ImageOff, needsImage: true, single: true, transparent: true,
    build: () => `Remove the background completely and return only the main subject on a transparent background, with clean edges. Do not change the subject.`,
    info: "Das Motiv bleibt, der Hintergrund wird durchsichtig (PNG).",
  },
  background: {
    path: "/hintergrund-tauschen", improve: true, style: true, title: "Hintergrund tauschen", icon: Mountain, needsImage: true, single: true, promptLabel: "Neuer Hintergrund",
    placeholder: "z. B. Helles Studio, Holztisch, Strand",
    build: (text) => `Replace only the background with: ${text}. Match light and shadows to the subject. Do not change the subject.`,
    info: "Das Motiv bleibt, nur der Hintergrund wird ersetzt.",
  },
  remove: {
    path: "/entfernen", title: "Etwas entfernen", icon: Eraser, needsImage: true, single: true, promptLabel: "Was soll weg?",
    placeholder: "z. B. Die Mülltonne links",
    build: (text) => `Remove this from the photo: ${text}. Fill the gap naturally. ${KEEP}`,
    info: "Schreib, was verschwinden soll. Die Lücke wird passend aufgefüllt.",
  },
  enhance: {
    path: "/verbessern", title: "Foto verbessern", icon: Sparkles, needsImage: true, single: true,
    build: () => `Improve the technical quality of this photo: sharper, less noise, balanced exposure and natural colors. Do not add, remove or change any content.`,
    info: "Macht das Foto schärfer und heller, der Inhalt soll gleich bleiben. Feine Details kann die KI trotzdem neu erfinden.",
  },
};

export const PROVIDERS = [["openrouter", "OpenRouter"], ["venice", "Venice.ai"]];

// Styles go into the description itself, so they work with every model.
const STYLE_TEXT = {
  photo: "photorealistic, natural light, high detail",
  cinema: "cinematic lighting, film still, shallow depth of field",
  film: "analog film photograph, light grain, soft colors",
  anime: "anime style illustration, clean line art",
  illustration: "digital illustration, painterly, soft colors",
  render: "3D render, studio lighting, octane",
  comic: "comic book style, bold ink outlines, halftone",
  watercolor: "watercolor painting, soft washes, paper texture",
};

export const STYLES = [["none", "Kein Stil"], ["photo", "Fotorealistisch"], ["cinema", "Kino"], ["film", "Analog-Film"],
  ["anime", "Anime"], ["illustration", "Illustration"], ["render", "3D-Render"], ["comic", "Comic"], ["watercolor", "Aquarell"]];

export const withStyle = (prompt, style) => (STYLE_TEXT[style] ? `${prompt} Style: ${STYLE_TEXT[style]}.` : prompt);

// Venice models for the "Bild erstellen" path. `sizes` says how the model is measured,
// `price` is its published price per image (null when Venice does not publish one).
export const VENICE_MODELS = {
  "seedream-v5-5": { label: "Seedream 5.5", sizes: "ratio", price: null },
  "flux-3-image": { label: "Flux 3 (Fotorealistisch)", sizes: "ratio", price: 0.12 },
  "z-image-turbo": { label: "Z-Image Turbo (schnell)", sizes: "pixels", price: 0.01 },
  "gpt-image-2-6-flare": { label: "GPT Image (Text im Bild)", sizes: "ratio", price: 0.09 },
  "nano-banana-3": { label: "Nano Banana 3", sizes: "ratio", price: 0.13 },
};

export const VENICE_MODEL_OPTIONS = Object.entries(VENICE_MODELS).map(([id, { label }]) => [id, label]);

// Allowlist of edit models. Only these keys reach Venice.
// Reihenfolge nach Qualität des Endbildes: das beste Modell steht oben und ist voreingestellt.
export const BEST_EDIT_MODEL = "seedream-v5-pro-edit";
export const DEFAULT_EDIT_MODEL = BEST_EDIT_MODEL;

export const VENICE_EDIT_MODELS = {
  "seedream-v5-pro-edit": "Seedream 5 Pro · beste Qualität",
  "seedream-v5-5-edit": "Seedream 5.5 · bis 4K",
  "flux-2-max-edit": "Flux 2 Max",
  "nano-banana-pro-edit": "Nano Banana Pro · lehnt Inhalte eher ab",
  "seedream-v4-edit": "Seedream 4",
  "grok-imagine-edit": "Grok Imagine",
  "qwen-edit-uncensored": "Qwen Uncensored",
  "firered-image-edit": "FireRed · nur markierte Fläche",
};

export const VENICE_EDIT_MODEL_OPTIONS = Object.entries(VENICE_EDIT_MODELS);

export const RATIOS = ["1:1", "4:3", "3:4", "3:2", "2:3", "16:9", "9:16", "2:1", "1:2"];
export const RATIO_LABELS = { "1:1": "1:1 Quadrat", "4:3": "4:3 Quer", "3:4": "3:4 Hoch", "16:9": "16:9 Breitbild", "9:16": "9:16 Handy" };
export const GENERATION_RESOLUTIONS = { "1.5K": "Normal", "2K": "Hoch (2K)" };
// Block 3: die Stufen der Szenen- und Vorlagenmodelle.
export const RESOLUTION_TIERS = [["1K", "1K"], ["2K", "2K"], ["4K", "4K"]];
export const MAX_SOURCES = 6;

export const nearestRatio = (w, h) => {
  if (!w || !h) return "auto";
  const distance = (ratio) => { const [a, b] = ratio.split(":").map(Number); return Math.abs(Math.log(w / h / (a / b))); };
  return [...RATIOS].sort((a, b) => distance(a) - distance(b))[0];
};

export const estimateCostSimple = ({ provider, model, resolution, sources, count }) => {
  if (provider === "venice") {
    const price = VENICE_MODELS[model]?.price;
    return price == null ? null : price * count;
  }
  return count * ((resolution === "2K" ? 0.035 : 0.02) + sources * 0.008);
};
export const formatUsd = (value) => `${value.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 3 })} $`;