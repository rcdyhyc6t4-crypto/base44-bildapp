import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Library, Save, WandSparkles } from "lucide-react";
import { toast } from "sonner";
import AssetPicker from "@/components/editor/AssetPicker";
import NegativeField from "@/components/prompt/NegativeField";
import MaskEditor from "@/components/editor/MaskEditor";
import PromptWriter from "@/components/editor/PromptWriter";
import ResultView from "@/components/editor/ResultView";
import SaveSnippetDialog from "@/components/prompts/SaveSnippetDialog";
import SnippetPickerDialog from "@/components/prompts/SnippetPickerDialog";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { assetForEditor, takePrompt, uploadAsset } from "@/lib/assets";
import { checkBeforeSend } from "@/lib/checkBeforeSend";
import { headMask, imageSize } from "@/lib/editorUtils";
import { editImage, getEditModel } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

const RESOLUTIONS = [["1K", "1K"], ["2K", "2K (Standard)"], ["4K", "4K"]];

const PHOTO_REAL = "Shot on 35mm film, f/1.8, shallow depth of field, soft overcast daylight, visible skin pores, small blemishes, slight camera noise, muted natural color grading, unretouched. No skin smoothing, no plastic skin, no HDR, no oversaturation, no airbrush, no perfect symmetry.";

// Every asset carries its picture either as data URL or as preview.
const pictureOf = (item) => item.dataUrl ?? item.preview;

const errorText = (error) => {
  if (error.status === 402) return "Dein Venice-Guthaben ist leer. Bitte im Venice-Dashboard aufladen.";
  if (error.status === 429) return "Gerade zu viele Anfragen. Bitte kurz warten und nochmal versuchen.";
  if (error.status === 413) return "Zu viele oder zu große Bilder. Bitte Referenzbilder reduzieren.";
  return error.error;
};

export default function Editor({ initialBase = null, initialRefs = [] }) {
  const [base, setBase] = useState([]);
  const [refs, setRefs] = useState([]);
  const [mask, setMask] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [negative, setNegative] = useState("");
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [aspect, setAspect] = useState("auto");
  const [resolution, setResolution] = useState("2K");
  const [photoReal, setPhotoReal] = useState(false);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(Boolean(initialBase) || initialRefs.length > 0);
  const [writerSignal, setWriterSignal] = useState(0);
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();

  const { data: info } = useQuery({ queryKey: ["edit-model", model], queryFn: () => getEditModel({ data: { model } }) });

  const baseAsset = base[0] ?? null;
  const slots = Math.max(0, (info?.maxInputImages ?? 3) - 1 - (mask ? 1 : 0));
  const limitChars = info?.promptCharacterLimit ?? 1500;
  const aspects = info?.aspectRatios?.length ? info.aspectRatios : ["auto"];

  useEffect(() => {
    const handed = takePrompt();
    if (!handed?.text) return;
    setPrompt(handed.text);
    // Der Negativ-Teil kommt getrennt mit und füllt sein eigenes Feld.
    if (handed.negative) setNegative(handed.negative);
    if (handed.model) setModel(handed.model);
  }, []);

  useEffect(() => {
    if (!initialBase && !initialRefs.length) return;
    let active = true;
    Promise.all([initialBase ? assetForEditor(initialBase) : null, ...initialRefs.map(assetForEditor)])
      .then(([first, ...rest]) => {
        if (!active) return;
        if (first) setBase([first]);
        setRefs(rest.filter(Boolean));
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [initialBase, initialRefs]);

  useEffect(() => {
    if (refs.length <= slots) return;
    setRefs((current) => current.slice(0, slots));
  }, [slots, refs.length]);

  const send = async (text = prompt) => {
    if (!baseAsset || !text.trim() || busy) return;
    setBusy(true);
    setError(null);
    const finalPrompt = photoReal ? `${text.trim()}\n\n${PHOTO_REAL}` : text.trim();
    // Vor dem Absenden prüfen: der Prompt wird notfalls verbessert.
    const gate = await checkBeforeSend({ model, prompt: finalPrompt });
    if (gate.problems.length) toast(gate.problems[0]);
    if (gate.prompt !== finalPrompt) setPrompt(gate.prompt);
    const payload = {
      model,
      prompt: gate.prompt,
      negative,
      base: pictureOf(baseAsset),
      mask: mask ?? null,
      references: refs.map(pictureOf),
      aspect,
      resolution,
    };
    try {
      let response = await editImage({ data: payload });
      // One single retry after five seconds, only when Venice marks the error as retryable.
      if (response.status === 422 && response.retryable) {
        await new Promise((resolve) => setTimeout(resolve, 5000));
        response = await editImage({ data: payload });
      }
      if (response.error) return setError(response);
      const { width, height } = await imageSize(response.image);
      // The picture stays on screen even when saving it to the library fails.
      setResult({ image: response.image, width, height, assetId: null });
      try {
        const asset = await uploadAsset({ dataUrl: response.image, width, height, kind: "result" });
        setResult({ image: response.image, width, height, assetId: asset.id });
        queryClient.invalidateQueries({ queryKey: ["assets"] });
      } catch {
        toast.error("Das Bild ist da, konnte aber nicht in die Bibliothek gespeichert werden.");
      }
    } catch {
      setError({ status: 0, error: "Die Bearbeitung hat nicht geklappt. Bitte nochmal versuchen.", retryable: true });
    } finally {
      setBusy(false);
    }
  };

  const asNewBase = () => {
    if (!result) return;
    setBase([{ id: result.assetId ?? crypto.randomUUID(), preview: result.image, dataUrl: result.image, width: result.width, height: result.height }]);
    setRefs([]);
    setMask(null);
  };

  const faceRedraw = async () => {
    if (!result || busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await editImage({
        data: {
          model: "firered-image-edit",
          prompt: "Übernimm das Gesicht aus dem Referenzbild unverändert, alles andere bleibt gleich.",
          base: result.image,
          mask: headMask(result.width, result.height),
          references: [pictureOf(baseAsset)],
          aspect: "auto",
          resolution: "2K",
        },
      });
      if (response.error) return setError(response);
      const { width, height } = await imageSize(response.image);
      setResult({ image: response.image, width, height, assetId: null });
      try {
        const asset = await uploadAsset({ dataUrl: response.image, width, height, kind: "result" });
        setResult({ image: response.image, width, height, assetId: asset.id });
        queryClient.invalidateQueries({ queryKey: ["assets"] });
      } catch {
        toast.error("Das Bild ist da, konnte aber nicht in die Bibliothek gespeichert werden.");
      }
    } catch {
      setError({ status: 0, error: "Gesicht nachziehen hat nicht geklappt. Bitte nochmal versuchen.", retryable: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col md:h-full md:overflow-y-auto lg:overflow-hidden">
      <div className="flex h-16 shrink-0 items-center gap-1 px-4 md:px-5"><h1 className="text-xl md:text-2xl">Bild bearbeiten</h1></div>
      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(340px,2fr)_3fr] lg:divide-x">
        <section className="flex min-h-0 flex-col px-4 md:px-5 lg:overflow-y-auto">
          <div className="flex-1 space-y-4 pb-4">
            {loading ? (
              <p className="flex items-center gap-2 rounded-lg border bg-secondary/40 p-4 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Bild wird geladen …</p>
            ) : (
              <AssetPicker label="Basisbild (Pflicht)" max={1} value={base} onChange={setBase} />
            )}

            {!loading && (
              <AssetPicker
                label="Referenzbilder (optional)"
                max={slots}
                value={refs}
                onChange={setRefs}
                hint={slots === 0 ? "Dieses Modell hat mit Maske keinen Platz für weitere Bilder." : undefined}
              />
            )}

            {baseAsset && <MaskEditor base={{ ...baseAsset, url: baseAsset.preview, key: baseAsset.id }} onChange={setMask} />}

            <div className="grid grid-cols-2 gap-2 md:gap-3">
              <OptionSelect label="Modell" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} />
              <OptionSelect label="Format" value={aspect} onChange={setAspect} options={aspects.map((ratio) => [ratio, ratio === "auto" ? "Wie Original" : ratio])} />
            </div>
            <div>
              <OptionSelect label="Auflösung" value={resolution} onChange={setResolution} options={RESOLUTIONS} disabled={!info?.resolutions?.length} />
              {info && !info.resolutions?.length && <p className="mt-1.5 text-[13px] text-muted-foreground">Dieses Modell bestimmt die Größe selbst.</p>}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => setPicking(true)}><Library /> Prompt aus Bibliothek</Button>
              <Button type="button" size="sm" variant="outline" disabled={!baseAsset} onClick={() => setWriterSignal((value) => value + 1)}><WandSparkles /> Aus Bild ableiten</Button>
              <Button type="button" size="sm" variant="outline" disabled={!prompt.trim()} onClick={() => setSaving(true)}><Save /> Speichern</Button>
            </div>

            <PromptWriter
              model={model}
              value={prompt}
              onChange={setPrompt}
              assetId={baseAsset?.id ?? null}
              onSend={send}
              runSignal={writerSignal}
            />

            <div>
              <label htmlFor="edit-prompt" className="mb-1.5 block text-[13px] text-muted-foreground">Positiv-Prompt · was soll geändert werden?</label>
              <Textarea
                id="edit-prompt"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder={"z. B. Die Jacke rot färben, alles andere bleibt.\nZeilenumbrüche bleiben erhalten."}
                className="min-h-40 text-base md:text-sm"
              />
              <div className="mt-1 flex justify-between gap-2 text-[13px] text-muted-foreground">
                <span>Der Text geht genau so an Venice.</span>
                <span className={prompt.length > limitChars ? "text-destructive" : ""}>{prompt.length} / {limitChars}</span>
              </div>
              {prompt.length > limitChars && <p className="text-[13px] text-destructive">Der Text ist länger als das Modell erlaubt. Er wird nicht gekürzt, Venice kann ihn aber ablehnen.</p>}
            </div>

            <NegativeField id="edit-negative" value={negative} onChange={setNegative} disabled={busy} />

            <div className="flex items-center justify-between gap-3 rounded-lg border bg-secondary/40 px-3 py-2">
              <div>
                <p className="text-sm font-medium">Fotorealimus-Block</p>
                <p className="text-[13px] text-muted-foreground">Wird beim Senden angehängt.</p>
              </div>
              <Switch checked={photoReal} onCheckedChange={setPhotoReal} aria-label="Fotorealimus-Block" />
            </div>

            {error && (
              <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm">
                <p className="font-medium">{errorText(error)}</p>
                {error.status ? <p className="mt-1 text-[13px] text-muted-foreground">Status {error.status}</p> : null}
                {error.creditsRefunded === false && <p className="mt-1 text-[13px]">Hinweis: Dieser Lauf wurde trotz Fehler berechnet.</p>}
                {error.retryable && (
                  <Button type="button" size="sm" variant="outline" className="mt-2" disabled={busy} onClick={() => send()}>Wiederholen</Button>
                )}
              </div>
            )}
          </div>

          <div className="sticky bottom-0 border-t bg-background py-3">
            <Button
              type="button"
              className="h-12 w-full gap-2 text-base md:h-11 md:text-[15px]"
              disabled={!baseAsset || !prompt.trim() || busy}
              onClick={() => send()}
            >
              {busy ? <Loader2 className="animate-spin" /> : <WandSparkles />}
              {busy ? "Wird bearbeitet …" : !baseAsset ? "Erst Bild auswählen" : !prompt.trim() ? "Erst Text eingeben" : "Bearbeiten"}
            </Button>
          </div>
        </section>

        <section className="min-h-0 px-4 pb-8 pt-4 md:px-5 lg:overflow-y-auto lg:pt-6">
          <ResultView result={result} busy={busy} onNewBase={asNewBase} onFace={faceRedraw} />
        </section>
      </div>

      {picking && (
        <SnippetPickerDialog
          onClose={() => setPicking(false)}
          onPick={(snippet) => {
            setPrompt(snippet.text);
            if (snippet.negative) setNegative(snippet.negative);
            if (snippet.target_model) setModel(snippet.target_model);
            setPicking(false);
          }}
        />
      )}
      {saving && <SaveSnippetDialog text={prompt.trim()} model={model} onClose={() => setSaving(false)} />}
    </div>
  );
}