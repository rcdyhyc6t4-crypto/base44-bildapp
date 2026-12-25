import { Button } from "@/components/ui/button";
import { downloadImage } from "@/lib/editorUtils";

// N12–N14: im Hintergrundmodus zählen nur Hintergrund und Person.
export default function BackgroundResult({ result, busy, onRetryShorter, onUseAsBase, fails }) {
  if (!result) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border bg-secondary/40 px-6 py-20 text-center text-sm text-muted-foreground">
        Hier erscheint dein Ergebnis.
      </div>
    );
  }
  const altered = result.verdictSubject === "fail";

  return (
    <div className="space-y-3">
      <img
        src={result.image}
        alt="Ergebnis"
        className={`mx-auto max-h-[70dvh] w-auto max-w-full rounded-xl border object-contain ${altered ? "border-2 border-destructive" : ""}`}
      />
      <div className="flex flex-wrap items-center gap-2">
        {result.verdictBackground === "ok" && (
          <span className="rounded-full bg-green-600 px-3 py-1 text-[13px] text-white">Hintergrund getauscht</span>
        )}
        {result.verdictBackground === "fail" && (
          <span className="rounded-full bg-red-600 px-3 py-1 text-[13px] text-white">Hintergrund unverändert</span>
        )}
        {altered && <span className="rounded-full bg-red-600 px-3 py-1 text-[13px] text-white">sie wurde verändert</span>}
        {result.verdictSubject === "ok" && (
          <span className="rounded-full bg-green-600 px-3 py-1 text-[13px] text-white">sie ist unverändert</span>
        )}
      </div>

      {altered && fails >= 2 && (
        <p className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-3 text-[13px]">
          Zweimal verändert: Modell wechseln oder Umfeldbild ändern.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant={altered ? "default" : "outline"} disabled={busy} onClick={onRetryShorter}>Erneut, kürzer</Button>
        {onUseAsBase && (
          <Button size="sm" variant="outline" disabled={busy} onClick={onUseAsBase}>Als Basisbild</Button>
        )}
        <Button size="sm" variant="outline" onClick={() => downloadImage(result.image)}>Herunterladen</Button>
        {result.credits != null && <span className="text-[13px] text-muted-foreground">≈ {result.credits} Credits</span>}
      </div>
    </div>
  );
}