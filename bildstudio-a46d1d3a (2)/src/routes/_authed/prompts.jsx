import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Loader2, Plus, Scissors, ShieldCheck, Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import DuplicateFinder from "@/components/prompts/DuplicateFinder";
import SnippetCard from "@/components/prompts/SnippetCard";
import SnippetEditorDialog from "@/components/prompts/SnippetEditorDialog";
import SnippetImportDialog from "@/components/prompts/SnippetImportDialog";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { stashPrompt } from "@/lib/assets";
import { localFix, splitParts } from "@/lib/promptRules";
import { checkPrompts } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

// Der Negativ-Teil reist mit, damit der Checker ihn mitprüft.
const fullPrompt = (snippet) => (snippet.negative ? `${snippet.text} Negative: ${snippet.negative}` : snippet.text);

export const Route = createFileRoute("/_authed/prompts")({
  head: () => ({ meta: [{ title: "Prompt-Bibliothek – Bildstudio" }] }),
  component: PromptsPage,
});

function PromptsPage() {
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("all");
  const [model, setModel] = useState("all");
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [findingDuplicates, setFindingDuplicates] = useState(false);
  // Fortschritt der Sammelprüfung: null, solange sie nicht läuft.
  const [progress, setProgress] = useState(null);
  const [splitting, setSplitting] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isPending } = useQuery({
    queryKey: ["snippets"],
    queryFn: () => base44.entities.PromptSnippet.list({ sort: "-created_date", limit: 200 }),
  });
  const all = data?.items ?? [];
  const tags = [...new Set(all.flatMap((snippet) => snippet.tags ?? []))];
  const term = search.trim().toLowerCase();
  const items = all.filter((snippet) => (!term || `${snippet.title} ${snippet.text} ${snippet.negative ?? ""}`.toLowerCase().includes(term))
    && (tag === "all" || (snippet.tags ?? []).includes(tag))
    && (model === "all" || snippet.target_model === model));

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["snippets"] });

  const load = async (snippet) => {
    try {
      await base44.entities.PromptSnippet.update(snippet.id, { usage_count: (snippet.usage_count ?? 0) + 1 });
      await refresh();
      // Positiv und Negativ getrennt in den Editor: dort stehen beide Felder.
      const parts = splitParts(snippet.text);
      stashPrompt({
        text: parts.positive || snippet.text,
        negative: snippet.negative || parts.negative,
        model: snippet.target_model,
      });
      navigate({ to: "/bearbeiten" });
    } catch {
      toast.error("Der Prompt konnte nicht geladen werden. Bitte nochmal versuchen.");
    }
  };

  const duplicate = async (snippet) => {
    try {
      await base44.entities.PromptSnippet.create({
        title: `${snippet.title} (Kopie)`,
        text: snippet.text,
        negative: snippet.negative ?? "",
        target_model: snippet.target_model,
        tags: snippet.tags ?? [],
        is_favorite: false,
        usage_count: 0,
      });
      await refresh();
    } catch {
      toast.error("Duplizieren hat nicht geklappt. Bitte nochmal versuchen.");
    }
  };

  const favorite = async (snippet) => {
    await base44.entities.PromptSnippet.update(snippet.id, { is_favorite: !snippet.is_favorite });
    refresh();
  };

  const remove = async (snippet) => {
    await base44.entities.PromptSnippet.delete(snippet.id);
    refresh();
  };

  // Jeder gespeicherte Prompt wird gegen die Vorgaben geprüft und gleich korrigiert.
  // Antwortet das Modell nicht, gilt die lokale Korrektur: kein Prompt bleibt ungeprüft.
  const checkAll = async () => {
    const list = all.filter((snippet) => snippet.text);
    if (!list.length) return;
    setProgress({ done: 0, total: list.length });
    let local = 0;
    for (let start = 0; start < list.length; start += 5) {
      const slice = list.slice(start, start + 5);
      const result = await checkPrompts({
        data: { model: slice[0].target_model || DEFAULT_EDIT_MODEL, aspect: "auto", prompts: slice.map(fullPrompt) },
      }).catch(() => null);
      // Zu viele Anfragen: hier aufhören, statt weiter dagegen zu laufen.
      if (result?.error && /rate|limit|429/i.test(result.error)) {
        toast.error("Zu viele Anfragen in kurzer Zeit. Bitte eine Minute warten und weiter prüfen.");
        break;
      }
      const hits = result?.error ? [] : (result?.items ?? []);
      if (!hits.length) local += slice.length;
      // Eine Sammeländerung statt fünf einzelner Aufrufe.
      await base44.entities.PromptSnippet.bulkUpdate(slice.map((snippet, index) => {
        const ready = hits[index] ?? localFix(fullPrompt(snippet), { limit: 1500 });
        // Positiv und Negativ getrennt zurückschreiben.
        const parts = splitParts(ready.prompt);
        return {
          id: snippet.id,
          text: parts.positive,
          negative: ready.negative || parts.negative,
          title: (ready.title || snippet.title || "").slice(0, 60),
          // Schlagwörter entstehen bei der Prüfung mit.
          tags: (ready.tags ?? []).length ? ready.tags : (snippet.tags ?? []),
          target_model: snippet.target_model || DEFAULT_EDIT_MODEL,
        };
      })).catch(() => null);
      setProgress({ done: Math.min(start + 5, list.length), total: list.length });
    }
    setProgress(null);
    await refresh();
    toast.success(local
      ? `${list.length - local} Prompts geprüft, ${local} nur nach den Grundregeln.`
      : `${list.length} Prompts geprüft.`);
  };

  // Vorhandene Prompts: Positiv und Negativ auseinandernehmen.
  const splitAll = async () => {
    const list = all.filter((snippet) => snippet.text);
    if (!list.length) return;
    setSplitting(true);
    try {
      for (let start = 0; start < list.length; start += 50) {
        const slice = list.slice(start, start + 50);
        await base44.entities.PromptSnippet.bulkUpdate(slice.map((snippet) => {
          const parts = splitParts(fullPrompt(snippet));
          return { id: snippet.id, text: parts.positive, negative: parts.negative };
        }));
      }
      await refresh();
      toast.success("Positiv und Negativ getrennt.");
    } catch {
      toast.error("Aufteilen hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setSplitting(false);
    }
  };

  return (
    <div className="px-4 pb-8 md:h-full md:overflow-y-auto md:px-5">
      <div className="flex h-16 items-center gap-3">
        <h1 className="text-xl md:text-2xl">Prompt-Bibliothek</h1>
        {isPending && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
        <div className="ml-auto flex items-center gap-2">
          {progress && <span className="text-[12px] text-muted-foreground">{progress.done} / {progress.total} geprüft</span>}
          <Button size="sm" variant="outline" disabled={Boolean(progress) || !all.length} onClick={checkAll}>
            {progress ? <Loader2 className="animate-spin" /> : <ShieldCheck />} Alle prüfen
          </Button>
          <Button size="sm" variant="outline" disabled={splitting || !all.length} onClick={splitAll}>
            {splitting ? <Loader2 className="animate-spin" /> : <Scissors />} Positiv/Negativ trennen
          </Button>
          <Button size="sm" variant="outline" disabled={!all.length} onClick={() => setFindingDuplicates(true)}><Copy /> Doppelte finden</Button>
          <Button size="sm" variant="outline" onClick={() => setImporting(true)}><Upload /> Mehrere importieren</Button>
          <Button size="sm" onClick={() => setCreating(true)}><Plus /> Neuer Prompt</Button>
        </div>
      </div>
      <div className="mb-2 grid gap-2 md:grid-cols-[2fr_1fr]">
        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Titel oder Text suchen" className="h-11 md:h-9" />
        <OptionSelect label="Modell" value={model} onChange={setModel} options={[["all", "Alle Modelle"], ...VENICE_EDIT_MODEL_OPTIONS]} />
      </div>

      {/* Schlagwörter zum Antippen: das findet einen Prompt am schnellsten. */}
      {tags.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          <span className="text-[13px] text-muted-foreground">Tags</span>
          <Button size="sm" variant={tag === "all" ? "secondary" : "outline"} onClick={() => setTag("all")}>Alle</Button>
          {tags.map((entry) => (
            <Button
              key={entry}
              size="sm"
              variant={tag === entry ? "secondary" : "outline"}
              onClick={() => setTag(tag === entry ? "all" : entry)}
            >
              {entry}
            </Button>
          ))}
        </div>
      )}
      {!tags.length && <div className="mb-4" />}

      {!isPending && !items.length ? (
        <p className="rounded-xl border bg-secondary/40 px-6 py-16 text-center text-sm text-muted-foreground">Hier erscheinen deine gespeicherten Prompts.</p>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {items.map((snippet) => (
            <SnippetCard
              key={snippet.id}
              snippet={snippet}
              onLoad={() => load(snippet)}
              onDuplicate={() => duplicate(snippet)}
              onFavorite={() => favorite(snippet)}
              onDelete={() => remove(snippet)}
            />
          ))}
        </div>
      )}

      {creating && <SnippetEditorDialog onClose={() => setCreating(false)} />}
      {importing && <SnippetImportDialog onClose={() => setImporting(false)} />}
      {findingDuplicates && <DuplicateFinder items={all} onClose={() => setFindingDuplicates(false)} />}
    </div>
  );
}