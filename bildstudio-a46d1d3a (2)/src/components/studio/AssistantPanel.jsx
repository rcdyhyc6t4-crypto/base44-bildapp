import { useState } from "react";
import { Loader2, MessageSquare, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { assistantChat } from "@/lib/assistant-fns";
import { cn } from "@/lib/utils";

// Mit Venice die Einstellungen durchgehen: sie antwortet und ändert gleich mit.
export default function AssistantPanel({ settings, onApply }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const send = async () => {
    const text = draft.trim();
    if (!text || busy) return;
    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setDraft("");
    setBusy(true);
    setError("");
    try {
      const result = await assistantChat({ data: { messages: next, settings } });
      if (result?.error) {
        setError(result.error);
        return;
      }
      setMessages([...next, { role: "assistant", content: result.reply || "…" }]);
      if (result.actions?.length) onApply(result.actions);
    } catch {
      setError("Die Antwort ist ausgeblieben. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border bg-card">
      <button type="button" onClick={() => setOpen((value) => !value)} className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[13px]">
        <Sparkles className="h-4 w-4 text-primary" />
        <span className="font-medium">Mit Venice durchgehen</span>
        <span className="ml-auto text-[11px] text-muted-foreground">{open ? "schließen" : "öffnen"}</span>
      </button>

      {open && (
        <div className="space-y-2 border-t px-3 pb-3 pt-2">
          {messages.length ? (
            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {messages.map((message, index) => (
                <p
                  key={index}
                  className={cn(
                    "rounded-lg px-2.5 py-1.5 text-[12px] leading-relaxed",
                    message.role === "user" ? "ml-6 bg-secondary text-secondary-foreground" : "mr-6 bg-muted",
                  )}
                >
                  {message.content}
                </p>
              ))}
              {busy && <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground"><Loader2 className="h-3 w-3 animate-spin" /> Venice denkt …</p>}
            </div>
          ) : (
            <p className="text-[12px] text-muted-foreground">
              Sag, was du willst, z. B. „Mach den Prompt expliziter" oder „Nimm Hochformat und 2K". Sie ändert es direkt.
            </p>
          )}

          <div className="flex items-center gap-2">
            <Input
              value={draft}
              maxLength={600}
              placeholder="Was soll sie ändern?"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter") send(); }}
              className="h-9"
            />
            <Button size="sm" className="h-9 shrink-0" disabled={busy || !draft.trim()} onClick={send}>
              {busy ? <Loader2 className="animate-spin" /> : <Send />}
            </Button>
          </div>
          {error && <p className="text-[12px] text-destructive">{error}</p>}
          <p className="flex items-center gap-1 text-[11px] text-muted-foreground"><MessageSquare className="h-3 w-3" /> Läuft über deinen Venice-Schlüssel.</p>
        </div>
      )}
    </div>
  );
}