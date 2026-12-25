import { useState } from "react";
import { Loader2, Undo2, WandSparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { improvePrompt } from "@/lib/server-fns";

export default function PromptField({ tool, toolId, value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [previous, setPrevious] = useState(null);

  const improve = async () => {
    setBusy(true);
    try {
      const { text, error } = await improvePrompt({ data: { text: value, tool: toolId } });
      if (error) return toast.error(error);
      setPrevious(value);
      onChange(text);
    } catch {
      toast.error("Text verbessern hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <label htmlFor="prompt" className="mb-1.5 block text-[13px] text-muted-foreground">Positiv-Prompt</label>
      <Textarea id="prompt" value={value} maxLength={3500} readOnly={busy} placeholder={tool.placeholder} className="min-h-36 text-base md:text-sm"
        onChange={(event) => { setPrevious(null); onChange(event.target.value); }} />
      {tool.improve && (
        <div className="mt-2 flex gap-2">
          <Button type="button" variant="secondary" className="h-11 md:h-9" disabled={busy || !value.trim()} onClick={improve}>
            {busy ? <Loader2 className="animate-spin" /> : <WandSparkles />} Text verbessern
          </Button>
          {previous !== null && !busy && (
            <Button type="button" variant="ghost" className="h-11 md:h-9" onClick={() => { onChange(previous); setPrevious(null); }}><Undo2 /> Zurück</Button>
          )}
        </div>
      )}
    </div>
  );
}