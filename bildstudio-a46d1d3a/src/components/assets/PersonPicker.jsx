import { useState } from "react";
import { Folder, Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Ein Bild in den Ordner einer Person legen. Das ändert nichts an den
// Referenzfotos: die werden getrennt markiert.
export default function PersonPicker({ assetId, sets = [], onChanged, label = "Person" }) {
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [kind, setKind] = useState("her");

  const toggle = async (set) => {
    const ids = set.asset_ids ?? [];
    const inside = ids.includes(assetId);
    const next = inside ? ids.filter((id) => id !== assetId) : [...ids, assetId];
    setBusy(true);
    try {
      await base44.entities.IdentitySet.update(set.id, { asset_ids: next });
      onChanged?.();
      toast.success(inside ? `Aus dem Ordner „${set.name}" entfernt.` : `Liegt jetzt im Ordner „${set.name}".`);
    } catch {
      toast.error("Die Zuordnung hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  const create = async () => {
    const trimmed = name.trim();
    if (!trimmed) return toast.error("Bitte erst einen Namen eingeben.");
    setBusy(true);
    try {
      await base44.entities.IdentitySet.create({ name: trimmed, kind, asset_ids: [assetId], ref_ids: [], is_default: false });
      setName("");
      onChanged?.();
      toast.success(`Ordner „${trimmed}" angelegt.`);
    } catch {
      toast.error("Die Person konnte nicht angelegt werden. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-1.5">
      {label ? <p className="text-[13px] text-muted-foreground">{label}</p> : null}
      <div className="flex flex-wrap items-center gap-1.5">
        {sets.map((set) => {
          const inside = (set.asset_ids ?? []).includes(assetId);
          return (
            <Button
              key={set.id}
              type="button"
              size="sm"
              variant={inside ? "secondary" : "outline"}
              disabled={busy}
              onClick={() => toggle(set)}
            >
              <Folder />
              {set.name}
              {inside ? " ✓" : ""}
            </Button>
          );
        })}
        {!sets.length && <span className="text-[12px] text-muted-foreground">Noch keine Person angelegt.</span>}
      </div>
      <p className="text-[11px] text-muted-foreground">
        Zuordnen legt das Bild nur in den Ordner. Referenzfoto wird es erst über die Marke.
      </p>
      <div className="flex flex-wrap gap-1.5">
        <Input
          value={name}
          maxLength={60}
          placeholder="Neue Person, z. B. Linda"
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            create();
          }}
          className="h-9 max-w-52"
        />
        <Button type="button" size="sm" variant={kind === "her" ? "secondary" : "outline"} className="h-9" disabled={busy} onClick={() => setKind("her")}>
          Sie
        </Button>
        <Button type="button" size="sm" variant={kind === "him" ? "secondary" : "outline"} className="h-9" disabled={busy} onClick={() => setKind("him")}>
          Du
        </Button>
        <Button type="button" size="sm" variant="outline" className="h-9" disabled={busy} onClick={create}>
          {busy ? <Loader2 className="animate-spin" /> : <UserPlus />} Anlegen
        </Button>
      </div>
    </div>
  );
}