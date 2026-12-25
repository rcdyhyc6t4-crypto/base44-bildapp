import { useState } from "react";
import { Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import SignedImage from "@/components/studio/SignedImage";
import { uploadFile } from "@/lib/assets";

// Ein Bild je Ansicht: hochladen oder aus der Bibliothek wählen.
export default function ToyImageSlot({ label, asset, onAsset, onLibrary, onGenerate, generating = false }) {
  const [busy, setBusy] = useState(false);

  const upload = async (fileList) => {
    const file = [...fileList].find((entry) => entry.type.startsWith("image/"));
    if (!file) return;
    setBusy(true);
    try {
      onAsset(await uploadFile(file, "toy"));
    } catch {
      toast.error("Der Upload hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="mb-1 text-[12px] text-muted-foreground">{label}</p>
      <div className="flex items-center gap-1.5">
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md border bg-muted/40">
          {asset ? (
            <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="h-full w-full object-cover" />
          ) : null}
        </div>
        <div className="flex flex-wrap gap-1">
          <label className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border px-2 text-[12px] hover:bg-secondary">
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Hochladen
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={busy}
              onChange={(event) => { upload(event.target.files); event.target.value = ""; }}
            />
          </label>
          <button type="button" onClick={onLibrary} className="h-8 rounded-md border px-2 text-[12px] hover:bg-secondary">
            Aus Bibliothek
          </button>
          {onGenerate && !asset && (
            <button
              type="button"
              disabled={generating}
              onClick={onGenerate}
              className="h-8 rounded-md border px-2 text-[12px] hover:bg-secondary disabled:opacity-50"
            >
              {generating ? "Wird erzeugt …" : "Erzeugen"}
            </button>
          )}
          {asset && (
            <button type="button" onClick={() => onAsset(null)} aria-label="Bild entfernen" className="h-8 rounded-md border px-2 text-[12px] hover:bg-secondary">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}