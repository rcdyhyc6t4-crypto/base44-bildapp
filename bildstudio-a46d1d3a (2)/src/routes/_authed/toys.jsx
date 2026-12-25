import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link2, Loader2, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import ToyForm from "@/components/toys/ToyForm";
import ToyImportDialog from "@/components/toys/ToyImportDialog";
import SignedImage from "@/components/studio/SignedImage";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/toys")({
  head: () => ({ meta: [{ title: "Toys – Bildstudio" }] }),
  component: ToysPage,
});

const KIND_LABEL = { dildo: "Dildo", plug: "Plug", wand: "Satisfyer", bullet: "Bullet", ring: "Cockring", other: "Anderes" };
// Die Ansicht, die auf der Karte zu sehen ist.
const VIEWS = ["full", "side", "front", "top", "back", "bottom"];

const measure = (toy) => [
  toy.length_cm ? `${toy.length_cm} cm lang` : "",
  toy.diameter_cm ? `${toy.diameter_cm} cm dick` : "",
].filter(Boolean).join(" · ");

function ToysPage() {
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [removing, setRemoving] = useState(null);
  const queryClient = useQueryClient();

  const { data, isPending } = useQuery({
    queryKey: ["toys"],
    queryFn: () => base44.entities.Toy.list({ sort: "name", limit: 100 }),
  });
  // Die Bilder aller Toys in einem Zug, statt je Karte einzeln.
  const ids = (data?.items ?? []).flatMap((toy) => VIEWS.map((view) => toy[`${view}_asset_id`]).filter(Boolean));
  const { data: assetData } = useQuery({
    queryKey: ["toy-assets", ids.join(",")],
    queryFn: () => base44.entities.ImageAsset.filter({ id: { $in: ids } }, { limit: 200 }),
    enabled: ids.length > 0,
  });
  const assets = new Map((assetData?.items ?? []).map((asset) => [asset.id, asset]));
  const toys = data?.items ?? [];

  const remove = async (toy) => {
    setRemoving(toy.id);
    try {
      await base44.entities.Toy.delete(toy.id);
      queryClient.invalidateQueries({ queryKey: ["toys"] });
      toast.success("Toy gelöscht.");
    } catch {
      toast.error("Löschen hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div className="px-4 pb-8 md:h-full md:overflow-y-auto md:px-5">
      <div className="flex h-16 items-center gap-3">
        <h1 className="text-xl md:text-2xl">Toys</h1>
        {isPending && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
        <Button size="sm" variant="outline" className="ml-auto" onClick={() => setImporting(true)}><Link2 /> Aus Link</Button>
        <Button size="sm" onClick={() => setCreating(true)}><Plus /> Neues Toy</Button>
      </div>

      {!isPending && !toys.length ? (
        <p className="rounded-xl border bg-secondary/40 px-6 py-16 text-center text-sm text-muted-foreground">
          Hier erscheinen deine eigenen Toys. Lege eins an, mit Bildern von allen Seiten und den Maßen, damit es im Bild richtig aussieht.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {toys.map((toy) => {
            const asset = VIEWS.map((view) => assets.get(toy[`${view}_asset_id`])).find(Boolean);
            return (
              <div key={toy.id} className="overflow-hidden rounded-xl border bg-card">
                <div className="flex h-36 items-center justify-center bg-muted/40">
                  {asset ? (
                    <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="h-full w-full object-contain" />
                  ) : (
                    <Package className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
                <div className="space-y-1 p-2.5">
                  <p className="truncate text-[13px] font-medium">{toy.name}</p>
                  <p className="text-[12px] text-muted-foreground">{KIND_LABEL[toy.kind] ?? "Toy"}{measure(toy) ? ` · ${measure(toy)}` : ""}</p>
                  <div className="flex gap-1 pt-1">
                    <Button size="sm" variant="outline" className="h-7 px-2" onClick={() => setEditing(toy)}><Pencil /> Bearbeiten</Button>
                    <Button size="sm" variant="ghost" className="h-7 px-2" disabled={removing === toy.id} onClick={() => remove(toy)} aria-label="Toy löschen">
                      {removing === toy.id ? <Loader2 className="animate-spin" /> : <Trash2 />}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {importing && (
        <ToyImportDialog
          onClose={() => setImporting(false)}
          onImported={(toy) => { setImporting(false); setEditing(toy); }}
        />
      )}
      {(creating || editing) && <ToyForm toy={editing} onClose={() => { setCreating(false); setEditing(null); }} />}
    </div>
  );
}