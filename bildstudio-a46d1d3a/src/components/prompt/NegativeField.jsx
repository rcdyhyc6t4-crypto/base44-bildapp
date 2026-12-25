import { Textarea } from "@/components/ui/textarea";

// Der Negativ-Teil steht getrennt vom Positiv-Prompt und wird beim Senden angehängt.
export default function NegativeField({ id = "negative-prompt", value, onChange, disabled = false, hint }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] text-muted-foreground">Negativ-Prompt</label>
      <Textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        maxLength={600}
        placeholder="Was nicht ins Bild soll, z. B. keine Schrift, keine fremden Personen"
        className="min-h-20 text-base md:text-sm"
      />
      <p className="mt-1 text-[12px] text-muted-foreground">{hint ?? "Wird beim Senden als „Negative: …“ angehängt."}</p>
    </div>
  );
}