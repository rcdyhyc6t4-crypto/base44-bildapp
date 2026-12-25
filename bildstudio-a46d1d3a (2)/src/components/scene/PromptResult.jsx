import ResultPersons from "@/components/assets/ResultPersons";
import { Button } from "@/components/ui/button";
import { downloadImage } from "@/lib/editorUtils";

const BADGES = {
  same: { label: "gleich", className: "bg-green-600 text-white" },
  unsure: { label: "unsicher", className: "bg-yellow-500 text-black" },
  different: { label: "anders", className: "bg-red-600 text-white" },
};

// Ergebnis des Prompt-Flows mit derselben Prüfung wie im Szenenaufbau.
export default function PromptResult({ result, checking, credits }) {
  if (!result) {
    return (
      <p className="rounded-xl border bg-secondary/40 px-6 py-16 text-center text-sm text-muted-foreground">
        Prompt wählen, Personen zuordnen und senden: das Bild erscheint hier.
      </p>
    );
  }
  const failed = result.verdict_anatomy === "fail";
  const badge = BADGES[result.verdict];
  return (
    <div className="space-y-3">
      <img
        src={result.image}
        alt="Ergebnis"
        className={`mx-auto max-h-[70dvh] w-auto max-w-full rounded-xl border object-contain ${failed ? "border-2 border-destructive" : ""}`}
      />
      <div className="flex flex-wrap items-center gap-2">
        {checking && <span className="rounded-full bg-muted px-3 py-1 text-[13px] text-muted-foreground">Prüfung läuft …</span>}
        {!checking && badge && (
          <span className={`rounded-full px-3 py-1 text-[13px] ${badge.className}`}>
            {result.verdictKind ?? "Gesicht"} {badge.label}{typeof result.score === "number" ? ` · ${result.score}` : ""}
          </span>
        )}
        {!checking && !badge && (
          <span className="rounded-full bg-muted px-3 py-1 text-[13px] text-muted-foreground">Kein Gesichts-Check</span>
        )}
        {result.verdict_anatomy === "ok" && (
          <span className="rounded-full bg-green-600 px-3 py-1 text-[13px] text-white">Anatomie ok</span>
        )}
        {failed && (
          <span className="rounded-full bg-red-600 px-3 py-1 text-[13px] text-white">Anatomie fehlgeschlagen</span>
        )}
      </div>

      {failed && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-[13px]">
          <ul className="space-y-0.5">
            {(result.findings ?? []).map((finding) => (
              <li key={finding.assertion}>{finding.assertion}: {finding.note || "kein Grund genannt"}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => downloadImage(result.image)}>Herunterladen</Button>
        {credits != null && <span className="text-[13px] text-muted-foreground">≈ {credits} Credits</span>}
      </div>

      {/* Wer ist auf dem Bild? Das Ergebnis lässt sich den Personen zuordnen. */}
      <ResultPersons assetId={result.assetId} />
    </div>
  );
}