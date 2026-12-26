// src/components/scene/PromptStudio.jsx
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookmarkPlus, Loader2, Pencil, Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import NegativeField from "@/components/prompt/NegativeField";
import SaveSnippetDialog from "@/components/prompts/SaveSnippetDialog";
import AssetSlot from "@/components/scene/AssetSlot";
import PromptAction from "@/components/scene/PromptAction";
import PromptBaukasten from "@/components/scene/PromptBaukasten";
import PromptImages from "@/components/scene/PromptImages";
import PromptResult from "@/components/scene/PromptResult";
import ToyPicker from "@/components/scene/ToyPicker";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { checkBeforeSend } from "@/lib/checkBeforeSend";
import { assetForEditor, uploadAsset } from "@/lib/assets";
import { TOY_VIEWS, personsNeeded, toyProductName } from "@/lib/contactRules";
import { imageSize } from "@/lib/editorUtils";
import { normalizePrompt, takeNegative } from "@/lib/promptRules";
import { actionOf, positionOf } from "@/lib/promptActions";
import { BLOCKS, TOYS } from "@/lib/sceneCatalog";
import { checkPromptResult, editImage, estimateRun, getToyView } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, RESOLUTION_TIERS, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

// Gespeicherten Prompt wählen, selbst schreiben, bauen lassen oder beides.
// Gebaut und unverändert gehen ohne Umbau raus: der Baukasten hat schon geprüft.
const RAW_KEY = "raw_prompt";

const rawStart = () => {
  try {
    return localStorage.getItem(RAW_KEY) !== "0";
  } catch {
    return true;
  }
};

export default function PromptStudio() {
  const [search, setSearch] = useState("");
  const [snippet, setSnippet] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [negative, setNegative] = useState("");
  const [personIds, setPersonIds] = useState([]);
  const [envAsset, setEnvAsset] = useState([]);
  const [toyAsset, setToyAsset] = useState([]);
  const [toyId, setToyId] = useState("");
  const [toyView, setToyView] = useState("front");
  const [position, setPosition] = useState("");
  const [action, setAction] = useState("");
  const [picking, setPicking] = useState(null);
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [resolution, setResolution] = useState("2K");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [cost, setCost] = useState(null);
  const [checking, setChecking] = useState(false);
  const [notes, setNotes] = useState([]);
  const [personAssets, setPersonAssets] = useState([]);
  const [excluded, setExcluded] = useState([]);
  const [builder, setBuilder] = useState(false);
  const [speichern, setSpeichern] = useState(false);
  // Gebaut heißt: der Text kommt aus dem Baukasten und ist dort schon geprüft.
  const [gebaut, setGebaut] = useState(false);
  const [raw, setRaw] = useState(rawStart);
  const queryClient = useQueryClient();

  const setRawMode = (next) => {
    setRaw(next);
    try {
      localStorage.setItem(RAW_KEY, next ? "1" : "0");
    } catch {
      /* ohne Zustand weiter */
    }
  };

  const { data: snippetData } = useQuery({
    queryKey: ["snippets"],
    queryFn: () => base44.entities.PromptSnippet.list({ sort: "-created_date", limit: 200 }),
  });
  const { data: setData } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: () => base44.entities.IdentitySet.list({ limit: 50 }),
  });
  const sets = useMemo(() => setData?.items ?? [], [setData]);
  const toyOptions = [{ id: "", label: "Kein Spielzeug" }, ...TOYS];
  const toy = TOYS.find((entry) => entry.id === toyId) ?? null;

  const term = search.trim().toLowerCase();
  const snippets = (snippetData?.items ?? []).filter((row) => !term || `${row.title} ${row.text}`.toLowerCase().includes(term));

  const needed = prompt.trim() ? personsNeeded(prompt) : null;
  const chosen = sets.filter((set) => personIds.includes(set.id));
  const hasHer = chosen.some((set) => (set.kind ?? "her") !== "him");
  const hasHim = chosen.some((set) => set.kind === "him");
  const missing = needed && needed.count === 2
    ? [!hasHer ? "sie" : "", !hasHim ? "ihn" : ""].filter(Boolean)
    : [];

  const take = (row) => {
    setSnippet(row);
    setPrompt(row.text ?? "");
    setNegative(row.negative ?? "");
    setGebaut(false);
    setResult(null);
    setError(null);
    const count = personsNeeded(row.text ?? "").count;
    const her = sets.find((set) => (set.kind ?? "her") !== "him" && set.is_default) ?? sets.find((set) => (set.kind ?? "her") !== "him");
    const him = sets.find((set) => set.kind === "him" && set.is_default) ?? sets.find((set) => set.kind === "him");
    setPersonIds([her?.id, count === 2 ? him?.id : null].filter(Boolean));
  };

  // Was der Baukasten liefert, ist fertig geprüft. Personen wählt der Nutzer selbst.
  const takeBuilt = ({ prompt: gebauterPrompt, negative: gebautesNegativ }) => {
    setSnippet(null);
    setGebaut(true);
    if (gebauterPrompt != null) setPrompt(gebauterPrompt);
    if (gebautesNegativ != null) setNegative(gebautesNegativ);
    setResult(null);
    setError(null);
    setNotes([]);
    toast.success("Übernommen.");
  };

  const togglePerson = (id) => {
    setPersonIds((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));
  };

  const takeAsset = async (asset) => {
    const prepared = await assetForEditor(asset);
    if (picking === "env") setEnvAsset([prepared]);
    else setToyAsset([prepared]);
    setPicking(null);
  };

  useEffect(() => {
    let active = true;
    const wanted = personIds.flatMap((id) => (sets.find((row) => row.id === id)?.asset_ids ?? [])
      .filter(Boolean)
      .map((assetId) => ({ assetId, setId: id })));
    if (!wanted.length) {
      setPersonAssets([]);
      setExcluded([]);
      return () => { active = false; };
    }
    Promise.all(wanted.map(({ assetId, setId }) => base44.entities.ImageAsset.get(assetId)
      .then((asset) => ({ ...asset, setId }))
      .catch(() => null)))
      .then((list) => {
        if (!active) return;
        const loaded = list.filter(Boolean);
        setPersonAssets(loaded);
        setExcluded(loaded
          .filter((asset) => loaded.find((entry) => entry.setId === asset.setId)?.id !== asset.id)
          .map((asset) => asset.id));
      });
    return () => { active = false; };
  }, [personIds, sets]);

  const nameOfSet = (setId) => sets.find((row) => row.id === setId)?.name ?? "Person";
  const firstOfPerson = (setId) => personAssets.find((asset) => asset.setId === setId) ?? null;
  const requiredPerson = personIds.map(firstOfPerson).filter(Boolean);
  const baseAsset = requiredPerson[0] ?? null;

  const imageItems = [
    ...personAssets.map((asset) => ({
      key: asset.id,
      label: asset.id === baseAsset?.id ? `${nameOfSet(asset.setId)} · Basis` : nameOfSet(asset.setId),
      required: requiredPerson.some((entry) => entry.id === asset.id),
      image: { file_uri: asset.thumbnail_url || asset.file_url },
    })),
    ...(envAsset[0] ? [{ key: "env", label: "Umfeld", required: true, src: envAsset[0].preview ?? envAsset[0].dataUrl }] : []),
    ...(toyAsset[0]
      ? [{ key: "toy", label: "Spielzeug", required: true, src: toyAsset[0].preview ?? toyAsset[0].dataUrl }]
      : toy ? [{ key: "toy", label: "Spielzeug", required: true, src: toy.img }] : []),
  ];
  const usableCount = personAssets.filter((asset) => !excluded.includes(asset.id)).length;
  const toggleImage = (key) => setExcluded((current) => (current.includes(key) ? current.filter((entry) => entry !== key) : [...current, key]));

  const plannedImages = usableCount
    ? 1 + Math.min(3, usableCount - 1)
      + (envAsset[0] && !excluded.includes("env") ? 1 : 0)
      + (!excluded.includes("toy") && (toyAsset[0] || toy) ? 1 : 0)
    : 0;

  useEffect(() => {
    if (!plannedImages) {
      setCost(null);
      return undefined;
    }
    let active = true;
    estimateRun({ data: { model, resolution, images: plannedImages } })
      .then((result) => { if (active) setCost(result?.error ? null : { ...result, images: plannedImages }); })
      .catch(() => { if (active) setCost(null); });
    return () => { active = false; };
  }, [model, resolution, plannedImages]);

  const run = async () => {
    if (!prompt.trim()) return toast.error("Bitte erst einen Prompt schreiben oder bauen.");
    if (!personIds.length) return toast.error("Bitte wählen, wer im Bild sein soll.");
    setBusy(true);
    setError(null);
    setNotes([]);
    try {
      const usable = personAssets.filter((asset) => !excluded.includes(asset.id));
      if (!usable.length) throw new Error("Bitte mindestens ein Bild auswählen.");
      const baseAsset2 = usable.find((asset) => asset.id === baseAsset?.id)
        ?? usable.find((asset) => (asset.coverage ?? []).includes("full"))
        ?? usable[0];
      const base = await assetForEditor(baseAsset2);
      const references = [];
      for (const asset of usable.filter((entry) => entry.id !== baseAsset2.id).slice(0, 3)) {
        references.push((await assetForEditor(asset)).dataUrl);
      }

      // Unverändert: eigener Text und gebauter Text gehen so raus, wie sie stehen.
      const unveraendert = raw || gebaut;
      const additions = [];
      if (!unveraendert) {
        if (actionOf(action)?.en) additions.push(actionOf(action).en);
        if (positionOf(position)?.en) additions.push(positionOf(position).en);
        if (personsNeeded(prompt).needsHim && chosen.some((set) => set.kind === "him")) additions.push(BLOCKS.maleIdentity.en);
      }
      if (envAsset[0] && !excluded.includes("env")) {
        references.push(envAsset[0].dataUrl);
        additions.push(BLOCKS.envRef.en.replace("{n}", String(references.length + 1)));
      }
      let toySource = null;
      if (!excluded.includes("toy")) {
        toySource = toyAsset[0]?.dataUrl ?? null;
        if (!toySource && toy) {
          const made = await getToyView({ data: { name: toyProductName(toy.label), view: toyView } }).catch(() => null);
          toySource = made?.asset ? (await assetForEditor(made.asset)).dataUrl : (toy.img ?? null);
        }
      }
      if (toySource) {
        references.push(toySource);
        additions.push(BLOCKS.toyRef.en.replace("{n}", String(references.length + 1)));
      }

      let final;
      if (unveraendert) {
        final = [prompt.trim(), ...additions].filter(Boolean).join("\n\n");
      } else {
        const split = takeNegative(prompt);
        const extraNegative = negative.split(/[,;\n]/).map((entry) => entry.trim()).filter(Boolean);
        const ready = normalizePrompt([split.body, ...additions].filter(Boolean).join(" "), { negative: [...split.negative, ...extraNegative] });
        const check = await checkBeforeSend({ model, prompt: ready.prompt });
        setNotes(check.problems);
        final = check.prompt;
        setPrompt(final);
      }

      // Der Negativ-Teil reist nur mit, wenn er nicht schon im Text steht.
      const negativFeld = /\bnegative\s*:/i.test(final) ? "" : negative;

      const response = await editImage({
        data: { model, prompt: final, negative: negativFeld, base: base.dataUrl, references, aspect: "auto", resolution },
      });
      if (response?.error) throw new Error(response.error);
      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({
        dataUrl: response.image, width, height, kind: "result",
        extra: { prompt: final, negative: negativFeld, model, resolution, name: snippet?.title ?? "Werkstatt" },
      });
      setResult({ image: response.image, assetId: asset.id, credits: cost?.credits });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success("Bild erstellt und in der Bibliothek.");
      setChecking(true);
      checkPromptResult({ data: { resultAssetId: asset.id, identityAssetId: baseAsset2.id } })
        .then((check) => { if (check && !check.error) setResult((current) => (current ? { ...current, ...check } : current)); })
        .catch(() => {})
        .finally(() => setChecking(false));
    } catch (thrown) {
      setError(String(thrown?.message ?? thrown));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(340px,2fr)_3fr] lg:divide-x">
        <section className="flex min-h-0 flex-col px-4 md:px-5 lg:overflow-y-auto">
          <div className="flex-1 space-y-4 pb-4">
            <div>
              <p className="mb-1.5 text-[13px] text-muted-foreground">Personen im Bild</p>
              {needed && (
                <p className={`mb-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] ${missing.length ? "border-amber-500/40 bg-amber-500/5" : "bg-secondary/40"}`}>
                  {needed.count === 2 ? "Dieser Prompt zeigt zwei Personen: sie und ihn." : "Dieser Prompt zeigt eine Person."}
                  {missing.length ? ` Bitte noch ${missing.join(" und ")} auswählen.` : ""}
                </p>
              )}
              <div className="flex flex-wrap gap-1.5">
                {sets.map((set) => (
                  <Button
                    key={set.id}
                    type="button"
                    size="sm"
                    variant={personIds.includes(set.id) ? "secondary" : "outline"}
                    onClick={() => togglePerson(set.id)}
                  >
                    {set.name}
                  </Button>
                ))}
                {!sets.length && <p className="text-[13px] text-muted-foreground">Noch keine Personen hinterlegt. Unter Referenzen einen Satz anlegen.</p>}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-[13px] text-muted-foreground">Prompt aus der Bibliothek</p>
              <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Prompt suchen" className="h-11 md:h-9" />
              <div className="mt-2 max-h-56 space-y-1 overflow-y-auto rounded-lg border p-1">
                {!snippets.length && <p className="p-3 text-center text-[13px] text-muted-foreground">Keine Prompts gefunden.</p>}
                {snippets.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => take(row)}
                    className={`block w-full rounded-md px-2 py-1.5 text-left text-[13px] transition hover:bg-secondary ${snippet?.id === row.id ? "bg-secondary" : ""}`}
                  >
                    <span className="font-medium">{row.title}</span>
                    <span className="line-clamp-1 text-muted-foreground"> {row.text}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border bg-secondary/30 p-3">
              <label className="flex items-start gap-2 text-[13px]">
                <input
                  type="checkbox"
                  checked={raw}
                  onChange={(event) => setRawMode(event.target.checked)}
                  className="mt-0.5 h-4 w-4"
                />
                <span>
                  Prompt unverändert senden
                  <span className="block text-[12px] text-muted-foreground">
                    {raw
                      ? "Kein Umbau, keine Prüfung. Angehängt wird nur die Nummer von Umfeld- und Spielzeugbildern."
                      : "Der Prompt wird auf die Vorgaben gebracht und vor dem Absenden geprüft."}
                  </span>
                </span>
              </label>
              {gebaut && (
                <p className="mt-2 text-[12px] text-muted-foreground">
                  Gebauter Prompt: bereits geprüft und sortiert, wird auch ohne Schalter unverändert gesendet.
                </p>
              )}
            </div>

            <Textarea
              value={prompt}
              onChange={(event) => { setPrompt(event.target.value); setGebaut(false); }}
              rows={8}
              placeholder="Prompt hier schreiben oder unten bauen"
              className="font-mono text-[12px]"
            />
            <NegativeField id="promptstudio-negative" value={negative} onChange={setNegative} />

            {!raw && !gebaut && <PromptAction position={position} onPosition={setPosition} action={action} onAction={setAction} />}

            <div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="outline" className="gap-2" onClick={() => setBuilder((open) => !open)}>
                  <Pencil />
                  {builder ? "Baukasten schließen" : "Prompt bauen"}
                </Button>
                <Button type="button" size="sm" variant="outline" className="gap-2" disabled={!prompt.trim()} onClick={() => setSpeichern(true)}>
                  <BookmarkPlus />
                  In die Bibliothek
                </Button>
              </div>
              {builder && <div className="mt-2"><PromptBaukasten onTake={takeBuilt} onClose={() => setBuilder(false)} /></div>}
            </div>

            <AssetSlot label="Umfeldbild (optional)" value={envAsset} onChange={setEnvAsset} onPick={() => setPicking("env")} />
            <ToyPicker value={toyId} onChange={setToyId} options={toyOptions} hidden={{}} />
            {toy && (
              <div>
                <p className="mb-1.5 text-[13px] text-muted-foreground">Ansicht des Spielzeugs</p>
                <div className="flex flex-wrap gap-1.5">
                  {TOY_VIEWS.map((view) => (
                    <Button
                      key={view.id}
                      type="button"
                      size="sm"
                      variant={toyView === view.id ? "secondary" : "outline"}
                      onClick={() => setToyView(view.id)}
                    >
                      {view.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            {toy && <AssetSlot label="Eigenes Spielzeugbild (optional, sonst die gewählte Ansicht)" value={toyAsset} onChange={setToyAsset} onPick={() => setPicking("toy")} />}

            <PromptImages items={imageItems} excluded={excluded} onToggle={toggleImage} />

            <div className="grid grid-cols-2 gap-2 md:gap-3">
              <OptionSelect label="Modell (Pflicht)" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} placeholder="Bitte wählen" />
              <OptionSelect label="Auflösung" value={resolution} onChange={setResolution} options={RESOLUTION_TIERS} />
            </div>

            {!raw && !gebaut && notes.length > 0 && (
              <div className="rounded-xl border bg-secondary/40 p-3 text-[12px]">
                <p className="mb-1 font-medium">Vor dem Senden geprüft und korrigiert:</p>
                <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                  {notes.map((note) => <li key={note}>{note}</li>)}
                </ul>
              </div>
            )}
            {error && <p className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm">{error}</p>}
          </div>

          <div className="sticky bottom-0 border-t bg-background py-3">
            {!personIds.length && <p className="mb-2 text-[12px] text-muted-foreground">Es fehlt noch: Person.</p>}
            {!prompt.trim() && <p className="mb-2 text-[12px] text-muted-foreground">Es fehlt noch: Prompt.</p>}
            {personIds.length > 0 && !usableCount && <p className="mb-2 text-[12px] text-muted-foreground">Es fehlt noch: ein ausgewähltes Bild.</p>}
            {cost && (
              <p className="mb-2 flex items-center justify-between text-[12px] text-muted-foreground">
                <span>{cost.images} Bilder · {model}</span>
                <span>≈ {cost.credits} Credits</span>
              </p>
            )}
            <Button type="button" className="h-12 w-full gap-2 text-base md:h-11 md:text-[15px]" disabled={busy || !usableCount || !prompt.trim()} onClick={run}>
              {busy ? <Loader2 className="animate-spin" /> : <Send />}
              {busy ? "Läuft …" : !usableCount || !prompt.trim() ? "Bitte auswählen" : "Senden"}
            </Button>
          </div>
        </section>

        <section className="min-h-0 px-4 pb-8 pt-4 md:px-5 lg:overflow-y-auto lg:pt-6">
          <PromptResult result={result} checking={checking} credits={result?.credits} />
        </section>
      </div>

      {picking && (
        <AssetPickDialog
          title={picking === "env" ? "Umfeldbild wählen" : "Spielzeugbild wählen"}
          kind={picking === "env" ? "environment" : "toy"}
          onClose={() => setPicking(null)}
          onPick={takeAsset}
        />
      )}

      {speichern && (
        <SaveSnippetDialog text={prompt.trim()} negative={negative} model={model} onClose={() => setSpeichern(false)} />
      )}
    </div>
  );
}
