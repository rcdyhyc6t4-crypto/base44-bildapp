import { cn } from "@/lib/utils";
import { PREVIEW_ZONES } from "@/lib/previewZones";

// Klickbares Schema: die Kontaktstelle wird direkt auf dem Körper gewählt.
export default function ContactSchema({ counts = {}, value, onChange }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border bg-secondary/30 p-2.5">
      <div className="relative w-32 shrink-0">
        <svg viewBox="0 0 140 190" className="w-full" role="img" aria-label="Körperkarte der Kontaktstellen">
          <circle cx="70" cy="24" r="13" fill="hsl(var(--muted))" />
          <rect x="47" y="40" width="46" height="62" rx="16" fill="hsl(var(--muted))" />
          <ellipse cx="70" cy="118" rx="27" ry="18" fill="hsl(var(--muted))" />
          <rect x="52" y="132" width="14" height="50" rx="7" fill="hsl(var(--muted))" />
          <rect x="74" y="132" width="14" height="50" rx="7" fill="hsl(var(--muted))" />
        </svg>
        {PREVIEW_ZONES.map((zone) => {
          const count = counts[zone.id] ?? 0;
          const active = value === zone.id;
          return (
            <button
              key={zone.id}
              type="button"
              disabled={!count}
              onClick={() => onChange(zone.id)}
              style={{ left: `${(zone.x / 140) * 100}%`, top: `${(zone.y / 190) * 100}%` }}
              title={count ? `${zone.label}: ${count} Stellungen` : `${zone.label}: hier ist nichts wählbar`}
              className={cn(
                "absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition",
                active ? "border-primary bg-primary ring-2 ring-primary/30"
                  : count ? "border-primary/70 bg-primary/20 hover:bg-primary/40"
                    : "h-4 w-4 border-muted-foreground/40 bg-background",
              )}
            >
              <span className="sr-only">{zone.label}</span>
            </button>
          );
        })}
      </div>
      <ul className="min-w-0 flex-1 space-y-1">
        {PREVIEW_ZONES.map((zone) => {
          const count = counts[zone.id] ?? 0;
          return (
            <li key={zone.id}>
              <button
                type="button"
                disabled={!count}
                onClick={() => onChange(zone.id)}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-left text-[13px] transition",
                  value === zone.id ? "border-primary bg-primary/10 font-medium text-primary" : "hover:border-primary",
                  !count && "opacity-50",
                )}
              >
                <span>{zone.label}</span>
                <span className="text-[11px] text-muted-foreground">{count ? `${count} Stellungen` : "—"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}