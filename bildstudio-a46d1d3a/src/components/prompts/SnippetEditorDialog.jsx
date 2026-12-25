import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import NegativeField from "@/components/prompt/NegativeField";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { localFix, splitParts } from "@/lib/promptRules";import { DEFAULT_EDIT_MODEL, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

export default function SnippetEditorDialog({ onClose }) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [negative, setNegative] = useState("");
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [tags, setTags] = useState("");
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();

  const save = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      // Auch ein selbst getippter Prompt hält die Vorgaben ein.
      const ready = localFix(text, { limit: 1500 });
      // Positiv und Negativ getrennt speichern: Abschnitte im Text werden herausgelöst.
      const parts = splitParts(ready.prompt);
      const negativeText = [splitParts(text).negative, negative.trim()].filter(Boolean).join(", ");
      await base44.entities.PromptSnippet.create({
        title: (title.trim() || ready.title || text.trim().slice(0, 48)).slice(0, 60),
        text: parts.positive,
        negative: negativeText,
        target_model: model,
        tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        is_favorite: false,
        usage_count: 0,
      });
      queryClient.invalidateQueries({ queryKey: ["snippets"] });
      toast.success("Prompt gespeichert.");
      onClose();
    } catch {
      toast.error("Speichern hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(value) => !value && onClose()}>
      <DialogContent aria-describedby={undefined} className="max-w-xl">
        <DialogTitle className="pr-8 text-base font-medium">Neuer Prompt</DialogTitle>
        <div className="space-y-3">
          <div>
            <label htmlFor="new-title" className="mb-1.5 block text-[13px] text-muted-foreground">Titel (optional)</label>
            <Input id="new-title" value={title} maxLength={120} onChange={(event) => setTitle(event.target.value)} placeholder="Porträt im Gegenlicht" />
          </div>
          <div>
            <label htmlFor="new-text" className="mb-1.5 block text-[13px] text-muted-foreground">Positiv-Prompt</label>
            <Textarea id="new-text" value={text} onChange={(event) => setText(event.target.value)} className="min-h-40 text-base md:text-sm" placeholder="Beschreibe die Änderung ..." />
          </div>
          <NegativeField id="new-negative" value={negative} onChange={setNegative} hint="Abschnitte ab „Negative:“ im Positiv-Prompt landen hier automatisch." />
          <div className="grid gap-2 md:grid-cols-2">
            <OptionSelect label="Modell" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} />
            <div>
              <label htmlFor="new-tags" className="mb-1.5 block text-[13px] text-muted-foreground">Tags (mit Komma getrennt)</label>
              <Input id="new-tags" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="portrait, outdoor" className="h-11 md:h-9" />
            </div>
          </div>
          <Button className="h-11 w-full" disabled={busy || !text.trim()} onClick={save}>
            {busy ? <Loader2 className="animate-spin" /> : null} Speichern
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}