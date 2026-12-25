import { useState } from "react";
import { Images, Upload, X } from "lucide-react";
import { toast } from "sonner";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import SignedImage from "@/components/studio/SignedImage";
import { uploadFile } from "@/lib/assets";

const MAX = 4;

function Row({ label, hint, items, disabled, onUpload, onLibrary, onRemove }) {
  const full = items.length >= MAX;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] text-muted-foreground">{label}</p>
        <div className="flex gap-1.5">
          <label className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[13px] ${disabled || full ? "opacity-50" : "cursor-pointer hover:border-primary"}`}>
            <Upload className="h-3.5 w-3.5" /> Hochladen
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              disabled={disabled || full}
              onChange={(event) => { onUpload(event.target.files); event.target.value = ""; }}
            />
          </label>
          <button
            type="button"
            disabled={disabled || full}
            onClick={onLibrary}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[13px] hover:border-primary disabled:opacity-50"
          >
            <Images className="h-3.5 w-3.5" /> Aus Bibliothek
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-start gap-1.5">
        {items.map((asset) => (
          <div key={asset.id} className="relative h-20 w-20 overflow-hidden rounded-lg border">
            <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="h-full w-full object-cover" />
            <button
              type="button"
              aria-label="Bild entfernen"
              disabled={disabled}
              onClick={() => onRemove(asset.id)}
              className="absolute right-1 top-1 rounded-full bg-background/90 p-0.5"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        {!items.length && <p className="py-6 text-[12px] text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}

// Zwei Reihen: Körperbilder als Vorlage für den Körper, Gesichtsbilder für das Gesicht.
export default function ReferenceUploads({ bodies, faces, onBodies, onFaces, disabled }) {
  const [picking, setPicking] = useState(null);
  const [busy, setBusy] = useState(false);

  const upload = async (row, files) => {
    const list = [...(files ?? [])].filter((file) => file.type.startsWith("image/"));
    if (!list.length) return;
    setBusy(true);
    try {
      for (const file of list) {
        const asset = await uploadFile(file);
        const add = row === "body" ? onBodies : onFaces;
        add((current) => [...current, asset].slice(0, MAX));
      }
    } catch {
      toast.error("Der Upload hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  const add = (asset) => {
    const target = picking === "body" ? onBodies : onFaces;
    target((current) => (current.some((entry) => entry.id === asset.id) ? current : [...current, asset].slice(0, MAX)));
    setPicking(null);
  };

  const remove = (row, id) => {
    const target = row === "body" ? onBodies : onFaces;
    target((current) => current.filter((entry) => entry.id !== id));
  };

  return (
    <div className="space-y-4">
      <Row
        label="Körperbilder"
        hint="Ein oder mehrere Ganzkörper- oder Teilkörperbilder."
        items={bodies}
        disabled={disabled || busy}
        onUpload={(files) => upload("body", files)}
        onLibrary={() => setPicking("body")}
        onRemove={(id) => remove("body", id)}
      />
      <Row
        label="Gesichtsbilder"
        hint="Eine oder mehrere Nahaufnahmen des Gesichts."
        items={faces}
        disabled={disabled || busy}
        onUpload={(files) => upload("face", files)}
        onLibrary={() => setPicking("face")}
        onRemove={(id) => remove("face", id)}
      />
      {picking && (
        <AssetPickDialog
          title={picking === "body" ? "Körperbild aus Bibliothek" : "Gesichtsbild aus Bibliothek"}
          only={["upload", "result"]}
          onClose={() => setPicking(null)}
          onPick={add}
        />
      )}
    </div>
  );
}