import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

// Nimmt Positiv und Negativ getrennt: der Negativ-Teil wird mitgespeichert,
// sonst wäre ein gespeicherter Prompt unvollständig.
export default function SaveSnippetDialog({ text = "", negative = "", model, onClose }) {
  const [title, setTitle] = useState(text.slice(0, 48));
  const [tags, setTags] = useState("");
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();

  const save = async () => {
    setBusy(true);
    try {
      await base44.entities.PromptSnippet.create({
        title: title.trim() || text.slice(0, 48),
        text,
        negative: negative.trim(),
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
      <DialogContent aria-describedby={undefined} className="max-w-md">
        <DialogTitle className="pr-8 text-base font-medium">Prompt speichern</DialogTitle>
        <div className="space-y-3">
          <div>
            <label htmlFor="snippet-title" className="mb-1.5 block text-[13px] text-muted-foreground">Titel</label>
            <Input id="snippet-title" value={title} maxLength={120} onChange={(event) => setTitle(event.target.value)} />
          </div>
          <div>
            <label htmlFor="snippet-tags" className="mb-1.5 block text-[13px] text-muted-foreground">Tags (mit Komma getrennt)</label>
            <Input id="snippet-tags" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="portrait, outdoor" />
          </div>
          <p className="rounded-lg bg-secondary/60 p-3 text-[13px] text-muted-foreground">
            Modell: {model}
            <br />
            Negativ: {negative.trim() ? `${negative.length} Zeichen, wird mitgespeichert` : "keiner"}
          </p>
          <Button className="h-11 w-full" disabled={busy} onClick={save}>
            {busy ? <Loader2 className="animate-spin" /> : null} Speichern
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
