import { ListChecks, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

// Viele Prompts auf einmal einfügen: eine Szene pro Absatz.
export default function PromptBatchInput({ value, onChange, onCheck, busy, count }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] text-muted-foreground">Prompts, eine Szene pro Absatz oder je Szene nummeriert (1., **01, Szene 2:)</p>
        <span className="text-[12px] text-muted-foreground">{count} erkannt</span>
      </div>
      <Textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={10}
        className="min-h-44 font-mono text-[12px]"
        placeholder={"SAME WOMAN … 9:16\n\nNächster Prompt …"}
      />
      <Button type="button" className="w-full" disabled={busy || !count} onClick={onCheck}>
        {busy ? <Loader2 className="animate-spin" /> : <ListChecks />}
        {busy ? "Wird geprüft …" : "Prüfen und anpassen"}
      </Button>
    </div>
  );
}