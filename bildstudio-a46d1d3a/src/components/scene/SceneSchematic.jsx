import { CAMERAS, ENVIRONMENTS, HER_POSES, HIM_POSES, LIGHTS } from "@/lib/sceneCatalog";

// Wo die Kontaktstelle auf dem liegenden und auf dem stehenden Körper liegt.
const VERTICAL = {
  mouth: [0.5, 0.02], hand: [0.18, 0.55], clit: [0.5, 0.62], vulva: [0.5, 0.7], anus: [0.5, 0.78],
};
const HORIZONTAL = {
  mouth: [0.06, 0.5], hand: [0.4, 0.8], clit: [0.48, 0.52], vulva: [0.55, 0.62], anus: [0.62, 0.7],
};
const LYING = ["back", "back_raised", "stomach", "side"];

// Schematische Vorschau: Ausschnitt, Körper, Haltungen und die eine Kontaktstelle.
export default function SceneSchematic({ scene, cameraId, zone, pose, himPose, withHim, envId, lightId, contactLabel }) {
  const camera = CAMERAS.find((entry) => entry.id === cameraId);
  const env = ENVIRONMENTS.find((entry) => entry.id === envId);
  const light = LIGHTS.find((entry) => entry.id === lightId);
  const poseEntry = HER_POSES.find((entry) => entry.id === pose);
  const himEntry = HIM_POSES.find((entry) => entry.id === himPose);
  const width = 100;
  const height = camera?.aspect === "4:3" ? 75 : 178;
  const lying = LYING.includes(pose);
  const box = lying
    ? { x: 12, y: height * 0.42, w: width - 24, h: Math.min(30, height * 0.3) }
    : { x: width / 2 - 14, y: height * 0.34, w: 28, h: Math.min(72, height * 0.4) };
  const ratios = lying ? HORIZONTAL : VERTICAL;
  const [rx, ry] = ratios[zone] ?? [0.5, 0.6];
  const spot = { x: box.x + rx * box.w, y: box.y + ry * box.h };
  const head = lying
    ? { cx: box.x + 3, cy: box.y + box.h / 2, r: box.h * 0.24 }
    : { cx: box.x + box.w / 2, cy: box.y - box.h * 0.13, r: box.h * 0.12 };
  // Er steht hinter, über oder vor ihr.
  const himOffset = himPose === "behind" || himPose === "behind_stand" ? { x: 0, y: -box.h * 0.55 }
    : himPose === "front_sit" || himPose === "front_stand" ? { x: 0, y: box.h * 0.55 }
      : himPose === "below" ? { x: 0, y: box.h * 0.35 }
        : { x: 0, y: -box.h * 0.45 };

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto w-full max-w-[320px] rounded-xl border bg-card" role="img" aria-label="Schematische Vorschau des Bildaufbaus">
        {/* Bildrand */}
        <rect x="1" y="1" width={width - 2} height={height - 2} rx="3" fill="hsl(var(--secondary))" opacity="0.35" />
        {withHim && (
          <g opacity="0.55">
            <rect x={box.x + 2} y={box.y + himOffset.y} width={box.w} height={box.h} rx="6" fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="0.8" strokeDasharray="3 2" />
            <circle cx={head.cx + (lying ? 0 : 0)} cy={box.y + himOffset.y + (lying ? box.h / 2 : -box.h * 0.12)} r={head.r * 0.8} fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="0.8" strokeDasharray="3 2" />
            <text x={box.x + box.w - 2} y={box.y + himOffset.y + 5} textAnchor="end" fontSize="4" fill="hsl(var(--muted-foreground))">
              {himEntry?.label ?? "er"}
            </text>
          </g>
        )}
        {/* Sie */}
        <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="7" fill="hsl(var(--muted))" />
        <circle cx={head.cx} cy={head.cy} r={head.r} fill="hsl(var(--muted))" />
        {/* Die gewählte Kontaktstelle */}
        {zone && (
          <>
            <circle cx={spot.x} cy={spot.y} r="7" fill="hsl(var(--primary))" opacity="0.25" />
            <circle cx={spot.x} cy={spot.y} r="3.2" fill="hsl(var(--primary))" stroke="hsl(var(--primary-foreground))" strokeWidth="0.8" />
          </>
        )}
        <text x="4" y="7" fontSize="4.2" fill="hsl(var(--muted-foreground))">{camera?.label ?? "Ausschnitt"}</text>
        <text x={width - 4} y="7" textAnchor="end" fontSize="4.2" fill="hsl(var(--muted-foreground))">{light?.label ?? ""}</text>
        <text x="4" y={height - 4} fontSize="4.2" fill="hsl(var(--muted-foreground))">{env?.label ?? scene?.default_env ?? ""}</text>
        <text x={width - 4} y={height - 4} textAnchor="end" fontSize="4.2" fill="hsl(var(--muted-foreground))">
          {poseEntry?.label ?? ""}
        </text>
        {contactLabel && (
          <text x={spot.x} y={spot.y - 6} textAnchor="middle" fontSize="4" fill="hsl(var(--primary))">{contactLabel}</text>
        )}
      </svg>
      <p className="mt-1.5 text-center text-[12px] text-muted-foreground">
        Schema, kein fertiges Bild: Rahmen, Körper und die markierte Kontaktstelle.
      </p>
    </div>
  );
}