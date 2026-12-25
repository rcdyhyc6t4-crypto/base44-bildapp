import { Button } from "@/components/ui/button";
import { ACTIONS, POSITIONS } from "@/lib/promptActions";

// Position und Aktion zum Prompt: leer heißt, der Prompt beschreibt es selbst.
export default function PromptAction({ position, onPosition, action, onAction }) {
  const row = (label, entries, value, onChange) => (
    <div>
      <p className="mb-1.5 text-[13px] text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        <Button type="button" size="sm" variant={value ? "outline" : "secondary"} onClick={() => onChange("")}>
          wie im Prompt
        </Button>
        {entries.map((entry) => (
          <Button
            key={entry.id}
            type="button"
            size="sm"
            variant={value === entry.id ? "secondary" : "outline"}
            onClick={() => onChange(value === entry.id ? "" : entry.id)}
          >
            {entry.label}
          </Button>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {row("Aktion", ACTIONS, action, onAction)}
      {row("Position", POSITIONS, position, onPosition)}
    </>
  );
}