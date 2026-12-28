import { useState } from "react";
import { ImagePlus, Loader2, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import SignedImage from "@/components/studio/SignedImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Ein Satz ist der Ordner einer Person. Nur die Bilder mit Referenzmarke gehen
// bei der Erstellung mit, alles andere bleibt hier liegen.
export default function ReferenceSetCard({ set, assets, sets, onChanged }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(set.name ?? "");
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const kind = set.kind ?? "her";
  const ids = set.asset_ids ?? [];
  const refIds = set.ref_ids ?? [];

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

  // Hinzufügen legt das Bild nur in den Ordner. Referenz wird es erst über die Marke.
  const add = (asset) => {
    setPicking(false);
    if (ids.includes(asset.id)) return toast("Das Bild liegt schon im Ordner.");
    patch({ asset_ids: [...ids, asset.id] }, "Bild im Ordner abgelegt.");
  };

  const drop = async (id) => {
    setBusy(true);
    try {
      if (refIds.includes(id)) await base44.entities.ImageAsset.update(id, { ref: false }).catch(() => {});
      await base44.entities.IdentitySet.update(set.id, {
        asset_ids: ids.filter((entry) => entry !== id),
        ref_ids: refIds.filter((entry) => entry !== id),
      });
      onChanged();
      toast.success("Bild entfernt.");
    } catch {
      toast.error("Das hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  // Die Marke ist die einzige Stelle, die festlegt, was mitgeladen wird.
  const toggleRef = async (id) => {
    const drin = refIds.includes(id);
    setBusy(true);
    try {
      await base44.entities.ImageAsset.update(id, { ref: !drin }).catch(() => {});
      await base44.entities.IdentitySet.update(set.id, {
        ref_ids: drin ? refIds.filter((entry) => entry !== id) : [...refIds, id],
      });
      onChanged();
      toast.success(drin ? "Kein Referenzfoto mehr." : "Referenzfoto, geht bei jeder Erstellung mit.");
    } catch {
      toast.error("Die Markierung hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  const makeDefault = async () => {
    setBusy(true);
    try {
      await Promise.all(sets
        .filter((row) => row.id !== set.id && (row.kind ?? "her") === kind && row.is_default)
        .map((row) => base44.entities.IdentitySet.update(row.id, { is_default: false })));
      await base44.entities.IdentitySet.update(set.id, { is_default: true });
      onChanged();
      toast.success(`„${set.name}" ist jetzt der Standard für die Bilderstellung.`);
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
            {set.is_default && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] text-primary">Standard für Bilder</span>}
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{ids.length} im Ordner</span>
            <span className="rounded-full bg-emerald-600/10 px-2 py-0.5 text-[11px] text-emerald-700">{refIds.length} Referenzfotos</span>
          </>
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {assets.map((asset) => {
          const istRef = refIds.includes(asset.id);
          return (
            <div key={asset.id} className={`relative h-16 w-16 overflow-hidden rounded-md border-2 ${istRef ? "border-emerald-600" : "border-transparent"}`}>
              <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="h-full w-full object-cover" />
              <button
                type="button"
                aria-label={istRef ? "Referenzmarke entfernen" : "Als Referenzfoto"}
                title={istRef ? "Referenzfoto, geht bei jeder Erstellung mit" : "Als Referenzfoto markieren"}
                disabled={busy}
                onClick={() => toggleRef(asset.id)}
                className={`absolute left-0 top-0 rounded-br p-0.5 text-[9px] font-medium ${istRef ? "bg-emerald-600 text-white" : "bg-background/90 text-muted-foreground"}`}
              >
                <ImagePlus className="h-3 w-3" />
              </button>
              {editing && (
                <button
                  type="button"
                  aria-label="Bild aus dem Ordner entfernen"
                  disabled={busy}
                  onClick={() => drop(asset.id)}
                  className="absolute right-0 top-0 rounded-bl bg-background/90 p-0.5 text-destructive hover:bg-background"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        })}
        {editing && (
          <button
            type="button"
            disabled={busy}
            onClick={() => setPicking(true)}
            className="flex h-16 w-16 items-center justify-center rounded-md border border-dashed text-muted-foreground hover:border-primary hover:text-primary"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          </button>
        )}
        {!assets.length && !editing && <p className="text-[12px] text-muted-foreground">Der Ordner ist leer.</p>}
      </div>

      <p className="mt-2 text-[11px] text-muted-foreground">
        Grüne Marke = Referenzfoto, geht bei jeder Erstellung mit. Alles andere liegt nur im Ordner und ändert an den Referenzen nichts.
      </p>

      <div className="mt-2 flex flex-wrap gap-1.5">
        <Button size="sm" variant="outline" disabled={busy} onClick={() => setEditing((value) => !value)}>
          <Pencil /> {editing ? "Fertig" : "Bearbeiten"}
        </Button>
        <Button size="sm" variant="outline" disabled={busy || set.is_default} onClick={makeDefault}><Star /> Als Standard</Button>
        <Button size="sm" variant="ghost" disabled={busy} onClick={remove}><Trash2 /> Löschen</Button>
      </div>

      {picking && (
        <AssetPickDialog
          title="Bild in den Ordner legen"
          only={["upload", "result"]}
          onClose={() => setPicking(false)}
          onPick={add}
        />
      )}
    </div>
  );
}