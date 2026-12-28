import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ReferenceSetCard from "@/components/references/ReferenceSetCard";

// Gespeicherte Sätze: ansehen, bearbeiten, als Standard setzen, löschen.
// Die Bilder werden über ihre Kennungen geholt, nicht über eine Seitengrenze.
export default function ReferenceSetList() {
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: () => base44.entities.IdentitySet.list({ sort: "-created_date", limit: 20 }),
  });
  const sets = data?.items ?? [];

  const alleIds = useMemo(
    () => [...new Set(sets.flatMap((set) => set.asset_ids ?? []).filter(Boolean))],
    [sets],
  );

  const { data: assetData } = useQuery({
    queryKey: ["assets", "set-bilder", alleIds.join(",")],
    enabled: alleIds.length > 0,
    queryFn: () => base44.entities.ImageAsset.filter({ id: { $in: alleIds } }, { limit: 500 }),
  });
  const byId = new Map((assetData?.items ?? []).map((asset) => [asset.id, asset]));

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["identity-sets"] });
    queryClient.invalidateQueries({ queryKey: ["assets"] });
  };

  if (isPending) {
    return <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Referenzen werden geladen …</p>;
  }
  if (!sets.length) return null;

  return (
    <div className="mt-6 space-y-2">
      <p className="text-[13px] text-muted-foreground">Personen und ihre Ordner</p>
      <div className="grid gap-2 md:grid-cols-2">
        {sets.map((set) => (
          <ReferenceSetCard
            key={set.id}
            set={set}
            sets={sets}
            assets={(set.asset_ids ?? []).map((id) => byId.get(id)).filter(Boolean)}
            onChanged={refresh}
          />
        ))}
      </div>
    </div>
  );
}