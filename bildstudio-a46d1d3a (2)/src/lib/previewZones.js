import { HER_POSES, PEN_STATES, TOYS, penContactOf, posesOf, sceneHimPose, scenePose } from "@/lib/sceneCatalog";

// Zonen der Vorschau: die Stellen, die berührt werden können.
export const PREVIEW_ZONES = [
  { id: "mouth", label: "Mund", x: 70, y: 34 },
  { id: "hand", label: "Hand", x: 34, y: 98 },
  { id: "clit", label: "Kitzler", x: 70, y: 122 },
  { id: "vulva", label: "Scheide", x: 70, y: 134 },
  { id: "anus", label: "Anus", x: 70, y: 146 },
];

// Welche Stellungen eine Zone hergibt: aus denselben Regeln wie die Bildgenerierung.
export function zonePositions({ zone, scene, hidden = {}, show = {} }) {
  const positions = [];
  if (show.pen) {
    for (const entry of PEN_STATES) {
      if (hidden.pen?.[entry.id]) continue;
      const contact = penContactOf(entry.id, { anal: scene?.group === "anal" });
      if (contact?.zone === zone) positions.push({ kind: "pen", id: entry.id, label: entry.label });
    }
  }
  if (show.toy) {
    for (const toy of TOYS) {
      if (hidden.toy?.[toy.id]) continue;
      if ((toy.contacts ?? []).includes(zone)) positions.push({ kind: "toy", id: toy.id, label: toy.label });
    }
  }
  // Die eigene Hand: nur wo die Szene sie vorsieht.
  if (zone === "hand" && (scene?.hand_action || /fingers/.test(scene?.id ?? ""))) {
    positions.push({ kind: "hand", id: "hand", label: "Ihre Hand" });
  }
  return positions;
}

// Alle Zonen mit ihrer Anzahl an Stellungen.
export function zoneCounts(args) {
  return Object.fromEntries(PREVIEW_ZONES.map((zone) => [zone.id, zonePositions({ ...args, zone: zone.id }).length]));
}

// Die Haltungen, die diese Szene hergibt.
export const poseOptionsOf = (scene) => HER_POSES.filter((pose) => posesOf(scene).includes(pose.id));

export { sceneHimPose, scenePose };