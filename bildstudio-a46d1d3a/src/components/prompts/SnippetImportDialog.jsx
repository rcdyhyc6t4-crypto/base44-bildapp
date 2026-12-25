import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { splitPrompts } from "@/lib/splitPrompts";
import { localFix, splitParts } from "@/lib/promptRules";
import { checkPrompts } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

// Geprüft und gespeichert wird in kleinen Gruppen, damit auch große Listen durchlaufen.
const CHUNK = 5;

// Zwei gleiche Prompts sind derselbe Eintrag.
const sameText = (text) => String(text ?? "").toLowerCase().replace(/\s+/g, " ").trim();

export default function SnippetImportDialog({ onClose }) {
  const [raw, setRaw] = useState("");
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [tags, setTags] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const queryClient = useQueryClient();
  const items = useMemo(() => splitPrompts(raw), [raw]);

  const readFile = async (file) => {
    if (file) setRaw(await file.text());
  };

  // Jeder Prompt wird beim Import geprüft und korrigiert: Vorgaben, Negativ-Teil, Doppelungen.
  const save = async () => {
    if (!items.length) return;
    setBusy(true);
    setProgress({ done: 0, total: items.length });
    try {
      const tagList = tags.split(",").map((tag) => tag.trim()).filter(Boolean);
      // Was schon in der Bibliothek steht, kommt nicht noch einmal hinein.
      const existing = (await base44.entities.PromptSnippet.list({ limit: 200 }).catch(() => null))?.items ?? [];
      const seen = new Set(existing.map((snippet) => sameText(snippet.text)));
      const fresh = items.filter((item) => {
        const key = sameText(item.text);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      if (!fresh.length) {
        toast("Diese Prompts stehen schon in der Bibliothek.");
        onClose();
        return;
      }

      const rows = [];
      for (let start = 0; start < fresh.length; start += CHUNK) {
        const slice = fresh.slice(start, start + CHUNK);
        // Die Prüfung läuft automatisch mit; fällt sie aus, gilt die lokale Korrektur.
        const result = await checkPrompts({
          data: { model, aspect: "auto", prompts: slice.map((item) => item.text) },
        }).catch(() => null);
        // Zu viele Anfragen: hier aufhören, statt weiter dagegen zu laufen.
        if (result?.error && /rate|limit|429/i.test(result.error)) {
          throw new Error("Zu viele Anfragen in kurzer Zeit. Bitte eine Minute warten und erneut importieren.");
        }
        const hits = result?.error ? [] : (result?.items ?? []);
        slice.forEach((item, index) => {
          const ready = hits[index] ?? localFix(item.text, { limit: 1500 });
          // Positiv und Negativ getrennt ablegen.
          const parts = splitParts(ready.prompt);
          rows.push({
            title: (ready.title || item.title || "").slice(0, 60) || `Prompt ${rows.length + 1}`,
            text: parts.positive,
            negative: ready.negative || parts.negative,
            target_model: model,
            tags: [...new Set([...tagList, ...(hits[index]?.tags ?? [])])].slice(0, 8),
            is_favorite: false,
            usage_count: 0,
          });
        });
        setProgress({ done: Math.min(start + CHUNK, fresh.length), total: fresh.length });
      }

      // In Paketen speichern: ein Fehler reißt nicht den ganzen Import mit.
      for (let start = 0; start < rows.length; start += 50) {
        await base44.entities.PromptSnippet.bulkCreate(rows.slice(start, start + 50));
      }
      queryClient.invalidateQueries({ queryKey: ["snippets"] });
      toast.success(rows.length === 1 ? "Prompt geprüft und gespeichert." : `${rows.length} Prompts geprüft und gespeichert.`);
      onClose();
    } catch (thrown) {
      toast.error(String(thrown?.message ?? thrown) || "Import hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <Dialog open onOpenChange={(value) => !value && onClose()}>
      <DialogContent aria-describedby={undefined} className="max-h-[90dvh] max-w-2xl overflow-y-auto">
        <DialogTitle className="pr-8 text-base font-medium">Mehrere Prompts importieren</DialogTitle>
        <div className="space-y-3">
          <p className="text-[13px] text-muted-foreground">Prompts mit 1., 2., 3. nummerieren. Jede Nummer wird ein eigener Eintrag und beim Import geprüft: Vorgaben, Negativ-Teil, Doppelungen.</p>
          <label className="flex h-11 cursor-pointer items-center justify-center rounded-lg border border-dashed text-[13px] text-muted-foreground hover:border-primary">
            Textdatei wählen (.txt, .md)
            <input
              type="file"
              accept=".txt,.md,text/plain,text/markdown"
              className="sr-only"
              onChange={(event) => { readFile(event.target.files?.[0]); event.target.value = ""; }}
            />
          </label>
          <Textarea
            value={raw}
            onChange={(event) => setRaw(event.target.value)}
            className="min-h-40 text-base md:text-sm"
            placeholder={"1. Erster Prompt ...\n2. Zweiter Prompt ...\n3. Dritter Prompt ..."}
          />
          <div className="grid gap-2 md:grid-cols-2">
            <OptionSelect label="Modell" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} />
            <div>
              <label htmlFor="import-tags" className="mb-1.5 block text-[13px] text-muted-foreground">Tags (mit Komma getrennt)</label>
              <Input id="import-tags" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="portrait, outdoor" className="h-11 md:h-9" />
            </div>
          </div>
          {items.length > 0 && (
            <div className="rounded-lg border bg-secondary/40 p-3">
              <p className="mb-2 text-[13px] font-semibold">{items.length === 1 ? "1 Prompt erkannt" : `${items.length} Prompts erkannt`}</p>
              <ol className="space-y-1 text-[13px] text-muted-foreground">
                {items.map((item, index) => <li key={index} className="truncate">{index + 1}. {item.title}</li>)}
              </ol>
            </div>
          )}
          <Button className="h-11 w-full" disabled={busy || !items.length} onClick={save}>
            {busy ? <Loader2 className="animate-spin" /> : null}
            {progress ? `${progress.done} / ${progress.total} geprüft` : items.length > 1 ? `Alle ${items.length} prüfen und speichern` : "Prüfen und speichern"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}