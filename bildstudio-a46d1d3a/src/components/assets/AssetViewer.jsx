import { useState } from "react";
import { Bookmark, House, ImagePlus, Layers, Sparkles, ToyBrick, Trash2 } from "lucide-react";
import PersonPicker from "@/components/assets/PersonPicker";
import SignedImage from "@/components/studio/SignedImage";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const KIND_LABEL = { upload: "Upload", result: "Ergebnis", environment: "Umfeld", toy: "Spielzeug", template: "Vorlage" };

// Das Bild in voller Größe, mit denselben Aktionen wie die Karte.
export default function AssetViewer({ asset, sets = [], onPersonChanged, onClose, onRename, onBase, onReference, onRef, onEnv, onToy, onPrompt, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const [name, setName] = useState(asset?.name ?? "");
  if (!asset) return null;
  const close = () => { setConfirming(false); onClose(); };
  const run = (action) => () => { close(); action(); };

  return (
    <Dialog open={Boolean(asset)} onOpenChange={(open) => !open && close()}>
      <DialogContent aria-describedby={undefined} className="max-h-[95dvh] max-w-3xl overflow-y-auto p-4 sm:p-6">
        <DialogTitle className="pr-8 text-base font-medium">
          {asset.name || KIND_LABEL[asset.kind] || "Bild"}
        </DialogTitle>
        <SignedImage image={{ file_uri: asset.file_url }} className="mx-auto max-h-[65dvh] min-h-40 w-auto max-w-full rounded-lg object-contain" />
        {/* Jedes Bild bekommt einen Namen, auch die schon vorhandenen. */}
        <div className="flex gap-1.5">
          <Input
            value={name}
            maxLength={60}
            placeholder="Name des Bildes, z. B. Linda · Ganzkörper"
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              onRename(name);
            }}
            className="h-9"
          />
          <Button variant="outline" size="sm" className="h-9" disabled={(asset.name ?? "") === name.trim()} onClick={() => onRename(name)}>
            Name speichern
          </Button>
        </div>
        <p className="text-[13px] text-muted-foreground">
          {asset.width} × {asset.height}
          {asset.resolution ? ` · ${asset.resolution}` : ""}
          {KIND_LABEL[asset.kind] ? ` · ${KIND_LABEL[asset.kind]}` : ""}
        </p>
        {/* Auch vorhandene Bilder lassen sich einer Person zuordnen. */}
        <PersonPicker assetId={asset.id} sets={sets} label="Wer ist auf dem Bild?" onChanged={onPersonChanged} />
        {/* Referenzfoto ja oder nein: nur markierte Bilder gehen bei der Erstellung mit. */}
        <Button
          className="h-11 w-full"
          variant={asset.ref ? "secondary" : "outline"}
          title="Umschalten: Referenzfoto für die Erstellung oder nur in der Bibliothek"
          onClick={() => onRef(asset, !asset.ref)}
        >
          <Bookmark /> {asset.ref ? "Referenzfoto ✓" : "Normales Foto"}
        </Button>
        {asset.prompt && (
          <p className="max-h-32 overflow-y-auto rounded-lg border bg-secondary/30 p-2.5 text-[12px] text-muted-foreground">{asset.prompt}</p>
        )}
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          <Button className="h-11" variant="secondary" onClick={run(onBase)}><ImagePlus /> Als Basis</Button>
          <Button className="h-11" variant="outline" onClick={run(onReference)}><Layers /> Als Referenz</Button>
          <Button className="h-11" variant="outline" onClick={run(onPrompt)}><Sparkles /> Prompt daraus</Button>
          <Button className="h-11" variant={asset.kind === "environment" ? "secondary" : "outline"} onClick={run(onEnv)}>
            <House /> {asset.kind === "environment" ? "Umfeld ✓" : "Als Umfeld"}
          </Button>
          <Button className="h-11" variant={asset.kind === "toy" ? "secondary" : "outline"} onClick={run(onToy)}>
            <ToyBrick /> {asset.kind === "toy" ? "Spielzeug ✓" : "Als Spielzeug"}
          </Button>
          <Button
            className="h-11"
            variant={confirming ? "destructive" : "outline"}
            onClick={() => (confirming ? run(onDelete)() : setConfirming(true))}
          >
            <Trash2 /> {confirming ? "Wirklich löschen?" : "Löschen"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}