import { useState } from "react";
import { cn } from "@/lib/utils";
import { allowedSources, SCENE_GROUPS } from "@/lib/sceneCatalog";

// Block 4: nur Szenen, die mit dieser Quelle gehen. Verborgene werden beim Namen
// genannt, nicht gezählt. Gruppen ohne sichtbare Szene fallen weg.
export default function ScenePicker({ scenes = [], value, onChange, hidden = {}, source }) {
  // Erst die Art, dann die Szene: Solo, Oral, Vaginal, Anal …
  const [kind, setKind] = useState("all");
  const visible = scenes.filter((scene) => !hidden[scene.id]);
  const kinds = [{ id: "all", label: "Alle" }, ...SCENE_GROUPS.filter((group) => visible.some((scene) => scene.group === group.id))];
  // Ohne gewählte Quelle fällt keine Szene weg: die Quelle entscheidet erst danach.
  const blocked = source ? scenes.filter((scene) => hidden[scene.id] && !allowedSources(scene).includes(source)) : [];
  // Was aus einem anderen Grund fehlt (Kopfmodus, Flüssigkeit), wird gezählt und nicht benannt.
  const byReason = scenes.filter((scene) => hidden[scene.id] && (!source || allowedSources(scene).includes(source))).length;

  return (
    <div>
      <p className="mb-1.5 text-[13px] text-muted-foreground">Szene</p>
      <div className="mb-1.5 flex flex-wrap gap-1.5">
        {kinds.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setKind(entry.id)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-[12px] transition",
              kind === entry.id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary",
            )}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <p className="mb-1.5 text-[12px] text-muted-foreground">{visible.length} Szenen für diese Auswahl</p>
      <div className="max-h-64 space-y-2.5 overflow-y-auto rounded-lg border p-2.5">
        {SCENE_GROUPS.filter((group) => kind === "all" || group.id === kind).map((group) => {
          const items = visible.filter((scene) => scene.group === group.id);
          if (!items.length) return null;
          return (
            <div key={group.id}>
              <p className="mb-1 text-[11px] uppercase tracking-wide text-muted-foreground">{group.label}</p>
              <div className="flex flex-wrap gap-1.5">
                {items.map((scene) => (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => onChange(scene.id)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[12px] transition",
                      value === scene.id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary",
                    )}
                  >
                    {scene.label_de}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        {!scenes.length && <p className="text-[13px] text-muted-foreground">Szenen werden geladen …</p>}
        {scenes.length > 0 && !visible.length && <p className="text-[13px] text-muted-foreground">Keine Szene passt zu dieser Auswahl.</p>}
      </div>
      {byReason > 0 && (
        <p className="mt-1.5 text-[12px] text-muted-foreground">
          {byReason} {byReason === 1 ? "weiterer Akt passt" : "weitere Akte passen"} nicht zu dieser Auswahl.
        </p>
      )}
      {blocked.length > 0 && (
        <p className="mt-1.5 text-[12px] text-muted-foreground">
          Für diese Quelle nicht möglich: {blocked.map((scene) => scene.label_de).join(", ")}.
        </p>
      )}
    </div>
  );
}