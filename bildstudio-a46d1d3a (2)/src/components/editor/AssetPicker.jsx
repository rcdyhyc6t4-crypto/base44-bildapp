import { useState } from "react";
import { Images, Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import { Button } from "@/components/ui/button";
import { assetForEditor, uploadFile } from "@/lib/assets";

// Upload field: every picture becomes a private ImageAsset with a 400 px thumbnail.
// onLibrary: der Slot öffnet die Bibliothek selbst, dann gibt es hier nur einen Knopf.
export default function AssetPicker({ label, max, value, onChange, hint, onLibrary }) {
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);

  const add = async (fileList) => {
    const files = [...fileList].filter((file) => file.type.startsWith("image/"));
    const room = Math.max(0, max - value.length);
    if (!files.length || !room) return;
    setBusy(true);
    try {
      const uploaded = [];
      for (const file of files.slice(0, room)) uploaded.push(await uploadFile(file));
      onChange([...value, ...uploaded].slice(0, max));
    } catch {
      toast.error("Das Bild konnte nicht hochgeladen werden. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  // Already uploaded pictures come straight out of the library.
  const takeFromLibrary = async (asset) => {
    setPicking(false);
    setBusy(true);
    try {
      const source = await assetForEditor(asset);
      onChange([...value, source].slice(0, max));
    } catch {
      toast.error("Das Bild konnte nicht geladen werden.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="mb-1.5 text-[13px] text-muted-foreground">{label}</p>
      {value.length > 0 && (
        <div className="mb-2 grid grid-cols-3 gap-2">
          {value.map((item) => (
            <div key={item.id} className="relative overflow-hidden rounded-lg border">
              <img src={item.preview} alt="" className="aspect-square w-full object-cover" />
              <button
                type="button"
                aria-label="Bild entfernen"
                onClick={() => onChange(value.filter((entry) => entry.id !== item.id))}
                className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-foreground/70 text-background"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
      {value.length < max && (
        <label className="flex h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-[13px] text-muted-foreground hover:border-primary">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-primary">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          </span>
          Bild auswählen
          <input
            type="file"
            accept="image/*"
            multiple={max > 1}
            className="sr-only"
            disabled={busy}
            onChange={(event) => { add(event.target.files); event.target.value = ""; }}
          />
        </label>
      )}
      <Button type="button" size="sm" variant="outline" className="mt-2" disabled={busy || value.length >= max} onClick={() => (onLibrary ? onLibrary() : setPicking(true))}>
        <Images /> Aus Bibliothek
      </Button>
      {hint && <p className="mt-1.5 text-[13px] text-muted-foreground">{hint}</p>}
      {picking && !onLibrary && <AssetPickDialog onClose={() => setPicking(false)} onPick={takeFromLibrary} />}
    </div>
  );
}