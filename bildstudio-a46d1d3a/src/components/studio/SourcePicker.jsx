import { useState } from "react";
import { Images, Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import { Button } from "@/components/ui/button";
import { assetForEditor } from "@/lib/assets";
import { prepareImage } from "@/lib/prepareImage";
import { cn } from "@/lib/utils";

export default function SourcePicker({ label, max, sources, onChange, libraryKind }) {
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [picking, setPicking] = useState(false);

  const add = async (fileList) => {
    const files = [...fileList].filter((file) => file.type.startsWith("image/") || /\.hei[cf]$/i.test(file.name));
    if (!files.length) return;
    setBusy(true);
    try {
      const added = await Promise.all(files.slice(0, max).map(prepareImage));
      onChange((current) => (max === 1 ? added.slice(0, 1) : [...current, ...added].slice(0, max)));
    } catch {
      toast.error("Dieses Bild lässt sich nicht öffnen. Bitte JPG oder PNG nehmen.");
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
      const entry = { key: asset.id, url: source.dataUrl, dataUrl: source.dataUrl, width: source.width, height: source.height };
      onChange((current) => (max === 1 ? [entry] : [...current, entry].slice(0, max)));
    } catch {
      toast.error("Das Bild konnte nicht geladen werden.");
    } finally {
      setBusy(false);
    }
  };

  const drop = (event) => { event.preventDefault(); setDragging(false); add(event.dataTransfer.files); };

  return (
    <div>
      <p className="mb-1.5 flex justify-between text-[13px] text-muted-foreground"><span>{label}</span>{max > 1 && <span>bis {max}</span>}</p>
      {sources.length > 0 && (
        <div className={cn("mb-2 grid gap-2", max === 1 ? "grid-cols-1" : "grid-cols-3")}>
          {sources.map((source) => (
            <div key={source.key} className="relative overflow-hidden rounded-lg border">
              <img src={source.url} alt="Ausgewähltes Bild" className={cn("checkerboard w-full", max === 1 ? "max-h-64 object-contain" : "aspect-square object-cover")}
                onLoad={({ currentTarget: img }) => !source.width && onChange((current) => current.map((s) => (s.key === source.key ? { ...s, width: img.naturalWidth, height: img.naturalHeight } : s)))} />
              <button type="button" aria-label="Bild entfernen" onClick={() => onChange((current) => current.filter((s) => s.key !== source.key))}
                className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-foreground/70 text-background"><X className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
      {sources.length < max && (
        <label onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop}
          className={cn("flex h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-[13px] text-muted-foreground hover:border-primary focus-within:border-primary", dragging && "border-primary bg-secondary")}>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-primary">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}</span>
          Bild auswählen
          <input type="file" accept="image/*" multiple={max > 1} className="sr-only" onChange={(event) => { add(event.target.files); event.target.value = ""; }} />
        </label>
      )}
      <Button type="button" size="sm" variant="outline" className="mt-2" disabled={busy} onClick={() => setPicking(true)}>
        <Images /> Aus Bibliothek
      </Button>
      {picking && <AssetPickDialog kind={libraryKind} onClose={() => setPicking(false)} onPick={takeFromLibrary} />}
    </div>
  );
}