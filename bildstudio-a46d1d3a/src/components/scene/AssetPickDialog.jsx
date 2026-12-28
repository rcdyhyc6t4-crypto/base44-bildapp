import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

const KIND_LABEL = { environment: "Umfeld", toy: "Spielzeug" };

// Für Referenzen zählt nur, was in der Bibliothek als Referenzfoto markiert ist.
export default function AssetPickDialog({ title = "Aus Bibliothek", kind, only, nurRef, onClose, onPick }) {
  const refOnly = nurRef ?? Boolean(only);

  const { data, isPending } = useQuery({
    queryKey: ["assets", "all"],
    queryFn: () => base44.entities.ImageAsset.list({ sort: "-created_date", limit: 100 }),
  });
  const all = data?.items ?? [];
  const marked = kind ? all.filter((asset) => asset.kind === kind) : all;
  const mitHaken = refOnly ? marked.filter((asset) => asset.ref) : marked;
  // Nichts markiert: lieber alles zeigen als ein leeres Fenster.
  const fellBack = Boolean(kind) && !marked.length;
  const refFellBack = refOnly && marked.length > 0 && !mitHaken.length;
  const assets = fellBack ? all : refFellBack ? marked : mitHaken;

  return (
    <Dialog open onOpenChange={(value) => !value && onClose()}>
      <DialogContent aria-describedby={undefined} className="max-h-[85dvh] max-w-2xl overflow-y-auto">
        <DialogTitle className="pr-8 text-base font-medium">{title}</DialogTitle>
        {fellBack && (
          <p className="text-[13px] text-muted-foreground">
            Noch nichts als {KIND_LABEL[kind] ?? "dieses"} markiert, hier alle Bilder. In der Bildbibliothek markieren.
          </p>
        )}
        {refFellBack && (
          <p className="text-[13px] text-muted-foreground">
            Noch kein Bild als Referenzfoto markiert, hier alle Bilder. In der Bildbibliothek unter dem Bild umschalten.
          </p>
        )}
        {isPending ? (
          <p className="flex items-center gap-2 py-8 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Bilder werden geladen …</p>
        ) : !assets.length ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Keine Bilder in der Bibliothek.</p>
        ) : (
          <div className="grid grid-cols-3 gap-2 md:grid-cols-4">
            {assets.map((asset) => {
              // Referenzen: Umfeld- und Spielzeugbilder sind gesperrt, mit Grund.
              const blocked = Boolean(only) && !only.includes(asset.kind);
              return (
                <button
                  key={asset.id}
                  type="button"
                  disabled={blocked}
                  title={blocked ? "Umfeld- und Spielzeugbilder sind nicht als Referenz wählbar." : asset.name || undefined}
                  onClick={() => onPick(asset)}
                  className={`overflow-hidden rounded-lg border transition ${blocked ? "cursor-not-allowed opacity-40" : "hover:border-primary"}`}
                >
                  <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="aspect-square w-full object-cover" />
                </button>
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}