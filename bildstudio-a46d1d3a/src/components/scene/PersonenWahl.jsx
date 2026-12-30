import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import { Input } from "@/components/ui/input";

// Personenauswahl oben im Baukasten. Namen und Referenzfoto, Suche, zwei Reihen.
// Das erste markierte Referenzfoto ist das Vorschaubild, sonst das erste Bild
// des Ordners, sonst die Initialen.
function Kachel({ set, bild, refs, aktiv, bei }) {
  return (
    <button
      type="button"
      onClick={bei}
      title={refs ? `${set.name} · ${refs} Referenzfotos` : `${set.name} · kein Referenzfoto`}
      className={`w-[76px] shrink-0 text-left ${aktiv ? "opacity-100" : "opacity-90 hover:opacity-100"}`}
    >
      <span
        className={`relative block h-[95px] w-[76px] overflow-hidden rounded-lg border-2 ${
          aktiv ? "border-primary ring-2 ring-primary/25" : "border-border"
        }`}
      >
        {bild ? (
          <SignedImage image={{ file_uri: bild }} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-secondary text-[11px] text-muted-foreground">
            {set.name.slice(0, 2)}
          </span>
        )}
        {refs > 0 && (
          <span className="absolute right-0 top-0 rounded-bl bg-emerald-600 px-1 text-[10px] font-medium text-white">
            {refs}
          </span>
        )}
        {!refs && (
          <span className="absolute inset-x-0 top-0 bg-amber-500/85 py-0.5 text-center text-[9px] text-white">
            kein Foto
          </span>
        )}
        {aktiv && (
          <span className="absolute inset-x-0 bottom-0 bg-primary py-0.5 text-center text-[10px] text-primary-foreground">
            gewählt
          </span>
        )}
      </span>
      <span className="mt-0.5 block truncate text-[11px] leading-tight text-neutral-700">{set.name}</span>
    </button>
  );
}

export default function PersonenWahl({ personIds = [], bei }) {
  const [suche, setSuche] = useState("");
  const [bilder, setBilder] = useState({});

  const { data, isPending } = useQuery({
    queryKey: ["identity-sets", "wahl"],
    queryFn: () => base44.entities.IdentitySet.list({ limit: 100 }),
  });
  const sets = useMemo(() => data?.items ?? [], [data]);

  const frauen = useMemo(() => sets.filter((set) => (set.kind ?? "her") !== "him"), [sets]);
  const maenner = useMemo(() => sets.filter((set) => set.kind === "him"), [sets]);

  const refsOf = (set) => {
    const refs = (set?.ref_ids ?? []).filter(Boolean);
    return refs.length ? refs : (set?.asset_ids ?? []).filter(Boolean);
  };

  useEffect(() => {
    let aktiv = true;
    const paare = sets
      .map((set) => ({ setId: set.id, assetId: refsOf(set)[0] }))
      .filter((eintrag) => eintrag.assetId);
    if (!paare.length) {
      setBilder({});
      return () => {
        aktiv = false;
      };
    }
    Promise.all(
      paare.map(({ setId, assetId }) =>
        base44.entities.ImageAsset.get(assetId)
          .then((asset) => [setId, asset.thumbnail_url || asset.file_url])
          .catch(() => null)
      )
    ).then((liste) => {
      if (!aktiv) return;
      const map = {};
      liste.filter(Boolean).forEach(([setId, uri]) => {
        if (uri) map[setId] = uri;
      });
      setBilder(map);
    });
    return () => {
      aktiv = false;
    };
  }, [sets]);

  const wort = suche.trim().toLowerCase();
  const filtern = (liste) => (wort ? liste.filter((set) => String(set.name || "").toLowerCase().includes(wort)) : liste);

  const reihe = (titel, liste, istEr) => {
    const treffer = filtern(liste);
    return (
      <div className="space-y-1">
        <p className="text-[11px] text-muted-foreground">
          {titel} · {liste.length}
          {treffer.length !== liste.length ? ` · ${treffer.length} Treffer` : ""}
        </p>
        {!liste.length && (
          <p className="text-[12px] text-muted-foreground">Nichts hinterlegt. Unter Referenzen anlegen.</p>
        )}
        {liste.length > 0 && !treffer.length && <p className="text-[12px] text-muted-foreground">Kein Treffer.</p>}
        {treffer.length > 0 && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {treffer.map((set) => (
              <Kachel
                key={set.id}
                set={set}
                bild={bilder[set.id]}
                refs={(set.ref_ids ?? []).filter(Boolean).length}
                aktiv={personIds.includes(set.id)}
                bei={() => bei(set.id, istEr)}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-neutral-200 bg-neutral-50/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">Personen</span>
        <span className="text-[11px] text-neutral-500">{personIds.length} gewählt</span>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-2 top-2.5 h-4 w-4 text-neutral-400" />
        <Input
          value={suche}
          onChange={(event) => setSuche(event.target.value)}
          placeholder="Nach Namen suchen"
          className="h-9 bg-white pl-8"
        />
      </div>

      {isPending ? (
        <p className="py-2 text-[12px] text-neutral-500">Personen werden geladen …</p>
      ) : (
        <>
          {reihe("Sie", frauen, false)}
          {reihe("Du", maenner, true)}
        </>
      )}

      <p className="text-[11px] leading-snug text-neutral-500">
        Es gehen nur die markierten Referenzfotos mit. Die Auswahl bleibt beim nächsten Öffnen erhalten.
      </p>
    </div>
  );
}
