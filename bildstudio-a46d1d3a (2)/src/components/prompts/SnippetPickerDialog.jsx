import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export default function SnippetPickerDialog({ onClose, onPick }) {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["snippets"],
    queryFn: () => base44.entities.PromptSnippet.list({ sort: "-created_date", limit: 200 }),
  });

  const term = search.trim().toLowerCase();
  const items = (data?.items ?? []).filter((snippet) =>
    !term || `${snippet.title} ${snippet.text} ${(snippet.tags ?? []).join(" ")}`.toLowerCase().includes(term));

  const pick = async (snippet) => {
    await base44.entities.PromptSnippet.update(snippet.id, { usage_count: (snippet.usage_count ?? 0) + 1 });
    queryClient.invalidateQueries({ queryKey: ["snippets"] });
    onPick(snippet);
  };

  return (
    <Dialog open onOpenChange={(value) => !value && onClose()}>
      <DialogContent aria-describedby={undefined} className="max-h-[85dvh] max-w-xl overflow-y-auto">
        <DialogTitle className="pr-8 text-base font-medium">Aus Bibliothek</DialogTitle>
        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Titel, Text oder Tag suchen" />
        {!items.length && <p className="py-6 text-center text-sm text-muted-foreground">Keine gespeicherten Prompts gefunden.</p>}
        <div className="space-y-2">
          {items.map((snippet) => (
            <button
              key={snippet.id}
              type="button"
              onClick={() => pick(snippet)}
              className="block w-full rounded-lg border p-3 text-left transition hover:border-primary"
            >
              <p className="text-sm font-medium">{snippet.title}</p>
              <p className="line-clamp-2 text-[13px] text-muted-foreground">{snippet.text}</p>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}