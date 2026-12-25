// Etwas hinzufügen: welches Objekt, wo es liegt und wie groß es ist.
import { TOY_PRODUCTS } from "@/lib/sceneCatalog";

export const PRODUCTS = TOY_PRODUCTS;

export const productOf = (id) => PRODUCTS.find((entry) => entry.id === id) ?? PRODUCTS[0];

// Ansichten eines eigenen Toys: das ganze Objekt und die Seiten.
export const VIEWS = [
  { id: "full", label: "Ganzes" },
  { id: "front", label: "Vorne" },
  { id: "side", label: "Seite" },
  { id: "back", label: "Hinten" },
  { id: "top", label: "Oben" },
  { id: "bottom", label: "Unten" },
];

export const viewOf = (id) => VIEWS.find((entry) => entry.id === id) ?? VIEWS[0];

// Welche Ansichten das Toy wirklich hat.
export const viewsOf = (toy) => VIEWS.filter((view) => Boolean(toy?.[`${view.id}_asset_id`]));

// Das Bild, das als Vorlage mitreist: die gewählte Ansicht, sonst irgendeine vorhandene.
export const viewAssetId = (toy, view) => toy?.[`${view}_asset_id`]
  || toy?.side_asset_id || toy?.full_asset_id || toy?.front_asset_id || toy?.top_asset_id || toy?.bottom_asset_id || toy?.back_asset_id || "";

const KIND_EN = { dildo: "dildo", plug: "butt plug", wand: "wand vibrator", bullet: "bullet vibrator", ring: "cock ring", other: "sex toy" };

// Maße als Satz für den Prompt: damit die Größe im Bild stimmt.
export const sizeTextOf = (toy) => {
  const parts = [];
  if (toy?.length_cm) parts.push(`about ${toy.length_cm} cm long`);
  if (toy?.diameter_cm) parts.push(`about ${toy.diameter_cm} cm thick`);
  return parts.length ? ` It is ${parts.join(" and ")}.` : "";
};

// Was das Objekt ist, auf Englisch, mit Farbe und Material.
export const descriptionOf = (toy) => {
  const look = [toy?.color, toy?.material].filter(Boolean).join(" ");
  return `${look ? `${look} ` : ""}${KIND_EN[toy?.kind] ?? "sex toy"}`.trim();
};

// Eingeführt oder aufgelegt, mit der einführbaren Länge.
export const usageTextOf = (toy) => {
  if (toy?.usage === "place") return " It is not inserted, it lies on the surface as marked.";
  if (toy?.insertable_cm) return ` Only about ${toy.insertable_cm} cm of it is inside, the rest stays outside.`;
  return "";
};

// Markierungen einer Ansicht, sonst irgendeine vorhandene.
export const markersFor = (toy, view) => {
  const all = toy?.markers ?? [];
  const chosen = view ? all.filter((marker) => marker.view === view) : [];
  return chosen.length ? chosen : all;
};

// Wo die Hand es hält: entlang der markierten Strecke des eingeführten Teils.
export const gripTextOf = (toy, view) => {
  const markers = markersFor(toy, view);
  const grip = markers.find((marker) => marker.kind === "grip");
  if (!grip) return "";
  const start = markers.find((marker) => marker.kind === "insert_start");
  const end = markers.find((marker) => marker.kind === "insert_end");
  if (!start || !end) return " The hand holds it at the marked spot.";
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = dx * dx + dy * dy;
  if (!length) return " The hand holds it at the marked spot.";
  // 0 ist der Anfang der Strecke, 1 ihr Ende: davor sitzt der Griff an der Spitze.
  const ratio = ((grip.x - start.x) * dx + (grip.y - start.y) * dy) / length;
  if (ratio < 0.35) return " The hand holds it right at the inserted end.";
  if (ratio > 0.8) return " The hand holds it at the base, away from the inserted end.";
  return " The hand holds it just outside the body.";
};

// Wohin das Objekt kommt: in eine Öffnung, an eine eigene Markierung oder daneben.
export const PLACES = [
  { id: "vagina", label: "In ihrer Vagina", en: "inserted into her vagina", inside: true },
  { id: "anus", label: "In ihrem Anus", en: "inserted into her anus", inside: true },
  { id: "mouth", label: "In ihrem Mund", en: "in her mouth between her lips", inside: true },
  { id: "marked", label: "Stelle selbst markieren", en: "at exactly the marked spot", inside: true },
  { id: "hand", label: "In ihrer Hand", en: "held in her hand" },
  { id: "body", label: "Auf ihrem Körper", en: "resting on her body" },
  { id: "surface", label: "Auf der Unterlage", en: "lying on the surface next to her" },
  { id: "background", label: "Im Hintergrund", en: "standing in the background of the scene" },
];

export const placeOf = (id) => PLACES.find((entry) => entry.id === id) ?? PLACES[0];

// Wie weit es drin ist: der Rest bleibt draußen.
export const depthTextOf = (cm) => (Number(cm) > 0 ? ` It is pushed about ${Number(cm)} cm deep, the rest stays outside.` : "");

// Gehalten oder nur gesteckt: das ist eine eigene Entscheidung.
export const HOLD = [
  { id: "held", label: "Wird gehalten", en: "" },
  { id: "alone", label: "Nur gesteckt", en: " No hand is touching it, it stays where it is on its own." },
];

export const holdOf = (id) => HOLD.find((entry) => entry.id === id) ?? HOLD[0];

export const SIZES = [
  { id: "match", label: "Passend zur Person", en: "Its size fits the person and the scene." },
  { id: "small", label: "Klein", en: "It is clearly smaller than the person's hand." },
  { id: "large", label: "Groß", en: "It is large but still plausible next to the person." },
];

export const sizeOf = (id) => SIZES.find((entry) => entry.id === id) ?? SIZES[0];

// toy: { description, sizeText } – aus dem Katalog oder aus einem eigenen Toy.
export function buildInsertPrompt({ toy, place, size, detail, depth, held = true }) {
  const where = placeOf(place);
  const scale = sizeOf(size);
  const extra = detail?.trim() ? ` Exact position: ${detail.trim()}.` : "";
  // Wie tief es drin ist, gilt nur für eine Öffnung oder die eigene Markierung.
  const deep = where.inside ? depthTextOf(depth) : "";
  const hold = held ? "" : holdOf("alone").en;
  return `Insert the object from image 2 into the marked area: ${toy.description}, ${where.en}.${extra}${deep}${hold}${toy.sizeText ?? ""}${toy.usageText ?? ""}${held ? (toy.gripText ?? "") : ""} `
    + "It must be exactly the object from image 2: same shape, same colour, same material, same details. "
    + `Match the perspective, the scale and the light of the photo, and give it a realistic contact shadow. ${scale.en} `
    + "Change only the marked area. Keep everything else exactly as it is: same person, same face, same pose, same background, same colours, no text, no watermark.";
}