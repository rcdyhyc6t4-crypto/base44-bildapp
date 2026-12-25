import { Check, Lock } from "lucide-react";
import SignedImage from "@/components/studio/SignedImage";

// Jedes Bild, das mitgehen könnte. Was abgewählt ist, wird weder verwendet noch gesendet.
// Pflicht heißt: ohne dieses Bild kann das Ergebnis nicht stimmen.
export default function PromptImages({ items = [], excluded = [], onToggle, hint }) {
  if (!items.length) return null;
  const active = items.filter((item) => !excluded.includes(item.key));
  const missing = items.filter((item) => item.required && excluded.includes(item.key));
  return (
    <div>
      <p className="mb-1.5 text-[13px] text-muted-foreground">Bilder für diesen Lauf · {active.length} von {items.length}</p>
      {hint ? <p className="mb-1.5 text-[12px] text-muted-foreground">{hint}</p> : null}
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => {
          const on = !excluded.includes(item.key);
          return (
            <button
              key={item.key}
              type="button"
              title={`${item.label}${item.required ? " · Pflicht" : " · optional"}`}
              disabled={item.locked}
              onClick={() => !item.locked && onToggle(item.key)}
              className={`relative h-16 w-16 overflow-hidden rounded-lg border-2 transition ${on ? "border-primary" : "border-transparent opacity-40"} ${item.required && !on ? "border-amber-500" : ""} ${item.locked ? "cursor-default" : ""}`}
            >
              {item.image ? (
                <SignedImage image={item.image} className="h-full w-full object-cover" />
              ) : (
                <img src={item.src} alt="" className="h-full w-full object-cover" />
              )}
              {on && (
                <span className="absolute right-0.5 top-0.5 rounded-full bg-primary p-0.5 text-primary-foreground">
                  <Check className="h-3 w-3" />
                </span>
              )}
              {item.required && (
                <span className="absolute left-0 top-0 flex items-center gap-0.5 rounded-br bg-black/60 px-1 py-0.5 text-[9px] font-medium text-white">
                  <Lock className="h-2.5 w-2.5" /> Pflicht
                </span>
              )}
              <span className="absolute inset-x-0 bottom-0 truncate bg-black/55 px-1 text-[10px] text-white">{item.label}</span>
            </button>
          );
        })}
      </div>
      <p className={`mt-1 text-[11px] ${missing.length ? "text-amber-700" : "text-muted-foreground"}`}>
        {missing.length
          ? `Ohne ${missing.map((item) => item.label).join(", ")} wird das Ergebnis nicht stimmen.`
          : "Pflicht: Basisbild, je Person ein Bild und was du als Umfeld oder Spielzeug gewählt hast. Jedes weitere Bild kostet zusätzlich."}
      </p>
    </div>
  );
}