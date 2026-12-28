import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const KIND_LABEL = { environment: "Umfeld", toy: "Spielzeug" };
const PRO_SEITE = 100;

// Auswahl aus der Bibliothek. Es wird nachgeladen, bis alles da ist: die Liste
// endet nicht nach einer Seite. Referenzfotos stehen oben und sind mit "Ref"
// gekennzeichnet, damit klar ist, was schon als Vorlage dient.
export default function AssetPickDialog({ title = "Aus Bibliothek", kind, only, onClose, onPick }) {
  const [menge, setMenge] = useState(PRO_SEITE);
  const [suche, setSuche] = useState("");
  const [nurRef, setNurRef] = useState(false);

  const bedingung = {
    ...(kind ? { kind } : {}),
    ...(nurRef ? { ref: true } : {}),
  };
  const gefiltert = Object.keys(bedingung).length > 0;

  const { data, isPending } = useQuery({
    queryKey: ["assets", "pick", kind || "alle", nurRef ? "ref" : "alle", menge],
    queryFn: () =>
      gefiltert
        ? base44.entities.ImageAsset.filter(bedingung, { sort: "-created_date", limit: menge })
        : base44.entities.ImageAsset.list({ sort: "-created_date", limit: menge }),
  });

  const roh = data?.items ?? data;
  const geladen = Array.isArray(roh) ? roh : [];

  const assets = useMemo(() => {
    const wort = suche.trim().toLowerCase();
    const treffer = wort
      ? geladen.filter((asset) => String(asset.name || "").toLowerCase().includes(wort))
      : geladen;
    return [...treffer].sort((a, b) => Number(Boolean(b.ref)) - Number(Boolean(a.ref)));
  }, [geladen, suche]);

  const leer = !isPending && assets.length === 0;
  const mehrDa = !suche.trim() && geladen.length >= menge;

  return (
    <Dialog open onOpenChange={(wert) => !wert && onClose()}>
      <DialogContent aria-describedby={undefined} className="max-h-[85dvh] max-w-2xl overflow-y-auto">
        <DialogTitle className="pr-8 text-base font-medium">{title}</DialogTitle>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-40 flex-1">
            <Search className="pointer-events-none absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={suche}
              onChange={(event) => setSuche(event.target.value)}
              placeholder="Nach Namen suchen"
              className="h-9 pl-8"
            />
          </div>
          <Button
            type="button"
            size="sm"
            variant={nurRef ? "secondary" : "outline"}
            onClick={() => setNurRef((wert) => !wert)}
          >
            Nur Referenzfotos
          </Button>
        </div>

        <p className="text-[12px] text-muted-foreground">
          {kind
            ? "Nur als " + (KIND_LABEL[kind] || "Bild") + " markierte Bilder. Ist nichts markiert, erscheint alles."
            : 'Referenzfotos sind mit "Ref" gekennzeichnet und stehen oben. Zugeordnete Bilder ohne diese Marke sind keine Referenz.'}
        </p>

        {isPending ? (
          <p className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Bilder werden geladen …
          </p>
        ) : leer ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {suche.trim()
              ? "Kein Bild mit diesem Namen."
              : nurRef
                ? "Noch kein Bild als Referenzfoto markiert."
                : "Keine Bilder in der Bibliothek."}
          </p>
        ) : (
          <>
            <p className="text-[12px] text-muted-foreground">
              {assets.length} von {geladen.length} geladenen Bildern
            </p>

            <div className="grid grid-cols-3 gap-2 md:grid-cols-4">
              {assets.map((asset) => {
                const blocked = Boolean(only) && !only.includes(asset.kind);
                return (
                  <button
                    key={asset.id}
                    type="button"
                    disabled={blocked}
                    title={
                      blocked
                        ? "Umfeld- und Spielzeugbilder sind nicht als Referenz wählbar."
                        : asset.name || undefined
                    }
                    onClick={() => onPick(asset)}
                    className={
                      "relative overflow-hidden rounded-lg border transition " +
                      (blocked ? "cursor-not-allowed opacity-40" : "hover:border-primary")
                    }
                  >
                    <SignedImage
                      image={{ file_uri: asset.thumbnail_url || asset.file_url }}
                      className="aspect-square w-full object-cover"
                    />
                    {asset.ref && (
                      <span className="absolute left-0 top-0 rounded-br bg-primary px-1 py-0.5 text-[10px] font-medium text-primary-foreground">
                        Ref
                      </span>
                    )}
                    {asset.name && (
                      <span className="absolute inset-x-0 bottom-0 truncate bg-black/55 px-1 text-[10px] text-white">
                        {asset.name}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {mehrDa && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setMenge((wert) => wert + PRO_SEITE)}
              >
                Weitere {PRO_SEITE} Bilder laden
              </Button>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}