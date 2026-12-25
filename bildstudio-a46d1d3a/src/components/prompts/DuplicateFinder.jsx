import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// Zwei Prompts gelten als gleich, wenn sie fast dieselben Wörter tragen.
const wordsOf = (text) => new Set(String(text ?? "")
  .toLowerCase()
  .replace(/[^a-zäöüß0-9]+/g, " ")
  .split(" ")
  .filter((word) => word.length > 3));

const overlap = (left, right) => {
  if (!left.size || !right.size) return 0;
  let shared = 0;
  for (const word of left) if (right.has(word)) shared += 1;
  return shared / (left.size + right.size - shared);
};

// Gruppen fast gleicher Prompts: der erste bleibt, die übrigen sind doppelt.
export const groupDuplicates = (list, threshold = 0.72) => {
  const groups = [];
  for (const snippet of list) {
    const tokens = wordsOf(snippet.text);
    const hit = groups.find((group) => overlap(group.tokens, tokens) >= threshold);
    if (hit) hit.items.push(snippet);
    else groups.push({ tokens, items: [snippet] });
  }
  return groups.filter((group) => group.items.length > 1);
};

export default function DuplicateFinder({ items, onClose }) {
  const [groups, setGroups] = useState(() => groupDuplicates(items));
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  const total = useMemo(() => groups.reduce((sum, group) => sum + group.items.length - 1, 0), [groups]);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["snippets"] });
  const drop = (group, ids) => setGroups((current) => current
    .map((entry) => (entry === group ? { ...entry, items: entry.items.filter((row) => !ids.includes(row.id)) } : entry))
    .filter((entry) => entry.items.length > 1));

  // Zusammenführen: der erste behält den Platz, Schlagwörter und Zähler kommen dazu.
  const merge = async (group) => {
    const [keeper, ...others] = group.items;
    setBusy(true);
    try {
      await base44.entities.PromptSnippet.update(keeper.id, {
        tags: [...new Set(group.items.flatMap((row) => row.tags ?? []))],
        usage_count: group.items.reduce((sum, row) => sum + (row.usage_count ?? 0), 0),
      });
      await base44.entities.PromptSnippet.deleteMany({ id: { $in: others.map((row) => row.id) } });
      drop(group, others.map((row) => row.id));
      refresh();
      toast.success(others.length === 1 ? "Doppelter Prompt entfernt." : `${others.length} doppelte Prompts entfernt.`);
    } catch {
      toast.error("Zusammenführen hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  const removeOne = async (group, row) => {
    setBusy(true);
    try {
      await base44.entities.PromptSnippet.delete(row.id);
      drop(group, [row.id]);
      refresh();
      toast.success("Prompt gelöscht.");
    } catch {
      toast.error("Löschen hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[85dvh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Doppelte Prompts</DialogTitle>
        </DialogHeader>
        {!groups.length ? (
          <p className="py-10 text-center text-sm text-muted-foreground">Keine fast gleichen Prompts gefunden.</p>
        ) : (
          <>
            <p className="text-[13px] text-muted-foreground">
              {groups.length} Gruppe{groups.length === 1 ? "" : "n"}, {total} doppelte Einträge. Behalten wird jeweils der erste.
            </p>
            <div className="space-y-3">
              {groups.map((group, index) => (
                <div key={`${group.items[0].id}-${index}`} className="rounded-xl border p-3">
                  <div className="space-y-2">
                    {group.items.map((row, position) => (
                      <div key={row.id} className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-medium">
                            {row.title || "Ohne Titel"}
                            {position === 0 && <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-[11px]">bleibt</span>}
                          </p>
                          <p className="line-clamp-2 text-[12px] text-muted-foreground">{row.text}</p>
                        </div>
                        {position > 0 && (
                          <Button size="sm" variant="ghost" disabled={busy} onClick={() => removeOne(group, row)} aria-label="Diesen Prompt löschen">
                            <Trash2 />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 flex justify-end">
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => merge(group)}>
                      {busy ? <Loader2 className="animate-spin" /> : null} Zusammenführen
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}