import ResultPersons from "@/components/assets/ResultPersons";
import { Button } from "@/components/ui/button";
import { downloadImage } from "@/lib/editorUtils";

const BADGES = {
  same: { label: "gleich", className: "bg-green-600 text-white" },
  unsure: { label: "unsicher", className: "bg-yellow-500 text-black" },
  different: { label: "anders", className: "bg-red-600 text-white" },
};

export default function SceneResult({ result, busy, onFace, onFluid, canFluid, onUseAsBase, onFix, locked, staleRefs }) {
  if (!result) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border bg-secondary/40 px-6 py-20 text-center text-sm text-muted-foreground">
        Hier erscheint dein Ergebnis.
      </div>
    );
  }
  // Nach einem Tausch zählt das alte Urteil nicht mehr: es gehört zu einem anderen Referenzbild.
  const badge = staleRefs ? null : BADGES[result.verdict];
  const kind = result.verdictKind ?? "Gesicht";
  const failed = result.verdictAnatomy === "fail";
  const failures = (result.findings ?? []).filter((finding) => finding.result === "fail");

  return (
    <div className="space-y-3">
      <img
        src={result.image}
        alt="Ergebnis"
        className={`mx-auto max-h-[70dvh] w-auto max-w-full rounded-xl border object-contain ${failed ? "border-2 border-destructive" : ""}`}
      />
      {/* Priorität: Identität zuerst, Anatomie danach, beides getrennt sichtbar. */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Block 1: das Du-Badge nur, wenn die Prüfung gelaufen ist. */}
        {result.verdictKindHim && result.verdictHim && BADGES[result.verdictHim] && (
          <span className={`rounded-full px-3 py-1 text-[13px] ${BADGES[result.verdictHim].className}`}>
            Du ({result.verdictKindHim}): {BADGES[result.verdictHim].label}
          </span>
        )}
        {staleRefs ? (
          <span className="rounded-full bg-muted px-3 py-1 text-[13px] text-muted-foreground">Gesicht: anderes Referenzbild</span>
        ) : badge ? (
          <span className={`rounded-full px-3 py-1 text-[13px] ${badge.className}`}>
            {kind} {badge.label}{typeof result.score === "number" ? ` · ${result.score}` : ""}
          </span>
        ) : (
          <span className="rounded-full bg-muted px-3 py-1 text-[13px] text-muted-foreground">Kein Gesichts-Check</span>
        )}
        {result.verdictAnatomy === "ok" && (
          <span className="rounded-full bg-green-600 px-3 py-1 text-[13px] text-white">Anatomie ok</span>
        )}
        {result.verdictAnatomy === "fail" && (
          <span className="rounded-full bg-red-600 px-3 py-1 text-[13px] text-white">Anatomie fehlgeschlagen</span>
        )}
        {result.verdictBackground === "ok" && (
          <span className="rounded-full bg-green-600 px-3 py-1 text-[13px] text-white">Hintergrund ok</span>
        )}
        {result.verdictBackground === "fail" && (
          <span className="rounded-full bg-red-600 px-3 py-1 text-[13px] text-white">Hintergrund weicht ab</span>
        )}
      </div>

      {failed && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-[13px]">
          <ul className="space-y-0.5">
            {failures.map((finding) => (
              <li key={finding.assertion}>{finding.assertion}: {finding.note || "kein Grund genannt"}</li>
            ))}
          </ul>
          {locked && <p className="mt-1">Harter Fehler: das Bild ist als Referenz gesperrt.</p>}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {result.verdict === "different" && !staleRefs && (
          <Button size="sm" variant="outline" disabled={busy} onClick={onFace}>Gesicht nachziehen</Button>
        )}
        {canFluid && (
          <Button size="sm" variant="outline" disabled={busy} onClick={onFluid}>Flüssigkeit nachsetzen</Button>
        )}
        {onFix && (
          <Button size="sm" variant={failed ? "default" : "outline"} disabled={busy} onClick={onFix}>Stelle nachbessern</Button>
        )}
        {onUseAsBase && (
          <Button size="sm" variant="outline" disabled={busy || locked} onClick={onUseAsBase}>Als Referenz</Button>
        )}
        <Button size="sm" variant="outline" onClick={() => downloadImage(result.image)}>Herunterladen</Button>
        {result.credits != null && <span className="text-[13px] text-muted-foreground">≈ {result.credits} Credits</span>}
      </div>

      {/* Wer ist auf dem Bild? Das Ergebnis lässt sich den Personen zuordnen. */}
      <ResultPersons assetId={result.assetId} />
    </div>
  );
}