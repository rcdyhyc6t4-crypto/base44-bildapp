import { TOY_BODY_ZONES, TOY_ZONES } from "@/lib/sceneCatalog";

// Prüfmaske: zeigt, welche Stellen das Toy berühren darf und welche frei bleiben.
export default function ToyContactMap({ toy }) {
  if (!toy) return null;
  const allowed = toy.contacts ?? [];
  const touching = TOY_BODY_ZONES.filter((zone) => allowed.includes(zone));
  const free = TOY_BODY_ZONES.filter((zone) => !allowed.includes(zone));

  return (
    <div className="flex items-start gap-3 rounded-lg border bg-secondary/30 p-2.5">
      <svg viewBox="0 0 140 190" className="h-32 w-auto shrink-0" role="img" aria-label="Körperkarte der erlaubten Kontaktstellen">
        <circle cx="70" cy="24" r="13" fill="hsl(var(--muted))" />
        <rect x="47" y="40" width="46" height="62" rx="16" fill="hsl(var(--muted))" />
        <ellipse cx="70" cy="118" rx="27" ry="18" fill="hsl(var(--muted))" />
        <rect x="52" y="132" width="14" height="50" rx="7" fill="hsl(var(--muted))" />
        <rect x="74" y="132" width="14" height="50" rx="7" fill="hsl(var(--muted))" />
        {TOY_BODY_ZONES.map((zone) => {
          const spot = TOY_ZONES[zone];
          const ok = allowed.includes(zone);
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
        <p className="text-[13px] font-medium">Prüfmaske: {toy.label}</p>
        <p className="text-[12px] text-muted-foreground">
          {touching.length ? `Berührt nur ${touching.map((zone) => TOY_ZONES[zone].label).join(" und ")}.` : "Kein Körperkontakt."}
          {free.length ? ` ${free.map((zone) => TOY_ZONES[zone].label).join(", ")} bleiben frei.` : ""}
        </p>
        <p className="text-[12px] text-muted-foreground">{toy.contactDe}</p>
      </div>
    </div>
  );
}