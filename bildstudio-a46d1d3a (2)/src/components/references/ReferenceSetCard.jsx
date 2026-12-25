import { useState } from "react";
import { Loader2, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import SignedImage from "@/components/studio/SignedImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Ein Referenz-Set: ansehen, umbenennen, Bilder tauschen, als Standard setzen.
export default function ReferenceSetCard({ set, assets, sets, onChanged }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(set.name ?? "");
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const kind = set.kind ?? "her";
  const ids = set.asset_ids ?? [];

  const patch = async (data, message) => {
    setBusy(true);
    try {
      await base44.entities.IdentitySet.update(set.id, data);
      onChanged();
      if (message) toast.success(message);
    } catch {
      toast.error("Das hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  const saveName = () => {
    const trimmed = name.trim();
    if (!trimmed) return toast.error("Der Name darf nicht leer sein.");
    patch({ name: trimmed }, "Name gespeichert.");
  };

  const add = (asset) => {
    setPicking(false);
    if (ids.includes(asset.id)) return toast("Das Bild gehört schon dazu.");
    patch({ asset_ids: [...ids, asset.id] }, "Bild hinzugefügt.");
  };

  const drop = (id) => patch({ asset_ids: ids.filter((entry) => entry !== id) }, "Bild entfernt.");

  const makeDefault = async () => {
    setBusy(true);
    try {
      await Promise.all(sets
        .filter((row) => row.id !== set.id && (row.kind ?? "her") === kind && row.is_default)
        .map((row) => base44.entities.IdentitySet.update(row.id, { is_default: false })));
      await base44.entities.IdentitySet.update(set.id, { is_default: true });
      onChanged();
      toast.success(`„${set.name}" ist jetzt der Standard.`);
    } catch {
      toast.error("Das hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await base44.entities.IdentitySet.delete(set.id);
      onChanged();
    } catch {
      toast.error("Löschen hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border p-3">
      <div className="flex flex-wrap items-center gap-2">
        {editing ? (
          <div className="flex flex-1 gap-1.5">
            <Input
              value={name}
              maxLength={60}
              placeholder="Name der Person"
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                saveName();
              }}
              className="h-9"
            />
            <Button size="sm" variant="outline" className="h-9" disabled={busy} onClick={saveName}>Name speichern</Button>
          </div>
        ) : (
          <>
            <p className="truncate text-[14px] font-medium">{set.name}</p>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{kind === "him" ? "Du" : "Sie"}</span>
            {set.is_default && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] text-primary">Standard</span>}
          </>
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {assets.map((asset) => (
          <div key={asset.id} className="relative h-14 w-14 overflow-hidden rounded-md border">
            <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="h-full w-full object-cover" />
            {editing && (
              <button
                type="button"
                aria-label="Bild entfernen"
                disabled={busy}
                onClick={() => drop(asset.id)}
                className="absolute right-0 top-0 rounded-bl bg-background/90 p-0.5 text-destructive hover:bg-background"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
        {editing && (
          <button
            type="button"
            disabled={busy}
            onClick={() => setPicking(true)}
            className="flex h-14 w-14 items-center justify-center rounded-md border border-dashed text-muted-foreground hover:border-primary hover:text-primary"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          </button>
        )}
        {!assets.length && !editing && <p className="text-[12px] text-muted-foreground">Die Bilder dazu fehlen.</p>}
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        <Button size="sm" variant="outline" disabled={busy} onClick={() => setEditing((value) => !value)}>
          <Pencil /> {editing ? "Fertig" : "Bearbeiten"}
        </Button>
        <Button size="sm" variant="outline" disabled={busy || set.is_default} onClick={makeDefault}><Star /> Als Standard</Button>
        <Button size="sm" variant="ghost" disabled={busy} onClick={remove}><Trash2 /> Löschen</Button>
      </div>

      {picking && (
        <AssetPickDialog
          title="Bild zur Referenz hinzufügen"
          only={["upload", "result"]}
          onClose={() => setPicking(false)}
          onPick={add}
        />
      )}
    </div>
  );
}