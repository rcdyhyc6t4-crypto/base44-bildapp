import { cn } from "@/lib/utils";
import { OUTFIT_COLORS, OUTFITS } from "@/lib/sceneCatalog";

// Aussehen-Chips; verborgene Aussehen-Optionen fallen weg, eine einzelne wird zur Zeile.
export default function OutfitChips({ value, onChange, color, onColor, hidden = {}, showColor }) {
  const visible = OUTFITS.filter((entry) => !hidden[entry.id]);
  if (!visible.length) return null;

  return (
    <div>
      <p className="mb-1.5 text-[13px] text-muted-foreground">Aussehen</p>
      {visible.length === 1 ? (
        <p className="text-[13px] text-muted-foreground">
          Aussehen: <span className="text-foreground">{visible[0].label}</span>
        </p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {visible.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => onChange(entry.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] transition",
                value === entry.id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "h-3.5 w-3.5 rounded-sm border",
                  entry.id === "nude" && "border-dashed bg-transparent",
                  entry.id === "keep" && "bg-muted",
                  entry.id !== "nude" && entry.id !== "keep" && "bg-neutral-900",
                )}
              />
              {entry.label}
            </button>
          ))}
        </div>
      )}
      {showColor && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[12px] text-muted-foreground">Farbe</span>
          {OUTFIT_COLORS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => onColor(entry.id)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[12px]",
                color === entry.id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary",
              )}
            >
              {entry.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}