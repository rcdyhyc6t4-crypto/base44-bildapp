import { useEffect, useState } from "react";
import { Loader2, ScanFace, WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { writeEditPrompt } from "@/lib/server-fns";

// Suggests a prompt only on a click and never sends anything by itself.
export default function PromptWriter({ model, value, onChange, assetId, onSend, runSignal = 0 }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [suggestion, setSuggestion] = useState(null);
  const [overLimit, setOverLimit] = useState(false);
  const [previous, setPrevious] = useState(null);
  const [error, setError] = useState("");

  const run = async (mode) => {
    setBusy(true);
    setError("");
    try {
      const result = await writeEditPrompt({ data: { targetModel: model, text: value, assetId, mode } });
      if (result.error) return setError(result.error);
      setSuggestion(result.text);
      setOverLimit(Boolean(result.overLimit));
    } catch {
      setError("Der Prompt-Schreiber hat nicht geantwortet. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  // "Aus Bild ableiten" in the editor asks for one suggestion, never automatic.
  useEffect(() => {
    if (!runSignal) return;
    setOpen(true);
    run("prompt");
  }, [runSignal]);

  const apply = () => {
    setPrevious(value);
    onChange(suggestion);
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 rounded-lg border bg-secondary/40 px-3 py-2">
        <div>
          <p className="text-sm font-medium">Prompt-Schreiber</p>
          <p className="text-[13px] text-muted-foreground">Schlägt nur auf Knopfdruck vor, sendet nie selbst.</p>
        </div>
        <Switch checked={open} onCheckedChange={setOpen} aria-label="Prompt-Schreiber" />
      </div>
      {open && (
        <div className="mb-3 space-y-2 rounded-lg border bg-secondary/40 p-3">
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="secondary" disabled={busy} onClick={() => run("prompt")}>
              {busy ? <Loader2 className="animate-spin" /> : <WandSparkles />} Vorschlag schreiben
            </Button>
            <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => run("anatomy")}>
              <ScanFace /> Nur Anatomie nachschärfen
            </Button>
          </div>
          {error && <p className="text-[13px] text-destructive">{error}</p>}
          {suggestion && (
            <div className="rounded-lg border bg-background p-3">
              <p className="mb-1 text-[13px] font-semibold">Vorschlag</p>
              <p className="whitespace-pre-wrap text-sm">{suggestion}</p>
              {overLimit && <p className="mt-1 text-[13px] text-destructive">Der Vorschlag ist länger als das Modell erlaubt.</p>}
              <div className="mt-2 flex flex-wrap gap-2">
                <Button type="button" size="sm" onClick={apply}>Übernehmen</Button>
                <Button type="button" size="sm" variant="secondary" onClick={() => { apply(); onSend(suggestion); }}>Übernehmen und senden</Button>
                <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => run("prompt")}>Neu schreiben</Button>
              </div>
            </div>
          )}
          {previous !== null && (
            <button type="button" className="text-[13px] text-primary underline" onClick={() => { onChange(previous); setPrevious(null); }}>
              Originaltext wiederherstellen
            </button>
          )}
        </div>
      )}
    </div>
  );
}