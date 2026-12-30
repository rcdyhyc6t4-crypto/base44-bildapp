import { Component, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";

const nameVon = (set) => String(set?.name ?? "").trim() || "Ohne Namen";

function Kachel({ set, bild, refs, aktiv, bei }) {
  const name = nameVon(set);
  return (
    <button
      type="button"
      onClick={bei}
      title={refs ? `${name} · ${refs} Referenzfotos` : `${name} · kein Referenzfoto`}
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
            {name.slice(0, 2)}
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
      <span className="mt-0.5 block truncate text-[11px] leading-tight text-neutral-700">{name}</span>
    </button>
  );
}

function Inhalt({ sieSetId, erSetId, bei }) {
  const [suche, setSuche] = useState("");
  const [bilder, setBilder] = useState({});

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["identity-sets", "wahl"],
    queryFn: () => base44.entities.IdentitySet.list({ limit: 100 }),
    retry: false,
    staleTime: 60 * 1000,
  });

  const sets = useMemo(() => {
    const roh = data?.items ?? data;
    return Array.isArray(roh) ? roh : [];
  }, [data]);

  const refsOf = (set) => {
    const refs = (set?.ref_ids ?? []).filter(Boolean);
    return refs.length ? refs : (set?.asset_ids ?? []).filter(Boolean);
  };
  const refAnzahl = (set) => (set?.ref_ids ?? []).filter(Boolean).length;

  useEffect(() => {
    let aktiv = true;
    const paare = sets
      .map((set) => ({ setId: set?.id, assetId: refsOf(set)[0] }))
      .filter((eintrag) => eintrag.setId && eintrag.assetId);
    if (!paare.length) {
      setBilder({});
      return () => {
        aktiv = false;
      };
    }
    Promise.all(
      paare.map(({ setId, assetId }) =>
        Promise.resolve(base44.entities.ImageAsset.get(assetId))
          .then((asset) => [setId, asset?.thumbnail_url || asset?.file_url])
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
  const filtern = (liste) =>
    wort ? liste.filter((set) => nameVon(set).toLowerCase().includes(wort)) : liste;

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
        {liste.length > 0 && !treffer.length && (
          <p className="text-[12px] text-muted-foreground">Kein Treffer.</p>
        )}
        {treffer.length > 0 && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {treffer.map((set) => (
              <Kachel
                key={set.id}
                set={set}
                bild={bilder[set.id]}
                refs={refAnzahl(set)}
                aktiv={istEr ? erSetId === set.id : sieSetId === set.id}
                bei={() => bei(set)}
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
        <span className="text-[11px] text-neutral-500">
          {sieSetId ? "sie" : ""}
          {sieSetId && erSetId ? " · " : ""}
          {erSetId ? "du" : ""}
          {!sieSetId && !erSetId ? "nichts gewählt" : ""}
        </span>
      </div>

      <input
        value={suche}
        onChange={(event) => setSuche(event.target.value)}
        placeholder="Nach Namen suchen"
        className="h-9 w-full rounded-md border border-neutral-300 bg-white px-2 text-sm outline-none focus:border-neutral-900"
      />

      {isPending ? (
        <p className="py-2 text-[12px] text-neutral-500">Personen werden geladen …</p>
      ) : isError ? (
        <p className="py-2 text-[12px] text-amber-700">
          Personen konnten nicht geladen werden: {String(error?.message ?? "unbekannt")}
        </p>
      ) : (
        <>
          {reihe("Sie", sets.filter((set) => (set.kind ?? "her") !== "him"), false)}
          {reihe("Du", sets.filter((set) => set.kind === "him"), true)}
        </>
      )}

      <p className="text-[11px] leading-snug text-neutral-500">
        Es gehen nur die markierten Referenzfotos mit. Die Auswahl bleibt beim nächsten Öffnen erhalten.
      </p>
    </div>
  );
}

// Fängt Fehler der Auswahl ab, damit sie nicht die ganze Seite mitnimmt.
export default class PersonenWahl extends Component {
  constructor(props) {
    super(props);
    this.state = { fehler: null };
  }

  static getDerivedStateFromError(fehler) {
    return { fehler };
  }

  render() {
    if (this.state.fehler) {
      return (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-[12px] text-amber-800">
          Die Personenauswahl konnte nicht aufgebaut werden: {String(this.state.fehler?.message ?? "unbekannt")}
          <br />
          Der Rest der Seite läuft weiter.
        </div>
      );
    }
    return (
      <Inhalt
        sieSetId={this.props.sieSetId ?? null}
        erSetId={this.props.erSetId ?? null}
        bei={this.props.bei ?? (() => {})}
      />
    );
  }
}