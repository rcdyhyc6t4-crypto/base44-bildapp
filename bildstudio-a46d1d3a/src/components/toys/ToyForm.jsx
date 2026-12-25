import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { generateToyView } from "@/lib/server-fns";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import ToyImageSlot from "@/components/toys/ToyImageSlot";
import ToyMarkerEditor from "@/components/toys/ToyMarkerEditor";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const KINDS = [["dildo", "Dildo"], ["plug", "Plug"], ["wand", "Satisfyer"], ["bullet", "Bullet"], ["ring", "Cockring"], ["other", "Anderes"]];
// Jede Ansicht ein eigenes Bild: das ganze Toy und die Seiten.
const VIEWS = [
  ["full", "Ganzes Toy"],
  ["front", "Vorne"],
  ["side", "Seite"],
  ["back", "Hinten"],
  ["top", "Oben"],
  ["bottom", "Unten"],
];
const EMPTY = { name: "", kind: "dildo", color: "", material: "", length_cm: "", diameter_cm: "", notes: "", usage: "insert", insertable_cm: "", markers: [] };

// Ein Toy anlegen oder ändern: Bilder je Ansicht und die Maße für die richtige Größe.
export default function ToyForm({ toy, onClose }) {
  const [fields, setFields] = useState(toy ? { ...EMPTY, ...toy } : EMPTY);
  const [assets, setAssets] = useState({});
  const [picking, setPicking] = useState(null);
  const [busy, setBusy] = useState(false);
  const [generating, setGenerating] = useState(null);
  const queryClient = useQueryClient();

  // Gespeicherte Bilder laden, damit sie im Formular zu sehen sind.
  useEffect(() => {
    const ids = VIEWS.map(([view]) => toy?.[`${view}_asset_id`]).filter(Boolean);
    if (!ids.length) return undefined;
    let active = true;
    Promise.all(ids.map((id) => base44.entities.ImageAsset.get(id).catch(() => null)))
      .then((list) => {
        if (!active) return;
        const next = {};
        VIEWS.forEach(([view]) => {
          const id = toy?.[`${view}_asset_id`];
          const hit = list.find((asset) => asset?.id === id);
          if (hit) next[view] = hit;
        });
        setAssets(next);
      });
    return () => { active = false; };
  }, [toy]);

  const set = (key, value) => setFields((current) => ({ ...current, [key]: value }));

  // Nur Ansichten mit Bild lassen sich markieren.
  const markerViews = VIEWS
    .map(([view, label]) => ({ id: view, label, asset: assets[view] }))
    .filter((entry) => entry.asset);

  // Eine fehlende Ansicht aus dem vorhandenen Bild erzeugen.
  const generate = async (view) => {
    if (!toy) return toast.error("Bitte erst speichern, dann Ansichten erzeugen.");
    setGenerating(view);
    try {
      const result = await generateToyView({ data: { toyId: toy.id, view } });
      if (result?.error || !result?.asset) return toast.error(result?.error ?? "Das Bild konnte nicht erzeugt werden.");
      setAssets((current) => ({ ...current, [view]: result.asset }));
      queryClient.invalidateQueries({ queryKey: ["toys"] });
      toast.success("Ansicht erzeugt.");
    } catch {
      toast.error("Das Bild konnte nicht erzeugt werden. Bitte nochmal versuchen.");
    } finally {
      setGenerating(null);
    }
  };

  const save = async () => {
    if (!fields.name.trim()) return toast.error("Bitte erst einen Namen eingeben.");
    setBusy(true);
    try {
      const payload = {
        name: fields.name.trim().slice(0, 60),
        kind: fields.kind,
        color: String(fields.color ?? "").trim().slice(0, 40),
        material: String(fields.material ?? "").trim().slice(0, 40),
        notes: String(fields.notes ?? "").trim().slice(0, 400),
        ...(fields.length_cm !== "" && { length_cm: Number(fields.length_cm) }),
        ...(fields.diameter_cm !== "" && { diameter_cm: Number(fields.diameter_cm) }),
        usage: fields.usage === "place" ? "place" : "insert",
        insertable_cm: fields.usage === "place" || fields.insertable_cm === "" ? null : Number(fields.insertable_cm),
        // Markierungen liegen als Anteile der Bildfläche am Datensatz.
        markers: fields.markers ?? [],
      };
      // Was entfernt wurde, wird auch am Datensatz gelöscht.
      VIEWS.forEach(([view]) => {
        payload[`${view}_asset_id`] = assets[view]?.id ?? "";
      });
      if (toy) await base44.entities.Toy.update(toy.id, payload);
      else await base44.entities.Toy.create(payload);
      queryClient.invalidateQueries({ queryKey: ["toys"] });
      toast.success(toy ? "Toy gespeichert." : "Toy angelegt.");
      onClose();
    } catch {
      toast.error("Speichern hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(value) => { if (!value) onClose(); }}>
      <DialogContent aria-describedby={undefined} className="max-h-[85dvh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{toy ? "Toy bearbeiten" : "Neues Toy"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="grid gap-2 md:grid-cols-2">
            <div>
              <p className="mb-1 text-[12px] text-muted-foreground">Name (Pflicht)</p>
              <Input value={fields.name} maxLength={60} placeholder="z. B. Dildo dunkelrot" onChange={(event) => set("name", event.target.value)} className="h-9" />
            </div>
            <OptionSelect label="Art" value={fields.kind} onChange={(kind) => set("kind", kind)} options={KINDS} />
            <div>
              <p className="mb-1 text-[12px] text-muted-foreground">Farbe</p>
              <Input value={fields.color} maxLength={40} placeholder="z. B. dunkelrot" onChange={(event) => set("color", event.target.value)} className="h-9" />
            </div>
            <div>
              <p className="mb-1 text-[12px] text-muted-foreground">Material</p>
              <Input value={fields.material} maxLength={40} placeholder="z. B. Silikon" onChange={(event) => set("material", event.target.value)} className="h-9" />
            </div>
            <div>
              <p className="mb-1 text-[12px] text-muted-foreground">Länge in cm</p>
              <Input value={fields.length_cm ?? ""} type="number" min="0" step="0.1" onChange={(event) => set("length_cm", event.target.value)} className="h-9" />
            </div>
            <div>
              <p className="mb-1 text-[12px] text-muted-foreground">Durchmesser in cm</p>
              <Input value={fields.diameter_cm ?? ""} type="number" min="0" step="0.1" onChange={(event) => set("diameter_cm", event.target.value)} className="h-9" />
            </div>
          </div>

          <div>
            <p className="mb-1 text-[12px] text-muted-foreground">Was das Toy besonders macht (optional)</p>
            <Textarea value={fields.notes ?? ""} rows={2} maxLength={400} placeholder="z. B. gerillter Schaft, breiter Sockel" onChange={(event) => set("notes", event.target.value)} />
          </div>

          <div className="space-y-2">
            <p className="text-[13px] text-muted-foreground">Bilder</p>
            {VIEWS.map(([view, label]) => (
              <ToyImageSlot
                key={view}
                label={label}
                asset={assets[view] ?? null}
                onAsset={(asset) => setAssets((current) => ({ ...current, [view]: asset }))}
                onLibrary={() => setPicking(view)}
                onGenerate={view === "full" ? undefined : () => generate(view)}
                generating={generating === view}
              />
            ))}
            {/* Markierungen auf jedem vorhandenen Bild: Einführung und Hand. */}
            {markerViews.length ? (
              <ToyMarkerEditor views={markerViews} value={fields} onChange={setFields} />
            ) : (
              <p className="text-[11px] text-muted-foreground">Mit einem Bild lassen sich Einführung und Hand darauf markieren.</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={onClose}>Abbrechen</Button>
            <Button size="sm" disabled={busy} onClick={save}>
              {busy ? <Loader2 className="animate-spin" /> : null} Speichern
            </Button>
          </div>
        </div>

        {picking && (
          <AssetPickDialog
            title="Bild aus der Bibliothek"
            kind="toy"
            onClose={() => setPicking(null)}
            onPick={(asset) => {
              setAssets((current) => ({ ...current, [picking]: asset }));
              setPicking(null);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}