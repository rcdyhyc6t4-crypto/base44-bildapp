import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import { viewsOf } from "@/lib/insertOptions";
import { cn } from "@/lib/utils";

// Welches Bild des Toys als Vorlage reist: jede vorhandene Ansicht als Kachel.
export default function ToyViewPicker({ toy, fallbackImg, value, onChange }) {
  const views = toy ? viewsOf(toy) : [];
  const ids = views.map((view) => toy[`${view.id}_asset_id`]);
  const { data } = useQuery({
    queryKey: ["toy-view-assets", ids.join(",")],
    queryFn: () => base44.entities.ImageAsset.filter({ id: { $in: ids } }, { limit: 20 }),
    enabled: ids.length > 0,
  });
  const assets = new Map((data?.items ?? []).map((asset) => [asset.id, asset]));
  // Ohne Auswahl gilt die erste vorhandene Ansicht.
  const active = value || views[0]?.id;

  return (
    <div>
      <p className="mb-1.5 text-[13px] text-muted-foreground">Welches Bild des Objekts als Vorlage?</p>
      {views.length ? (
        <div className="flex flex-wrap gap-1.5">
          {views.map((view) => {
            const asset = assets.get(toy[`${view.id}_asset_id`]);
            return (
              <button
                key={view.id}
                type="button"
                onClick={() => onChange(view.id)}
                className={cn(
                  "w-16 overflow-hidden rounded-lg border-2 text-[11px] transition",
                  active === view.id ? "border-primary" : "border-transparent hover:border-primary/40",
                )}
              >
                <span className="flex h-14 items-center justify-center bg-muted/40">
                  {asset
                    ? <SignedImage image={asset} className="h-14 w-full object-cover" />
                    : <span className="text-muted-foreground">…</span>}
                </span>
                <span className="block py-0.5 text-center">{view.label}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center gap-2">
          {fallbackImg && <img src={fallbackImg} alt="" className="h-14 w-16 rounded-lg object-cover" />}
          <p className="text-[11px] text-muted-foreground">
            {toy ? "Dieses Toy hat noch kein Bild. Im Toy-Editor lässt sich eins hochladen oder erzeugen." : "Für dieses Objekt gibt es ein Bild."}
          </p>
        </div>
      )}
    </div>
  );
}