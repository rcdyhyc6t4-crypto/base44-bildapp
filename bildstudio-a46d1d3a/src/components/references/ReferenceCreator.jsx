import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import ReferenceUploads from "@/components/references/ReferenceUploads";
import NegativeField from "@/components/prompt/NegativeField";
import SignedImage from "@/components/studio/SignedImage";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PUBIC_HAIR } from "@/lib/sceneCatalog";
import { renderReference, saveReferenceSet } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, RESOLUTION_TIERS, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

const COUNT_OPTIONS = [["0", "keine"], ["1", "1 Bild"], ["2", "2 Bilder"], ["3", "3 Bilder"], ["4", "4 Bilder"]];
const KINDS = [["her", "Sie"], ["him", "Du"]];
// Ohne oder mit Schamhaar, und wenn mit: welche Form.
const PUBIC_LABELS = { shaved: "Ohne (rasiert)", stubble: "Stoppeln", strip: "Streifen", short: "Getrimmt", natural: "Wild", full: "Voll" };
const PUBIC_OPTIONS = PUBIC_HAIR.map((entry) => [entry.id, PUBIC_LABELS[entry.id] ?? entry.label]);
// Ein Bild, das die Anatomieprüfung nicht besteht, wird einmal neu erzeugt.
const MAX_TRIES = 2;

const errorText = (error) => {
  if (error?.status === 402) return "Dein Venice-Guthaben ist leer. Bitte im Venice-Dashboard aufladen.";
  if (error?.status === 413) return "Zu viele Bilder. Bitte eine Referenz weniger wählen.";
  if (error?.status === 429) return "Gerade zu viele Anfragen. Bitte kurz warten und nochmal versuchen.";
  return error?.error || "Das Erstellen hat nicht geklappt. Bitte nochmal versuchen.";
};

export default function ReferenceCreator() {
  const [name, setName] = useState("");
  const [kind, setKind] = useState("her");
  const [instruction, setInstruction] = useState("");
  const [negative, setNegative] = useState("");
  const [bodies, setBodies] = useState([]);
  const [faces, setFaces] = useState([]);
  const [bodyShots, setBodyShots] = useState("2");
  const [faceShots, setFaceShots] = useState("2");
  // Referenzen sind immer nackt; nur das Schamhaar ist wählbar.
  const [pubic, setPubic] = useState("shaved");
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [resolution, setResolution] = useState("1K");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState("");
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const queryClient = useQueryClient();

  const run = async () => {
    if (!name.trim()) return toast.error("Bitte erst einen Namen vergeben.");
    if (!bodies.length && !faces.length) return toast.error("Bitte erst Körper- oder Gesichtsbilder wählen.");
    const shots = [
      ...Array.from({ length: Number(bodyShots) }, (_, index) => ["body", index]),
      ...Array.from({ length: Number(faceShots) }, (_, index) => ["face", index]),
    ];
    if (!shots.length) return toast.error("Bitte mindestens ein Bild zum Erstellen wählen.");

    setBusy(true);
    setError(null);
    setResult({ assets: [], credits: 0, rejected: 0 });
    const assets = [];
    let credits = 0;
    let rejected = 0;
    try {
      for (const [shot, index] of shots) {
        const label = shot === "body" ? "Ganzkörper" : "Gesicht";
        let accepted = null;
        for (let attempt = 1; attempt <= MAX_TRIES && !accepted; attempt += 1) {
          setStep(`${assets.length + 1} von ${shots.length}: ${label} ${index + 1}${attempt > 1 ? " · neuer Versuch" : ""}`);
          const response = await renderReference({
            data: {
              model, resolution, name: name.trim(), instruction: instruction.trim(), negative, shot, index,
              kind, pubic,
              bodyAssetIds: bodies.map((asset) => asset.id),
              faceAssetIds: faces.map((asset) => asset.id),
            },
          });
          if (response.error) return setError(response);
          credits += response.credits_estimate ?? 0;
          // Falsche Anatomie wird nicht als Referenz verwendet.
          if (response.asset.anatomy === "fail") {
            rejected += 1;
            setResult({ assets: [...assets], credits, rejected });
            continue;
          }
          accepted = response.asset;
        }
        if (accepted) {
          assets.push(accepted);
          setResult({ assets: [...assets], credits, rejected });
        }
      }

      if (!assets.length) {
        setError({ status: 0, error: "Kein Bild hat die Anatomieprüfung bestanden. Bitte Modell wechseln oder erneut versuchen." });
        return;
      }

      setStep("Wird gespeichert …");
      const saved = await saveReferenceSet({
        data: { name: name.trim(), kind, assetIds: assets.map((asset) => asset.id), isDefault: true },
      });
      if (saved.error) return setError(saved);

      // Hier erzeugte Bilder sind Referenzfotos: sie wandern in die
      // Referenzliste des Satzes und gehen bei jeder Erstellung mit.
      const neu = assets.map((asset) => asset.id);
      await Promise.all(neu.map((id) => base44.entities.ImageAsset.update(id, { ref: true }).catch(() => {})));
      const alle = await base44.entities.IdentitySet.list({ limit: 50 }).catch(() => ({ items: [] }));
      const eigener = (alle.items ?? []).find(
        (row) => String(row.name ?? "").trim() === name.trim() && (row.kind ?? "her") === kind,
      );
      if (eigener) {
        await base44.entities.IdentitySet.update(eigener.id, {
          ref_ids: [...new Set([...(eigener.ref_ids ?? []), ...neu])],
          asset_ids: [...new Set([...(eigener.asset_ids ?? []), ...neu])],
        }).catch(() => {});
      }

      setResult({ assets, credits, rejected, setName: name.trim() });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      queryClient.invalidateQueries({ queryKey: ["identity-sets"] });
      toast.success(rejected
        ? `„${name.trim()}" ist gespeichert, ${rejected} Bilder mit falscher Anatomie wurden verworfen.`
        : `„${name.trim()}" ist gespeichert, die Bilder sind Referenzfotos.`);
    } catch {
      setError({ status: 0, error: "Das Erstellen hat nicht geklappt. Bitte nochmal versuchen." });
    } finally {
      setBusy(false);
      setStep("");
    }
  };

  return (
    <div className="space-y-4 rounded-xl border p-4">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <p className="mb-1.5 text-[13px] text-muted-foreground">Name der Referenz</p>
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="z. B. Lea" maxLength={60} className="h-11 md:h-9" />
        </div>
        <div>
          <p className="mb-1.5 text-[13px] text-muted-foreground">Person</p>
          <div className="flex gap-1.5">
            {KINDS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setKind(id)}
                className={`h-11 rounded-md border px-4 text-[13px] md:h-9 ${kind === id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ReferenceUploads bodies={bodies} faces={faces} onBodies={setBodies} onFaces={setFaces} disabled={busy} />

      <div>
        <p className="mb-1.5 text-[13px] text-muted-foreground">Positiv-Prompt · wie soll die Person geändert oder erstellt werden?</p>
        <Textarea
          value={instruction}
          onChange={(event) => setInstruction(event.target.value)}
          placeholder="z. B. Die Person ist 28, sportlich, lange braune Haare, natürliches Make-up"
          maxLength={1500}
          rows={4}
        />
        <p className="mt-1 text-[12px] text-muted-foreground">
          Gesicht, Haare, Körper und Proportionen bleiben gesperrt und ändern sich nicht. Jedes Bild entsteht nackt im
          gleichen Format: ganz im Bild, grauer Hintergrund, gleichmäßiges Licht. Geprüft werden Anatomie, Nacktheit und
          die gewählte Schambehaarung; fehlerhafte Bilder werden nicht als Referenz übernommen.
        </p>
      </div>

      <NegativeField id="reference-negative" value={negative} onChange={setNegative} disabled={busy} />

      {kind === "her" && (
        <div className="md:max-w-xs">
          <OptionSelect label="Schamhaar" value={pubic} onChange={setPubic} options={PUBIC_OPTIONS} />
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
        <OptionSelect label="Ganzkörperbilder" value={bodyShots} onChange={setBodyShots} options={COUNT_OPTIONS} />
        <OptionSelect label="Gesichtsbilder" value={faceShots} onChange={setFaceShots} options={COUNT_OPTIONS} />
        <OptionSelect label="Modell" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} />
        <OptionSelect label="Auflösung" value={resolution} onChange={setResolution} options={RESOLUTION_TIERS} />
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm">
          <p className="font-medium">{errorText(error)}</p>
          {error.status && !error.error ? <p className="mt-1 text-[13px] text-muted-foreground">Status {error.status}</p> : null}
        </div>
      )}

      <Button type="button" className="h-12 w-full gap-2 text-base md:h-10 md:text-[15px]" disabled={busy} onClick={run}>
        {busy ? <Loader2 className="animate-spin" /> : <Wand2 />}
        {busy ? step || "Läuft …" : result?.assets?.length ? "Weitere Referenzen erstellen" : "Referenzen erstellen"}
      </Button>

      {result?.assets?.length ? (
        <div className="space-y-2">
          <p className="text-[13px] text-muted-foreground">
            {result.assets.length} Bilder{result.setName ? ` für „${result.setName}"` : ""}{result.credits ? ` · ≈ ${result.credits} Credits` : ""}
            {result.rejected ? ` · ${result.rejected} wegen Anatomie verworfen` : ""}
          </p>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {result.assets.map((asset) => (
              <figure key={asset.id} className="overflow-hidden rounded-lg border">
                <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="aspect-[3/4] w-full object-cover" />
                <figcaption className="space-y-1 p-1.5">
                  <p className="text-[11px] text-muted-foreground">{asset.name}</p>
                  <p className={`text-[11px] ${asset.anatomy === "ok" ? "text-green-600" : "text-muted-foreground"}`}>
                    {asset.anatomy === "ok" ? "Anatomie ok" : asset.anatomy === "none" ? "nicht geprüft" : "Anatomie fehlerhaft"}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}