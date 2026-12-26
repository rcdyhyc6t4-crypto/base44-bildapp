// src/components/scene/PromptStudio.jsx
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import NegativeField from "@/components/prompt/NegativeField";
import AssetSlot from "@/components/scene/AssetSlot";
import PromptAction from "@/components/scene/PromptAction";
import PromptBaukasten from "@/components/scene/PromptBaukasten";
import PromptImages from "@/components/scene/PromptImages";
import PromptResult from "@/components/scene/PromptResult";
import ToyPicker from "@/components/scene/ToyPicker";
import ResultPersons from "@/components/assets/ResultPersons";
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
// Bei RAW_PROMPT geht der Text unverändert an Venice: nur Bilder werden benannt.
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
  // Negativ-Prompt: steht getrennt und wird beim Senden angehängt.
  const [negative, setNegative] = useState("");
  const [personIds, setPersonIds] = useState([]);
  const [envAsset, setEnvAsset] = useState([]);
  const [toyAsset, setToyAsset] = useState([]);
  const [toyId, setToyId] = useState("");
  // Die Ansicht, in der das Spielzeug im Bild steht.
  const [toyView, setToyView] = useState("front");
  // Position und Aktion: leer heißt, der Prompt beschreibt es selbst.
  const [position, setPosition] = useState("");
  const [action, setAction] = useState("");
  const [picking, setPicking] = useState(null);
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [resolution, setResolution] = useState("2K");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  // Was der Lauf kostet und wie es nach dem Senden aussieht.
  const [cost, setCost] = useState(null);
  const [checking, setChecking] = useState(false);
  // Was die Prüfung vor dem Absenden geändert hat.
  const [notes, setNotes] = useState([]);
  // Jedes Bild einzeln wählbar: was abgewählt ist, reist nicht mit und kostet nichts.
  const [personAssets, setPersonAssets] = useState([]);
  const [excluded, setExcluded] = useState([]);
  // Der Baukasten ist zu, bis er gebraucht wird.
  const [builder, setBuilder] = useState(false);
  // Unverändert senden. Ausschalten holt die alten Regeln zurück.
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
  // Stabil halten: sonst lädt die Bildliste bei jedem Rendern neu.
  const sets = useMemo(() => setData?.items ?? [], [setData]);
  const toyOptions = [{ id: "", label: "Kein Spielzeug" }, ...TOYS];
  const toy = TOYS.find((entry) => entry.id === toyId) ?? null;

  const term = search.trim().toLowerCase();
  const snippets = (snippetData?.items ?? []).filter((row) => !term || `${row.title} ${row.text}`.toLowerCase().includes(term));

  // Ein Prompt mit ihm braucht zwei Personen: sie werden gleich mitgesetzt.
  const needed = prompt.trim() ? personsNeeded(prompt) : null;
  const chosen = sets.filter((set) => personIds.includes(set.id));
  const hasHer = chosen.some((set) => (set.kind ?? "her") !== "him");
  const hasHim = chosen.some((set) => set.kind === "him");
  const missing = needed && needed.count === 2
    ? [!hasHer ? "sie" : "", !hasHim ? "ihn" : ""].filter(Boolean)
    : [];

  const take = (row) => {
    setSnippet(row);
    // Positiv in das Prompt-Feld, Negativ in sein eigenes Feld.
    setPrompt(row.text ?? "");
    setNegative(row.negative ?? "");
    setResult(null);
    setError(null);
    const count = personsNeeded(row.text ?? "").count;
    const her = sets.find((set) => (set.kind ?? "her") !== "him" && set.is_default) ?? sets.find((set) => (set.kind ?? "her") !== "him");
    const him = sets.find((set) => set.kind === "him" && set.is_default) ?? sets.find((set) => set.kind === "him");
    setPersonIds([her?.id, count === 2 ? him?.id : null].filter(Boolean));
  };

  // Was der Baukasten liefert, ersetzt den Text. Eigene Hand ist danach gefragt.
  const takeBuilt = ({ prompt: builtPrompt, negative: builtNegative }) => {
    setSnippet(null);
    setPrompt(builtPrompt);
    setNegative(builtNegative);
    setResult(null);
    setError(null);
    const count = personsNeeded(builtPrompt).count;
    const her = sets.find((set) => (set.kind ?? "her") !== "him" && set.is_default) ?? sets.find((set) => (set.kind ?? "her") !== "him");
    const him = sets.find((set) => set.kind === "him" && set.is_default) ?? sets.find((set) => set.kind === "him");
    setPersonIds([her?.id, count === 2 ? him?.id : null].filter(Boolean));
    toast.success("Prompt übernommen.");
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

  // Die Bilder der gewählten Personen, damit jedes einzeln wählbar ist.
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
        // Nur das Pflichtbild je Person ist zu Beginn aktiv: jedes weitere Bild kostet zusätzlich.
        setExcluded(loaded
          .filter((asset) => loaded.find((entry) => entry.setId === asset.setId)?.id !== asset.id)
          .map((asset) => asset.id));
      });
    return () => { active = false; };
  }, [personIds, sets]);

  const nameOfSet = (setId) => sets.find((row) => row.id === setId)?.name ?? "Person";
  // Das erste Bild jeder Person ist Pflicht, das erste überhaupt ist das Basisbild.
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

  // So viele Bilder reisen mit: Basis, bis zu drei Referenzen, Umfeld, Spielzeug.
  const plannedImages = usableCount
    ? 1 + Math.min(3, usableCount - 1)
      + (envAsset[0] && !excluded.includes("env") ? 1 : 0)
      + (!excluded.includes("toy") && (toyAsset[0] || toy) ? 1 : 0)
    : 0;

  // Die Schätzung steht vor dem Senden da, nicht erst auf der Rechnung.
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
      // Nur die ausgewählten Bilder reisen mit: jedes weitere kostet zusätzlich.
      const usable = personAssets.filter((asset) => !excluded.includes(asset.id));
      if (!usable.length) throw new Error("Bitte mindestens ein Bild auswählen.");
      // Basis ist das als Pflicht markierte Bild, sonst das erste brauchbare.
      const baseAsset2 = usable.find((asset) => asset.id === baseAsset?.id)
        ?? usable.find((asset) => (asset.coverage ?? []).includes("full"))
        ?? usable[0];
      const base = await assetForEditor(baseAsset2);
      const references = [];
      for (const asset of usable.filter((entry) => entry.id !== baseAsset2.id).slice(0, 3)) {
        references.push((await assetForEditor(asset)).dataUrl);
      }

      // Umfeld und Spielzeug kommen als Bild mit und werden im Prompt benannt.
      // Nur sie werden auch bei unverändertem Prompt angehängt.
      const additions = [];
      if (!raw) {
        // Position und Aktion stehen ausformuliert im Prompt.
        if (actionOf(action)?.en) additions.push(actionOf(action).en);
        if (positionOf(position)?.en) additions.push(positionOf(position).en);
        // Sein Gesicht reist nur mit, wenn der Prompt ihm auch eine Handlung gibt.
        // Sonst steht er im Bild und tut nichts.
        if (personsNeeded(prompt).needsHim && chosen.some((set) => set.kind === "him")) additions.push(BLOCKS.maleIdentity.en);
      }
      if (envAsset[0] && !excluded.includes("env")) {
        references.push(envAsset[0].dataUrl);
        additions.push(BLOCKS.envRef.en.replace("{n}", String(references.length + 1)));
      }
      // Das Spielzeug reist in der Ansicht mit, in der es im Prompt steht.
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

      // Unverändert: der Text geht so raus, wie er dasteht. Angehängt wird nur,
      // was ohne Zusatz nicht zuzuordnen wäre: die Nummer des Umfeld- und Spielzeugbildes.
      let final;
      if (raw) {
        final = [prompt.trim(), ...additions].filter(Boolean).join("\n\n");
      } else {
        // Der gespeicherte Prompt wird noch einmal auf die Vorgaben gebracht.
        const split = takeNegative(prompt);
        // Der Negativ-Prompt aus dem eigenen Feld zählt mit.
        const extraNegative = negative.split(/[,;\n]/).map((entry) => entry.trim()).filter(Boolean);
        const ready = normalizePrompt([split.body, ...additions].filter(Boolean).join(" "), { negative: [...split.negative, ...extraNegative] });
        // Position, Aktion, Umfeld und Spielzeug können Fehler bringen:
        // der fertige Prompt geht deshalb vor dem Absenden noch einmal durch die Prüfung.
        const check = await checkBeforeSend({ model, prompt: ready.prompt });
        setNotes(check.problems);
        final = check.prompt;
        setPrompt(final);
      }

      const response = await editImage({
        data: { model, prompt: final, negative, base: base.dataUrl, references, aspect: "auto", resolution },
      });
      if (response?.error) throw new Error(response.error);
      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({
        dataUrl: response.image, width, height, kind: "result",
        extra: { prompt: final, model, resolution, name: snippet?.title ?? "Baukasten" },
      });
      setResult({ image: response.image, assetId: asset.id, credits: cost?.credits });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success("Bild erstellt und in der Bibliothek.");
      // Anatomie und Gesicht sofort prüfen: Fehler sollen hier auffallen, nicht erst später.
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
            {/* Wer aus deinen Referenzen ist im Bild? */}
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

            {/* Der Schalter: an heißt, der Text geht so raus, wie er hier steht. */}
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
            </div>

            <Textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              rows={8}
              placeholder="Prompt hier schreiben oder unten bauen"
              className="font-mono text-[12px]"
            />
            <NegativeField id="promptstudio-negative" value={negative} onChange={setNegative} />

            {!raw && <PromptAction position={position} onPosition={setPosition} action={action} onAction={setAction} />}

            <div>
              <Button type="button" size="sm" variant="outline" className="gap-2" onClick={() => setBuilder((open) => !open)}>
                <Pencil />
                {builder ? "Baukasten schließen" : "Prompt bauen"}
              </Button>
              {builder && <div className="mt-2"><PromptBaukasten onTake={takeBuilt} onClose={() => setBuilder(false)} /></div>}
            </div>

            {/* Nur was der Prompt nicht schon enthält: Umfeld und Spielzeug. */}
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

            {/* Jedes Bild einzeln: was abgewählt ist, wird nicht gesendet. */}
            <PromptImages items={imageItems} excluded={excluded} onToggle={toggleImage} />

            <div className="grid grid-cols-2 gap-2 md:gap-3">
              <OptionSelect label="Modell (Pflicht)" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} placeholder="Bitte wählen" />
              <OptionSelect label="Auflösung" value={resolution} onChange={setResolution} options={RESOLUTION_TIERS} />
            </div>

            {!raw && notes.length > 0 && (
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
          <PromptResult result={result} checking={checking} />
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
    </div>
  );
}
