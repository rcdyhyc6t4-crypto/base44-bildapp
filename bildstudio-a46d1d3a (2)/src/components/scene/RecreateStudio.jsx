import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import NegativeField from "@/components/prompt/NegativeField";
import AssetSlot from "@/components/scene/AssetSlot";
import GatedChips from "@/components/scene/GatedChips";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { assetForEditor, uploadAsset } from "@/lib/assets";
import { checkBeforeSend } from "@/lib/checkBeforeSend";
import { downloadImage, imageSize } from "@/lib/editorUtils";
import { markPending } from "@/lib/pendingPrompt";
import { HEAD_MODES } from "@/lib/sceneCatalog";
import { checkRecreate, prepareRecreate, runRecreate } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, RESOLUTION_TIERS, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

const DEFAULTS = { model: DEFAULT_EDIT_MODEL, resolution: "2K", headMode: "as_in_template", extras: "", negative: "" };

// V: Modus "Vorlage nachstellen". Die Vorlage liefert alles, getauscht werden nur Personen und Raum.
export default function RecreateStudio() {
  const [template, setTemplate] = useState([]);
  const [her, setHer] = useState([]);
  const [him, setHim] = useState([]);
  const [env, setEnv] = useState([]);
  const [toy, setToy] = useState([]);
  const [settings, setSettings] = useState(DEFAULTS);
  const [promptEn, setPromptEn] = useState("");
  const [promptDe, setPromptDe] = useState("");
  const [hasMan, setHasMan] = useState(true);
  const [warnings, setWarnings] = useState([]);
  const [credits, setCredits] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [picking, setPicking] = useState(null);
  const queryClient = useQueryClient();

  const ids = {
    templateAssetId: template[0]?.id ?? "",
    herAssetId: her[0]?.id ?? "",
    himAssetId: him[0]?.id ?? null,
    envAssetId: env[0]?.id ?? "",
    toyAssetId: toy[0]?.id ?? null,
  };
  const ready = Boolean(ids.templateAssetId && ids.herAssetId && ids.envAssetId);

  const build = async () => {
    if (!ready) return toast.error("Vorlage, sie und der Raum sind Pflicht.");
    setBusy(true);
    setError(null);
    try {
      const built = await prepareRecreate({ data: { ...settings, ...ids } });
      if (built.error) return setError(built);
      setPromptEn(built.prompt_en);
      setPromptDe(built.prompt_de);
      setHasMan(built.has_man !== false);
      setWarnings(built.warnings ?? []);
      setCredits(built.credits_estimate ?? null);
      markPending(true);
    } catch {
      setError({ status: 0, error: "Prompt bauen hat nicht geklappt." });
    } finally {
      setBusy(false);
    }
  };

  const run = async (promptText) => {
    setBusy(true);
    setError(null);
    try {
      // Vor dem Absenden prüfen: der gebaute Prompt wird notfalls verbessert.
      const gate = await checkBeforeSend({ model: settings.model, prompt: promptText });
      if (gate.problems.length) toast(gate.problems[0]);
      const finalPrompt = gate.prompt;
      const response = await runRecreate({
        data: { model: settings.model, prompt: finalPrompt, negative: settings.negative, resolution: settings.resolution, hasMan, ...ids },
      });
      if (response.error) return setError(response);
      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({
        dataUrl: response.image, width, height, kind: "result",
        extra: { prompt: finalPrompt, model: settings.model, resolution: settings.resolution },
      });
      const record = await base44.entities.Run.create({
        scene_id: "mode_recreate", mode: "mode_recreate", prompt_en: finalPrompt, model: settings.model,
        resolution: settings.resolution, asset_id: asset.id, parent_asset_id: ids.templateAssetId,
        env_asset_id: ids.envAssetId, identity_asset_id: ids.herAssetId, identity_asset_id_him: ids.himAssetId ?? "",
        credits_estimate: response.credits_estimate ?? null, created_at: new Date().toISOString(),
      });
      setResult({ image: response.image, assetId: asset.id, width, height, credits: response.credits_estimate ?? null });
      markPending(false);
      queryClient.invalidateQueries({ queryKey: ["assets"] });

      // V17: Pose und Personen gegen die Vorlage prüfen.
      const check = await checkRecreate({
        data: {
          resultAssetId: asset.id, templateAssetId: ids.templateAssetId, herAssetId: ids.herAssetId,
          himAssetId: ids.himAssetId, headMode: settings.headMode,
        },
      }).catch(() => null);
      if (check && !check.error) {
        const pose = (check.findings ?? []).find((finding) => finding.assertion === "pose_match");
        const persons = (check.findings ?? []).find((finding) => finding.assertion === "persons_match");
        // X7: head_visible ist ein harter FAIL, sobald ein Kopf gefordert war.
        const head = (check.findings ?? []).find((finding) => finding.assertion === "head_visible");
        const verdictPose = pose ? (pose.result === "ok" ? "ok" : "fail") : "none";
        const verdictPersons = persons ? (persons.result === "ok" ? "ok" : "fail") : "none";
        const verdictHead = head ? (head.result === "ok" ? "ok" : "fail") : "none";
        await base44.entities.Run.update(record.id, { verdict_anatomy: verdictPose, findings: check.findings }).catch(() => {});
        setResult((current) => (current ? { ...current, verdictPose, verdictPersons, verdictHead, findings: check.findings } : current));
      }
    } catch (thrown) {
      // Der Grund wird benannt, sonst sucht man ihn im Dunkeln.
      const raw = thrown?.data?.error || thrown?.data?.message || thrown?.message || thrown;
      setError({ status: 0, error: `Der Lauf hat nicht geklappt: ${String(typeof raw === "string" ? raw : JSON.stringify(raw)).slice(0, 300)}`, retryable: true });
    } finally {
      setBusy(false);
    }
  };

  const send = async () => {
    if (busy) return;
    if (!promptEn.trim()) return toast.error("Bitte erst den Prompt bauen.");
    await run(promptEn.trim());
  };

  // V18: persons_match = FAIL wiederholt mit verschärftem Block.
  const stricter = async () => {
    if (busy) return;
    const strict = `Faces and bodies must come from the references only, never from image 1. ${promptEn.trim()}`;
    setPromptEn(strict);
    await run(strict);
  };

  const takeAsset = async (record) => {
    const row = picking;
    setPicking(null);
    const source = await assetForEditor(record);
    if (row === "template") setTemplate([source]);
    if (row === "her") setHer([source]);
    if (row === "him") setHim([source]);
    if (row === "env") setEnv([source]);
    if (row === "toy") setToy([source]);
  };

  return (
    <div className="flex flex-col md:h-full md:overflow-y-auto lg:overflow-hidden">
      <div className="flex h-16 shrink-0 items-center gap-3 px-4 md:px-5">
        <h1 className="text-xl md:text-2xl">Vorlage nachstellen</h1>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-[13px] text-primary">mode_recreate</span>
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(340px,2fr)_3fr] lg:divide-x">
        <section className="flex min-h-0 flex-col px-4 md:px-5 lg:overflow-y-auto">
          <div className="flex-1 space-y-4 pb-4">
            <AssetSlot label="Vorlagenbild (Pflicht)" value={template} onChange={setTemplate} onPick={() => setPicking("template")} />
            <AssetSlot label="Sie-Referenz (Pflicht)" value={her} onChange={setHer} onPick={() => setPicking("her")} />
            <AssetSlot label="Er-Referenz (Pflicht, wenn ein Mann dabei ist)" value={him} onChange={setHim} onPick={() => setPicking("him")} />
            <AssetSlot label="Umfeldbild (Pflicht)" value={env} onChange={setEnv} onPick={() => setPicking("env")} />
            <AssetSlot label="Toy-Bild (optional, nur Farbe)" value={toy} onChange={setToy} onPick={() => setPicking("toy")} />

            {/* X1: Kopfhaltung. Ohne Kopfwunsch gilt der Kopf der Vorlage. */}
            <GatedChips
              label="Kopf"
              value={settings.headMode}
              onChange={(headMode) => setSettings((current) => ({ ...current, headMode }))}
              options={HEAD_MODES}
              hint={settings.headMode === "as_in_template"
                ? "Zeigt die Vorlage keinen Kopf, entfällt die Gesichtsprüfung."
                : "Zwei Gesichtsreferenzen nötig: Sie und Er. Der Ausschnitt darf weiter werden."}
            />

            <div className="grid grid-cols-2 gap-2 md:gap-3">
              <OptionSelect label="Modell" value={settings.model} onChange={(model) => setSettings((current) => ({ ...current, model }))} options={VENICE_EDIT_MODEL_OPTIONS} />
              <OptionSelect label="Auflösung" value={settings.resolution} onChange={(resolution) => setSettings((current) => ({ ...current, resolution }))} options={RESOLUTION_TIERS} />
            </div>

            <div>
              <label htmlFor="recreate-extras" className="mb-1.5 block text-[13px] text-muted-foreground">Extras</label>
              <Textarea
                id="recreate-extras"
                value={settings.extras}
                onChange={(event) => setSettings((current) => ({ ...current, extras: event.target.value }))}
                className="min-h-20 text-base md:text-sm"
                placeholder="Zusätze, zählen voll ins Zeichenbudget."
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="secondary" disabled={busy} onClick={build}>Prompt bauen</Button>
            </div>

            {promptEn && (
              <div className="space-y-1">
                <p className="text-[13px] text-muted-foreground">Positiv-Prompt englisch</p>
                <Textarea value={promptEn} onChange={(event) => setPromptEn(event.target.value)} className="min-h-28 text-base md:text-sm" />
                <p className="text-[12px] text-muted-foreground">{promptEn.length} Zeichen</p>
                <p className="text-[12px] text-muted-foreground">{promptDe}</p>
              </div>
            )}

            <NegativeField
              id="recreate-negative"
              value={settings.negative}
              onChange={(value) => setSettings((current) => ({ ...current, negative: value }))}
              disabled={busy}
            />

            {credits != null && <p className="text-[13px] text-muted-foreground">Geschätzt: ≈ {credits} Credits</p>}

            {warnings.length > 0 && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-3 text-[13px]">
                {warnings.map((warning) => <p key={warning}>{warning}</p>)}
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm">
                <p className="font-medium">{error.error}</p>
                {error.status ? <p className="mt-1 text-[13px] text-muted-foreground">Status {error.status}</p> : null}
                {(error.retryable || error.status === 429 || error.status >= 500) && (
                  <Button type="button" size="sm" variant="outline" className="mt-2" disabled={busy} onClick={send}>Wiederholen</Button>
                )}
              </div>
            )}
          </div>

          <div className="sticky bottom-0 border-t bg-background py-3">
            <Button type="button" className="h-12 w-full gap-2 text-base md:h-11 md:text-[15px]" disabled={busy || !ready} onClick={send}>
              {busy ? <Loader2 className="animate-spin" /> : <Send />}
              {busy ? "Läuft …" : ready ? "Senden" : "Vorlage, sie und Raum fehlen"}
            </Button>
          </div>
        </section>

        <section className="min-h-0 px-4 pb-8 pt-4 md:px-5 lg:overflow-y-auto lg:pt-6">
          {!result ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border bg-secondary/40 px-6 py-20 text-center text-sm text-muted-foreground">
              Hier erscheint dein Ergebnis.
            </div>
          ) : (
            <div className="space-y-3">
              <img src={result.image} alt="Ergebnis" className="mx-auto max-h-[70dvh] w-auto max-w-full rounded-xl border object-contain" />
              <div className="flex flex-wrap items-center gap-2">
                {result.verdictPose === "ok" && <span className="rounded-full bg-green-600 px-3 py-1 text-[13px] text-white">Pose stimmt</span>}
                {result.verdictPose === "fail" && <span className="rounded-full bg-red-600 px-3 py-1 text-[13px] text-white">Vorlage zu komplex, engeren Ausschnitt wählen</span>}
                {result.verdictPersons === "ok" && <span className="rounded-full bg-green-600 px-3 py-1 text-[13px] text-white">Personen stimmen</span>}
                {result.verdictPersons === "fail" && <span className="rounded-full bg-red-600 px-3 py-1 text-[13px] text-white">Personen weichen ab</span>}
                {result.verdictHead === "ok" && <span className="rounded-full bg-green-600 px-3 py-1 text-[13px] text-white">Kopf im Bild</span>}
                {result.verdictHead === "fail" && <span className="rounded-full bg-red-600 px-3 py-1 text-[13px] text-white">Kopf fehlt oder sitzt nicht</span>}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(result.verdictPersons === "fail" || result.verdictHead === "fail") && (
                  <Button size="sm" variant="default" disabled={busy} onClick={stricter}>Wiederholen, strenger</Button>
                )}
                <Button size="sm" variant="outline" onClick={() => downloadImage(result.image)}>Herunterladen</Button>
                {result.credits != null && <span className="text-[13px] text-muted-foreground">≈ {result.credits} Credits</span>}
              </div>
            </div>
          )}
        </section>
      </div>

      {picking && (
        <AssetPickDialog
          title="Aus Bibliothek"
          only={picking === "env" ? ["environment"] : picking === "toy" ? ["toy"] : ["upload", "result", "template"]}
          onClose={() => setPicking(null)}
          onPick={takeAsset}
        />
      )}
    </div>
  );
}