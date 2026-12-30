// src/components/scene/PromptStudio.jsx
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookmarkPlus, Loader2, Pencil, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";
import NegativeField from "@/components/prompt/NegativeField";
import SaveSnippetDialog from "@/components/prompts/SaveSnippetDialog";
import PromptBaukasten from "@/components/scene/PromptBaukasten";
import PromptImages from "@/components/scene/PromptImages";
import PromptResult from "@/components/scene/PromptResult";
import OptionSelect from "@/components/studio/OptionSelect";
import SignedImage from "@/components/studio/SignedImage";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { assetForEditor, uploadAsset } from "@/lib/assets";
import { imageSize } from "@/lib/editorUtils";
import { checkPromptResult, editImage, estimateRun } from "@/lib/server-fns";
import { refsAusSet } from "@/lib/promptNeu.js";
import { DEFAULT_EDIT_MODEL, RESOLUTION_TIERS, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

const SEITEN = { "9:16": "9 / 16", "3:4": "3 / 4", "4:3": "4 / 3", "1:1": "1 / 1", "16:9": "16 / 9", auto: "9 / 16" };

export default function PromptStudio() {
  const [prompt, setPrompt] = useState("");
  const [negative, setNegative] = useState("");
  const [aspect, setAspect] = useState("auto");
  const [sieSet, setSieSet] = useState(null);
  const [erSet, setErSet] = useState(null);
  const [allein, setAllein] = useState(false);
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [resolution, setResolution] = useState("1K");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [cost, setCost] = useState(null);
  const [checking, setChecking] = useState(false);
  const [personAssets, setPersonAssets] = useState([]);
  const [excluded, setExcluded] = useState([]);
  const [bilder, setBilder] = useState({});
  const [builder, setBuilder] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [bauFehlt, setBauFehlt] = useState([]);
  const [gebaut, setGebaut] = useState(false);
  const queryClient = useQueryClient();

  const { data: setData } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: () => base44.entities.IdentitySet.list({ limit: 50 }),
  });
  const sets = useMemo(() => setData?.items ?? [], [setData]);

  const nameOfSet = (setId) => sets.find((row) => row.id === setId)?.name ?? "Person";
  const refCount = (set) => (set?.ref_ids ?? []).filter(Boolean).length;

  const missing = sieSet ? [] : ["sie"];

  // Personen kommen sofort aus dem Baukasten, nicht erst beim Uebernehmen.
  const uebernehmePersonen = ({ sieSet: neueSie, erSet: neuerEr, allein: neueAllein }) => {
    setSieSet(neueSie ?? null);
    setErSet(neuerEr ?? null);
    setAllein(Boolean(neueAllein));
  };

  const takeBuilt = ({ prompt: builtPrompt, negative: builtNegative, aspect: builtAspect }) => {
    if (builtPrompt !== undefined) {
      setPrompt(builtPrompt);
      setResult(null);
      setError(null);
      setSaved(false);
    }
    if (builtNegative !== undefined) setNegative(builtNegative);
    if (builtAspect) setAspect(builtAspect);
    setGebaut(true);
  };

  useEffect(() => {
    let active = true;
    const paare = [sieSet, allein ? null : erSet]
      .filter(Boolean)
      .flatMap((set) => refsAusSet(set).map((assetId) => ({ assetId, setId: set.id })));
    if (!paare.length) {
      setPersonAssets([]);
      setExcluded([]);
      return () => { active = false; };
    }
    Promise.all(paare.map(({ assetId, setId }) => base44.entities.ImageAsset.get(assetId)
      .then((asset) => ({ ...asset, setId }))
      .catch(() => null)))
      .then((list) => {
        if (!active) return;
        const gesehen = new Set();
        setPersonAssets(list.filter(Boolean).filter((a) => (gesehen.has(a.id) ? false : gesehen.add(a.id))));
      });
    return () => { active = false; };
  }, [sieSet, erSet, allein]);

  useEffect(() => {
    let active = true;
    const ids = [sieSet, allein ? null : erSet].filter(Boolean).map((set) => set.id);
    if (!ids.length) {
      setBilder({});
      return () => { active = false; };
    }
    Promise.all(ids.map((id) => {
      const set = [sieSet, erSet].find((row) => row?.id === id);
      const assetId = refsAusSet(set)[0];
      if (!assetId) return Promise.resolve(null);
      return base44.entities.ImageAsset.get(assetId)
        .then((asset) => [id, asset.thumbnail_url || asset.file_url])
        .catch(() => null);
    }))
      .then((list) => {
        if (!active) return;
        const map = {};
        list.filter(Boolean).forEach(([id, url]) => { if (url) map[id] = url; });
        setBilder(map);
      });
    return () => { active = false; };
  }, [sieSet, erSet, allein]);

  const ohneMarke = [sieSet, allein ? null : erSet].filter(Boolean).filter((set) => !refCount(set));

  const nutzbar = personAssets.filter((asset) => !excluded.includes(asset.id));
  const baseAsset = nutzbar[0] ?? null;

  const imageItems = personAssets.map((asset) => ({
    key: asset.id,
    label: asset.id === baseAsset?.id ? `${nameOfSet(asset.setId)} · Basis` : nameOfSet(asset.setId),
    required: asset.setId === sieSet?.id,
    image: { file_uri: asset.thumbnail_url || asset.file_url },
  }));
  const usableCount = nutzbar.length;
  const toggleImage = (key) => setExcluded((current) => (current.includes(key) ? current.filter((entry) => entry !== key) : [...current, key]));

  const plannedImages = usableCount ? 1 + Math.min(3, usableCount - 1) : 0;

  useEffect(() => {
    if (!plannedImages) {
      setCost(null);
      return undefined;
    }
    let active = true;
    estimateRun({ data: { model, resolution, images: plannedImages } })
      .then((res) => { if (active) setCost(res?.error ? null : { ...res, images: plannedImages }); })
      .catch(() => { if (active) setCost(null); });
    return () => { active = false; };
  }, [model, resolution, plannedImages]);

  const bauBlockt = gebaut && bauFehlt.length > 0;

  const run = async () => {
    if (!prompt.trim() || !sieSet || missing.length || bauBlockt) return;
    setBusy(true);
    setError(null);
    try {
      const usable = nutzbar;
      if (!usable.length) throw new Error("Bitte mindestens ein Bild auswählen.");
      const basisAsset = usable.find((asset) => asset.id === baseAsset?.id)
        ?? usable.find((asset) => (asset.coverage ?? []).includes("full"))
        ?? usable[0];
      const base = await assetForEditor(basisAsset);
      const references = [];
      for (const asset of usable.filter((entry) => entry.id !== basisAsset.id).slice(0, 3)) {
        references.push((await assetForEditor(asset)).dataUrl);
      }

      const finalPrompt = prompt.trim();
      const response = await editImage({
        data: { model, prompt: finalPrompt, negative, base: base.dataUrl, references, aspect, resolution },
      });
      if (response?.error) throw new Error(response.error);
      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({
        dataUrl: response.image, width, height, kind: "result",
        extra: { prompt: finalPrompt, model, resolution, name: "" },
      });
      setResult({ image: response.image, assetId: asset.id, credits: cost?.credits });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      setChecking(true);
      checkPromptResult({ data: { resultAssetId: asset.id, identityAssetId: basisAsset.id } })
        .then((check) => { if (check && !check.error) setResult((current) => (current ? { ...current, ...check } : current)); })
        .catch(() => {})
        .finally(() => setChecking(false));
      if (!saved) {
        await base44.entities.PromptSnippet.create({
          title: (finalPrompt.split("\n")[0] || "Prompt").slice(0, 60),
          text: finalPrompt,
          negative,
          target_model: model,
          tags: [],
          is_favorite: false,
          usage_count: 0,
        }).then(() => { setSaved(true); queryClient.invalidateQueries({ queryKey: ["snippets"] }); }).catch(() => {});
      }
    } catch (thrown) {
      setError(String(thrown?.message ?? thrown));
    } finally {
      setBusy(false);
    }
  };

  const vorschauBild = nutzbar[0] ?? null;

  return (
    <div className="flex flex-col md:h-full md:overflow-y-auto lg:overflow-hidden">
      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(340px,2fr)_3fr] lg:divide-x">
        <section className="flex min-h-0 flex-col px-4 md:px-5 lg:overflow-y-auto">
          <div className="flex-1 space-y-4 pb-4">
            <div>
              <Button
                type="button"
                className="w-full gap-2"
                variant={builder ? "secondary" : "default"}
                onClick={() => setBuilder((open) => !open)}
              >
                <Pencil />
                {builder ? "Baukasten schließen" : "Prompt bauen"}
              </Button>
              {builder && (
                <div className="mt-2">
                  <PromptBaukasten
                    onTake={takeBuilt}
                    onMissing={setBauFehlt}
                    onPersonen={uebernehmePersonen}
                    onClose={() => setBuilder(false)}
                  />
                </div>
              )}
            </div>

            <div>
              <p className="mb-1.5 text-[13px] text-muted-foreground">Prompt · {prompt.length} Zeichen</p>
              <Textarea
                value={prompt}
                onChange={(event) => { setPrompt(event.target.value); setGebaut(false); }}
                rows={8}
                placeholder="Prompt hier schreiben oder oben bauen"
                className="font-mono text-[12px]"
              />
            </div>
            <NegativeField id="promptstudio-negative" value={negative} onChange={setNegative} />

            <div>
              <p className="mb-1.5 text-[13px] text-muted-foreground">Personen im Bild</p>
              <p className={`mb-2 rounded-lg border px-2.5 py-1.5 text-[12px] ${missing.length ? "border-amber-500/40 bg-amber-500/5" : "bg-secondary/40"}`}>
                {sieSet ? `${nameOfSet(sieSet.id)} ist gesetzt.` : "Es fehlt noch: sie. Unter Feld 1 im Baukasten wählen."}
                {allein ? " Sie ist allein im Bild, dein Bild geht nicht mit." : erSet ? ` ${nameOfSet(erSet.id)} läuft automatisch mit.` : " Kein Mann gesetzt."}
              </p>

              <div className="flex gap-1.5">
                {sieSet && (
                  <span className="relative h-16 w-14 overflow-hidden rounded-lg border-2 border-primary">
                    {bilder[sieSet.id] ? (
                      <SignedImage image={{ file_uri: bilder[sieSet.id] }} className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center bg-secondary text-[11px] text-muted-foreground">
                        {String(nameOfSet(sieSet.id)).slice(0, 2)}
                      </span>
                    )}
                  </span>
                )}
                {erSet && (
                  <span className={`relative h-16 w-14 overflow-hidden rounded-lg border-2 border-border ${allein ? "opacity-50" : ""}`}>
                    {bilder[erSet.id] ? (
                      <SignedImage image={{ file_uri: bilder[erSet.id] }} className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center bg-secondary text-[11px] text-muted-foreground">
                        {String(nameOfSet(erSet.id)).slice(0, 2)}
                      </span>
                    )}
                  </span>
                )}
              </div>
            </div>

            {sieSet && !allein && (
              <p className={`rounded-lg border px-2.5 py-1.5 text-[12px] ${ohneMarke.length ? "border-amber-500/40 bg-amber-500/5" : "bg-secondary/40 text-muted-foreground"}`}>
                {ohneMarke.length
                  ? `${ohneMarke.map((set) => nameOfSet(set.id)).join(" und ")} hat noch kein Referenzfoto. Solange gilt der ganze Ordner. Unter Referenzen die Fotos markieren, die mitgehen sollen.`
                  : "Es gehen nur die markierten Referenzfotos mit."}
              </p>
            )}

            {sieSet && <PromptImages items={imageItems} excluded={excluded} onToggle={toggleImage} />}

            <Button
              type="button"
              size="sm"
              variant="outline"
              className="gap-2"
              disabled={!prompt.trim()}
              onClick={() => setSaving(true)}
            >
              <BookmarkPlus /> In Bibliothek speichern
            </Button>

            <div className="grid grid-cols-2 gap-2 md:gap-3">
              <OptionSelect label="Modell (Pflicht)" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} placeholder="Bitte wählen" />
              <OptionSelect label="Auflösung" value={resolution} onChange={setResolution} options={RESOLUTION_TIERS} />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[13px] text-muted-foreground">Format</span>
              {["auto", "9:16", "3:4", "4:3", "1:1", "16:9"].map((wert) => (
                <Button
                  key={wert}
                  type="button"
                  size="sm"
                  variant={aspect === wert ? "secondary" : "outline"}
                  onClick={() => setAspect(wert)}
                >
                  {wert === "auto" ? "wie das Bild" : wert}
                </Button>
              ))}
            </div>

            {error && <p className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm">{error}</p>}
          </div>

          <div className="sticky bottom-0 border-t bg-background py-3">
            {prompt.trim() && (
              <div className="mb-2 flex gap-2">
                <div
                  className="relative w-16 shrink-0 overflow-hidden rounded-lg border bg-secondary"
                  style={{ aspectRatio: SEITEN[aspect] ?? "9 / 16" }}
                >
                  {vorschauBild ? (
                    <SignedImage image={{ file_uri: vorschauBild.thumbnail_url || vorschauBild.file_url }} className="h-full w-full object-cover" />
                  ) : null}
                  <span className="absolute inset-x-0 bottom-0 bg-black/60 text-center text-[10px] text-white">
                    {aspect === "auto" ? "wie Bild" : aspect}
                  </span>
                </div>
                <p className="line-clamp-4 flex-1 text-[11px] leading-snug text-muted-foreground">{prompt}</p>
              </div>
            )}
            {!prompt.trim() && <p className="mb-2 text-[12px] text-muted-foreground">Es fehlt noch: Prompt.</p>}
            {missing.length > 0 && <p className="mb-2 text-[12px] text-muted-foreground">Es fehlt noch: {missing.join(" und ")}.</p>}
            {sieSet && !usableCount && <p className="mb-2 text-[12px] text-muted-foreground">Es fehlt noch: ein ausgewähltes Bild.</p>}
            {bauBlockt && (
              <p className="mb-2 rounded-lg border border-amber-500/40 bg-amber-500/5 px-2.5 py-1.5 text-[12px]">
                Im Baukasten fehlt noch: {bauFehlt.join(", ")}. Erst im Baukasten wählen, dann übernehmen.
              </p>
            )}
            {cost && (
              <p className="mb-2 flex items-center justify-between text-[12px] text-muted-foreground">
                <span>{cost.images} Bilder · {model} · {aspect === "auto" ? "Format wie das Bild" : aspect}</span>
                <span>≈ {cost.credits} Credits</span>
              </p>
            )}
            <Button
              type="button"
              className="h-12 w-full gap-2 text-base md:h-11 md:text-[15px]"
              disabled={busy || !usableCount || !prompt.trim() || missing.length > 0 || bauBlockt}
              onClick={run}
            >
              {busy ? <Loader2 className="animate-spin" /> : <Send />}
              {busy
                ? "Läuft …"
                : missing.length
                  ? "Personen fehlen"
                  : bauBlockt
                    ? "Im Baukasten fehlt etwas"
                    : !usableCount || !prompt.trim()
                      ? "Bitte auswählen"
                      : "Senden"}
            </Button>
          </div>
        </section>

        <section className="min-h-0 px-4 pb-8 pt-4 md:px-5 lg:overflow-y-auto lg:pt-6">
          <PromptResult result={result} checking={checking} credits={result?.credits} />
        </section>
      </div>

      {saving && (
        <SaveSnippetDialog text={prompt.trim()} negative={negative} model={model} onClose={() => setSaving(false)} />
      )}
    </div>
  );
}