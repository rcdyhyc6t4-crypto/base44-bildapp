import { Download, ImagePlus, Images, ScanFace } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadImage } from "@/lib/editorUtils";

export default function ResultView({ result, busy, onNewBase, onFace }) {
  if (!result) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border bg-secondary/40 px-6 py-20 text-center text-sm text-muted-foreground">
        <Images className="h-8 w-8 text-primary" /> Hier erscheint dein Ergebnis.
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <img src={result.image} alt="Ergebnis" className="checkerboard mx-auto max-h-[70dvh] w-auto max-w-full rounded-xl border object-contain" />
      <div className="grid gap-2 sm:grid-cols-3">
        <Button className="h-11" onClick={() => downloadImage(result.image)}><Download /> Herunterladen</Button>
        <Button className="h-11" variant="outline" disabled={busy} onClick={onNewBase}><ImagePlus /> Als neues Basisbild</Button>
        <Button className="h-11" variant="outline" disabled={busy} onClick={onFace}><ScanFace /> Gesicht nachziehen</Button>
      </div>
    </div>
  );
}