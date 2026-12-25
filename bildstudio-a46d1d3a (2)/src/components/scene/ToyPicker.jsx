import { cn } from "@/lib/utils";

// Spielzeugwahl mit Produktbild: die Form ist damit festgelegt, nicht geraten.
export default function ToyPicker({ value, onChange, options, hidden }) {
  const visible = options.filter((option) => !hidden[option.id]);
  if (!visible.length) return null;
  if (visible.length === 1) {
    return <p className="text-[13px] text-muted-foreground">Spielzeug: {visible[0].label}</p>;
  }
  return (
    <div>
      <p className="mb-1.5 text-[13px] text-muted-foreground">Spielzeug</p>
      <div className="flex flex-wrap gap-1.5">
        {visible.map((toy) => (
          <button
            key={toy.id}
            type="button"
            onClick={() => onChange(toy.id)}
            className={cn(
              "flex w-[88px] flex-col items-center gap-1 rounded-lg border p-1.5 text-[11px] leading-tight transition",
              value === toy.id ? "border-primary bg-primary/5 text-primary" : "hover:border-primary",
            )}
          >
            {toy.img ? (
              <img src={toy.img} alt="" loading="lazy" className="h-14 w-14 rounded object-cover" />
            ) : (
              <span className="flex h-14 items-center justify-center px-1 text-center text-muted-foreground">kein Spielzeug</span>
            )}
            <span className="text-center">{toy.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}