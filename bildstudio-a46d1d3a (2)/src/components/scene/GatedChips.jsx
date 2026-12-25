import { cn } from "@/lib/utils";

// Block 1: eine Option mit Grund in der hidden-Map wird gar nicht gerendert.
// Bleibt genau eine Option übrig, steht sie als Zeile da statt als Chip-Reihe.
export default function GatedChips({ label, value, onChange, options, hidden, disabled, hint }) {
  const gate = hidden ?? disabled ?? {};
  const visible = options.filter((option) => !gate[option.id]);
  if (!visible.length) return null;

  if (visible.length === 1) {
    return (
      <div>
        <p className="text-[13px] text-muted-foreground">
          {label}: <span className="text-foreground">{visible[0].label}</span>
        </p>
        {hint && <p className="mt-1 text-[12px] text-muted-foreground">{hint}</p>}
      </div>
    );
  }

  return (
    <div>
      <p className="mb-1.5 text-[13px] text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {visible.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-[13px] transition",
              value === option.id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
      {hint && <p className="mt-1 text-[12px] text-muted-foreground">{hint}</p>}
    </div>
  );
}