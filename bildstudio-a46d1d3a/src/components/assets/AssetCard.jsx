import { House, ImagePlus, Layers, Sparkles, ToyBrick, Trash2 } from "lucide-react";
import SignedImage from "@/components/studio/SignedImage";
import { Button } from "@/components/ui/button";

export default function AssetCard({ asset, onOpen, onBase, onReference, onEnv, onToy, onPrompt, onDelete }) {
  const isEnv = asset.kind === "environment";
  const isToy = asset.kind === "toy";
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      {/* Ein Klick auf das Bild öffnet es in voller Größe. */}
      <button type="button" onClick={onOpen} className="block w-full cursor-zoom-in" aria-label="Bild öffnen">
        <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="aspect-square w-full object-cover" />
      </button>
      <div className="space-y-2 p-2">
        <p className="flex items-center justify-between px-1 text-[13px] text-muted-foreground">
          <span className="truncate pr-2">{asset.name || { upload: "Upload", result: "Ergebnis", environment: "Umfeld", toy: "Spielzeug" }[asset.kind] || "Bild"}</span>
          <span>{asset.width} × {asset.height}</span>
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          <Button size="sm" variant="secondary" onClick={onBase}><ImagePlus /> Als Basis</Button>
          <Button size="sm" variant="outline" onClick={onReference}><Layers /> Als Referenz</Button>
          <Button size="sm" variant={isEnv ? "secondary" : "outline"} onClick={onEnv}><House /> {isEnv ? "Umfeld ✓" : "Als Umfeld"}</Button>
          <Button size="sm" variant={isToy ? "secondary" : "outline"} onClick={onToy}><ToyBrick /> {isToy ? "Spielzeug ✓" : "Als Spielzeug"}</Button>
          <Button size="sm" variant="outline" onClick={onPrompt}><Sparkles /> Prompt daraus</Button>
          <Button size="sm" variant="ghost" onClick={onDelete}><Trash2 /> Löschen</Button>
        </div>
      </div>
    </div>
  );
}