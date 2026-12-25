import { Bookmark, ImagePlus, Loader2, UserPlus } from "lucide-react";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ASPECTS } from "@/lib/promptRules";

const ASPECT_OPTIONS = [["auto", "Automatisch"], ...ASPECTS.map((token) => [token, token])];

// Ein geprüfter Prompt: Bezeichnung, Befunde, korrigierter Text, Format und der Lauf daraus.
export default function PromptCard({ item, index, hard, canGenerate, busy, onPrompt, onTitle, onAspect, onGenerate, onSave, onPerson }) {
  const chars = item.prompt.length;
  return (
    <div className="space-y-2 rounded-xl border p-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-[14px] font-medium">Prompt {index + 1}</p>
        {item.status === "checking" && (
          <span className="flex items-center gap-1 text-[12px] text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> wird geprüft</span>
        )}
        <span className={`ml-auto text-[12px] ${chars > hard ? "text-destructive" : "text-muted-foreground"}`}>
          {chars} / {hard}
        </span>
      </div>

      <Input
        value={item.title ?? ""}
        maxLength={60}
        placeholder="Bezeichnung für die Bibliothek"
        onChange={(event) => onTitle(event.target.value)}
        className="h-9"
      />
      {(item.tags ?? []).length > 0 && (
        <div className="flex flex-wrap gap-1">
          {item.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">{tag}</span>
          ))}
        </div>
      )}

      {/* Spielzeuge landen automatisch in der Bibliothek, Personen lassen sich anlegen. */}
      {((item.toys ?? []).length > 0 || (item.persons ?? []).length > 0) && (
        <div className="space-y-1.5 rounded-lg border bg-secondary/30 p-2">
          {(item.toys ?? []).map((toy) => (
            <p key={toy.name} className="text-[12px]">
              Spielzeug <span className="font-medium">{toy.name}</span>
              {toy.error ? ` – ${toy.error}` : toy.created ? " – neu in der Bibliothek" : toy.catalog ? " – im Katalog" : " – schon vorhanden"}
            </p>
          ))}
          {(item.persons ?? []).map((person) => (
            <div key={person.name} className="flex flex-wrap items-center gap-2">
              <span className="text-[12px]">Weitere Person: <span className="font-medium">{person.name}</span></span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-7"
                disabled={person.busy || person.done}
                onClick={() => onPerson(person)}
              >
                {person.busy ? <Loader2 className="animate-spin" /> : <UserPlus />}
                {person.done ? "Angelegt" : "Person anlegen"}
              </Button>
            </div>
          ))}
        </div>
      )}

      {item.problems.length > 0 && (
        <ul className="space-y-0.5 rounded-lg border border-amber-500/40 bg-amber-500/5 p-2 text-[12px]">
          {item.problems.map((problem) => <li key={problem}>{problem}</li>)}
        </ul>
      )}

      <Textarea
        value={item.prompt}
        onChange={(event) => onPrompt(event.target.value)}
        rows={5}
        className="font-mono text-[12px]"
        disabled={item.status === "checking"}
      />

      <div className="flex flex-wrap items-end gap-2">
        <div className="w-32">
          <OptionSelect label="Format" value={item.aspect || "auto"} onChange={onAspect} options={ASPECT_OPTIONS} />
        </div>
        <Button
          type="button"
          size="sm"
          className="h-9"
          disabled={busy || !canGenerate || !item.prompt.trim() || chars > hard}
          onClick={onGenerate}
        >
          {busy ? <Loader2 className="animate-spin" /> : <ImagePlus />} Bild erstellen
        </Button>
        <Button type="button" size="sm" variant="outline" className="h-9" disabled={item.saving || item.saved || !item.prompt.trim()} onClick={onSave}>
          {item.saving ? <Loader2 className="animate-spin" /> : <Bookmark />}
          {item.saved ? "In der Bibliothek" : "In Prompt-Bibliothek speichern"}
        </Button>
        {item.assetId && <span className="text-[12px] text-green-700">Bild in der Bibliothek gespeichert</span>}
      </div>

      {item.error && <p className="rounded-lg border border-destructive/40 bg-destructive/5 p-2 text-[12px]">{item.error}</p>}
      {item.image && <img src={item.image} alt={`Ergebnis ${index + 1}`} className="max-h-96 w-auto rounded-lg border" />}
    </div>
  );
}