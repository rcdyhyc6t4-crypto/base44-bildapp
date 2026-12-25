import { PEN_BODY_ZONES, PEN_STATES, TOY_ZONES, penContactOf } from "@/lib/sceneCatalog";

// Prüfmaske: zeigt, welche Öffnung der Penis berührt und welche frei bleibt.
export default function PenisContactMap({ penState, anal = false }) {
  const entry = PEN_STATES.find((state) => state.id === penState);
  const contact = penContactOf(penState, { anal });
  if (!entry || !contact) return null;
  const free = PEN_BODY_ZONES.filter((zone) => zone !== contact.zone);

  return (
    <div className="flex items-start gap-3 rounded-lg border bg-secondary/30 p-2.5">
      <svg viewBox="0 0 140 190" className="h-32 w-auto shrink-0" role="img" aria-label="Körperkarte der Penisstellung">
        <circle cx="70" cy="24" r="13" fill="hsl(var(--muted))" />
        <rect x="47" y="40" width="46" height="62" rx="16" fill="hsl(var(--muted))" />
        <ellipse cx="70" cy="118" rx="27" ry="18" fill="hsl(var(--muted))" />
        <rect x="52" y="132" width="14" height="50" rx="7" fill="hsl(var(--muted))" />
        <rect x="74" y="132" width="14" height="50" rx="7" fill="hsl(var(--muted))" />
        {PEN_BODY_ZONES.map((zone) => {
          const spot = TOY_ZONES[zone];
          const ok = zone === contact.zone;
          return (
            <g key={zone}>
              <circle
                cx={spot.x}
                cy={spot.y}
                r="5.5"
                fill={ok ? "hsl(var(--primary))" : "hsl(var(--background))"}
                stroke={ok ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))"}
                strokeWidth="1.4"
              />
              {ok ? (
                <circle cx={spot.x} cy={spot.y} r="2" fill="hsl(var(--primary-foreground))" />
              ) : (
                <path
                  d={`M${spot.x - 2.4} ${spot.y - 2.4} L${spot.x + 2.4} ${spot.y + 2.4} M${spot.x + 2.4} ${spot.y - 2.4} L${spot.x - 2.4} ${spot.y + 2.4}`}
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth="1.1"
                />
              )}
            </g>
          );
        })}
      </svg>
      <div className="min-w-0 space-y-1">
        <p className="text-[13px] font-medium">Prüfmaske: {entry.label}</p>
        <p className="text-[12px] text-muted-foreground">
          {`Berührt nur ${TOY_ZONES[contact.zone].label}.`}
          {free.length ? ` ${free.map((zone) => TOY_ZONES[zone].label).join(" und ")} bleiben frei.` : ""}
        </p>
        <p className="text-[12px] text-muted-foreground">{contact.de}</p>
      </div>
    </div>
  );
}