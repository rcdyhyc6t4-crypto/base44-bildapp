import { ImagePlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadImage } from "@/lib/editorUtils";

// Ergebnis der Entfernung: ansehen, herunterladen, als neues Basisbild nehmen.
export default function RemoveResult({ result, busy, onNewBase }) {
  if (!result) {
    return (
      <p className="rounded-xl border bg-secondary/40 px-6 py-16 text-center text-sm text-muted-foreground">
        Markiere die Stelle, beantworte die drei Fragen, dann entsteht das neue Bild.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      <img src={result.image} alt="Ergebnis" className="mx-auto max-h-[70dvh] w-auto max-w-full rounded-xl border object-contain" />
      {result.saved && <p className="text-[12px] text-muted-foreground">In der Bibliothek gespeichert.</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        <Button className="h-11" onClick={() => downloadImage(result.image)}>Herunterladen</Button>
        <Button className="h-11" variant="outline" disabled={busy} onClick={onNewBase}>
          {busy ? <Loader2 className="animate-spin" /> : <ImagePlus />} Als neues Basisbild
        </Button>
      </div>
    </div>
  );
}