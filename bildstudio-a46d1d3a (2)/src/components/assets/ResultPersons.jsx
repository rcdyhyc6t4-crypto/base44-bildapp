import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PersonPicker from "@/components/assets/PersonPicker";

// Wer ist auf diesem Bild? Die Antwort ordnet es den Personen zu.
export default function ResultPersons({ assetId }) {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: () => base44.entities.IdentitySet.list({ limit: 50 }),
  });
  if (!assetId) return null;
  return (
    <div className="rounded-xl border bg-background p-3">
      <PersonPicker
        assetId={assetId}
        sets={data?.items ?? []}
        label="Wer ist auf dem Bild?"
        onChanged={() => queryClient.invalidateQueries({ queryKey: ["identity-sets"] })}
      />
    </div>
  );
}