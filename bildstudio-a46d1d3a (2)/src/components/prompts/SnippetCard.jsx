import { Copy, Heart, PencilLine, Trash2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { personsNeeded } from "@/lib/contactRules";
import { splitParts } from "@/lib/promptRules";

export default function SnippetCard({ snippet, onLoad, onDuplicate, onFavorite, onDelete }) {
  // Jeder Prompt sagt selbst, ob eine oder zwei Personen gebraucht werden.
  const persons = personsNeeded(snippet.text);
  // Ältere Einträge tragen den Negativ-Teil noch im Text.
  const parts = splitParts(snippet.text);
  const negative = (snippet.negative || parts.negative || "").trim();
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold">
            {snippet.is_favorite ? <Heart className="h-4 w-4 shrink-0 fill-current text-primary" /> : null}
            <span className="truncate">{snippet.title}</span>
          </p>
          <p className="mt-1 line-clamp-3 text-[13px] text-muted-foreground">{parts.positive || snippet.text}</p>
          {negative ? (
            <p className="mt-1 line-clamp-2 text-[12px] text-muted-foreground"><span className="font-medium">Negativ:</span> {negative}</p>
          ) : null}
        </div>
        <span className="shrink-0 rounded-full bg-secondary px-2 py-1 text-[13px] text-primary">{snippet.usage_count ?? 0}×</span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <Badge variant="secondary"><Users className="mr-1 h-3 w-3" />{persons.count === 2 ? "2 Personen" : "1 Person"}</Badge>
        {snippet.target_model ? <Badge variant="secondary">{snippet.target_model}</Badge> : null}
        {(snippet.tags ?? []).map((tag) => <Badge key={tag} variant="outline">{tag}</Badge>)}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={onLoad}><PencilLine /> In Editor laden</Button>
        <Button size="sm" variant="outline" onClick={onDuplicate}><Copy /> Duplizieren</Button>
        <Button size="sm" variant="outline" onClick={onFavorite}><Heart /> Favorit</Button>
        <Button size="sm" variant="ghost" onClick={onDelete}><Trash2 /> Löschen</Button>
      </div>
    </div>
  );
}