import { Folder, Images, Upload, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import SignedImage from "@/components/studio/SignedImage";
import { Button } from "@/components/ui/button";
import { uploadFile } from "@/lib/assets";

const MAX_REFS = 3;

function Thumb({ asset, disabled, onRemove }) {
  return (
    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 border-emerald-600">
      <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="h-full w-full object-cover" />
      {asset.kind === "result" && (
        <span className="absolute left-1 top-1 rounded bg-primary px-1 text-[10px] text-primary-foreground">Ergebnis</span>
      )}
      {onRemove && (
        <button
          type="button"
          aria-label="Referenz entfernen"
          title="Nur die Marke entfernen, das Bild bleibt im Ordner"
          disabled={disabled}
          onClick={onRemove}
          className="absolute right-1 top-1 rounded-full bg-background/90 p-0.5 text-foreground"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}

// Zwei getrennte Reihen. Hier stehen ausschließlich markierte Referenzfotos,
// alles andere einer Person liegt in ihrem Ordner unter Referenzen.
export default function ReferenceRows({ her = [], him, himFace, recent = [], onPick, onRecent, onUpload, onRemove, disabled, showHim, minRefs = 2 }) {
  const [busy, setBusy] = useState(false);
  const full = her.length >= MAX_REFS;

  const upload = async (row, files) => {
    const file = [...(files ?? [])].find((entry) => entry.type.startsWith("image/"));
    if (!file) return;
    setBusy(true);
    try {
      const asset = await uploadFile(file);
      onRecent(row, asset);
    } catch {
      toast.error("Der Upload hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[13px] text-muted-foreground">Referenzfotos Sie · nur markierte ({her.length}/{minRefs} Pflicht)</p>
          <div className="flex gap-1.5">
            <label className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[13px] ${disabled || busy || full ? "opacity-50" : "cursor-pointer hover:border-primary"}`}>
              <Upload className="h-3.5 w-3.5" /> Hochladen
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={disabled || busy || full}
                onChange={(event) => { upload("her", event.target.files); event.target.value = ""; }}
              />
            </label>
            <Button type="button" size="sm" variant="outline" disabled={disabled || busy || full} onClick={() => onPick("her")}>
              <Images /> Aus Bibliothek
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap items-start gap-1.5">
          {her.map((asset) => (
            <Thumb key={asset.id} asset={asset} disabled={disabled} onRemove={() => onRemove(asset.id)} />
          ))}
          {!her.length && (
            <p className="py-4 text-[12px] text-muted-foreground">Noch kein Referenzfoto gewählt.</p>
          )}
        </div>
        <p className="text-[12px] text-muted-foreground">
          Was du hier nimmst, wird als Referenzfoto markiert und geht bei jeder Erstellung mit. Alle anderen Bilder der
          Person liegen im Ordner unter Referenzen und ändern an dieser Auswahl nichts.{" "}
          {minRefs > 1 ? "Zwei Bilder sind Pflicht, solange ihr Gesicht im Bild ist." : "Ein Bild genügt in dieser Szene."}
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[12px] text-muted-foreground"><Folder className="h-3 w-3" /> Zuletzt verwendet</span>
          {recent.filter((entry) => entry && !her.some((ref) => ref.id === entry.id)).slice(0, 8).map((entry) => (
            <button
              key={entry.id}
              type="button"
              title="Als Referenzfoto übernehmen"
              disabled={disabled || full}
              onClick={() => onRecent("her", entry)}
              className="h-12 w-12 overflow-hidden rounded-md border hover:border-primary disabled:opacity-40"
            >
              <SignedImage image={{ file_uri: entry.thumbnail_url || entry.file_url }} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {showHim && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] text-muted-foreground">Referenzfotos Du · nur markierte</p>
            <div className="flex gap-1.5">
              <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-[13px] hover:border-primary">
                <Upload className="h-3.5 w-3.5" /> Hochladen
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={disabled || busy}
                  onChange={(event) => { upload("him", event.target.files); event.target.value = ""; }}
                />
              </label>
            </div>
          </div>
          <div className="flex flex-wrap items-start gap-1.5">
            {him ? <Thumb asset={him} disabled={disabled} onRemove={() => onRemove("him")} /> : (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onPick("him")}
                className="inline-flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-[11px] text-muted-foreground hover:border-primary disabled:opacity-40"
              >
                <Images className="h-4 w-4" />
                Ganzkörper
              </button>
            )}
            {himFace ? <Thumb asset={himFace} disabled={disabled} onRemove={() => onRemove("himFace")} /> : (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onPick("himFace")}
                className="inline-flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-[11px] text-muted-foreground hover:border-primary disabled:opacity-40"
              >
                <Images className="h-4 w-4" />
                Gesicht
              </button>
            )}
            <label className={`inline-flex h-8 items-center gap-1.5 self-center rounded-md border px-2.5 text-[13px] ${disabled || busy ? "opacity-50" : "cursor-pointer hover:border-primary"}`}>
              <Upload className="h-3.5 w-3.5" /> Gesicht hochladen
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={disabled || busy}
                onChange={(event) => { upload("himFace", event.target.files); event.target.value = ""; }}
              />
            </label>
          </div>
          <p className="text-[12px] text-muted-foreground">
            Beide bleiben verankert, bis du sie hier änderst. Das Gesichtsbild hilft nur, wenn dein Gesicht erkennbar sein soll.
          </p>
        </div>
      )}

      <p className="text-[12px] text-muted-foreground">
        Die Auswahl bei Sie bleibt verankert und wird beim nächsten Öffnen wieder gesetzt. Mehr Bilder einer Person legst du
        unter Referenzen in ihrem Ordner ab und markierst sie dort.
      </p>
    </div>
  );
}