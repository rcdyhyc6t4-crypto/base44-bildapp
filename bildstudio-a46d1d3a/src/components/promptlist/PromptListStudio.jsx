import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import PromptBatchInput from "@/components/promptlist/PromptBatchInput";
import PromptCard from "@/components/promptlist/PromptCard";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import NegativeField from "@/components/prompt/NegativeField";
import AssetSlot from "@/components/scene/AssetSlot";
import OptionSelect from "@/components/studio/OptionSelect";
import SignedImage from "@/components/studio/SignedImage";
import { assetForEditor, uploadAsset } from "@/lib/assets";
import { checkBeforeSend } from "@/lib/checkBeforeSend";
import { imageSize } from "@/lib/editorUtils";
import { ASPECTS, localFix, splitPrompts } from "@/lib/promptRules";
import { addPromptPerson, checkPrompts, editImage } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, RESOLUTION_TIERS, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

// Geprüft wird in kleinen Gruppen, damit die Liste nach und nach fertig wird.
const CHUNK = 5;

export default function PromptListStudio() {
  const [text, setText] = useState("");
  // Negativ-Prompt für alle Prompts: wird beim Senden angehängt.
  const [negative, setNegative] = useState("");
  const [items, setItems] = useState([]);
  const [base, setBase] = useState([]);
  const [refs, setRefs] = useState([]);
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [resolution, setResolution] = useState("2K");
  // Eingestelltes Format: es gewinnt gegen jede Formatangabe im Prompt.
  const [format, setFormat] = useState("auto");
  const [hard, setHard] = useState(1500);
  const [checking, setChecking] = useState(false);
  const [busyKey, setBusyKey] = useState(null);
  const [picking, setPicking] = useState(false);
  const queryClient = useQueryClient();
  // Komprimierte Bilder je Asset, damit jeder Lauf schnell startet.
  const prepared = useRef(new Map());

  const { data: identityData } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: () => base44.entities.IdentitySet.list({ limit: 20 }),
  });

  // Die verankerten Referenzen gelten auch hier.
  const refsLoaded = useRef(false);
  useEffect(() => {
    if (refsLoaded.current) return;
    const sets = identityData?.items ?? [];
    const her = sets
      .filter((set) => (set.kind ?? "her") !== "him")
      .sort((a, b) => Number(Boolean(b.is_default)) - Number(Boolean(a.is_default)))[0];
    const ids = (her?.asset_ids ?? []).filter(Boolean).slice(0, 3);
    if (!ids.length) return;
    refsLoaded.current = true;
    let active = true;
    Promise.all(ids.map((id) => base44.entities.ImageAsset.get(id).catch(() => null)))
      .then((list) => { if (active) setRefs(list.filter(Boolean)); });
    return () => { active = false; };
  }, [identityData]);

  const count = splitPrompts(text).length;

  const check = async () => {
    const all = splitPrompts(text);
    const prompts = all.slice(0, 40);
    if (!prompts.length) return toast.error("Bitte erst Prompts einfügen.");
    if (all.length > prompts.length) toast(`Es werden die ersten ${prompts.length} von ${all.length} Prompts geprüft.`);
    setChecking(true);
    const draft = prompts.map((prompt, index) => ({
      key: `${Date.now()}-${index}`, original: prompt, prompt, title: "", tags: [], problems: [], aspect: "", status: "checking", image: null, assetId: null, error: null, saved: false, saving: false,
    }));
    setItems(draft);
    try {
      for (let start = 0; start < prompts.length; start += CHUNK) {
        const slice = prompts.slice(start, start + CHUNK);
        const result = await checkPrompts({ data: { model, aspect: format, prompts: slice } });
        if (result?.error) {
          toast.error(result.error);
          setItems((current) => current.map((item) => (item.status === "checking" ? { ...item, status: "ready" } : item)));
          break;
        }
        if (result?.hard) setHard(result.hard);
        setItems((current) => current.map((item, index) => {
          const hit = result?.items?.[index - start];
          if (index < start || index >= start + CHUNK || !hit) return item;
          return { ...item, prompt: hit.prompt, title: hit.title ?? item.title, tags: (hit.tags ?? []).length ? hit.tags : item.tags, persons: hit.persons ?? [], toys: hit.toys ?? [], problems: hit.problems ?? [], aspect: hit.aspect ?? "", status: "ready" };
        }));
      }
    } catch {
      toast.error("Die Prüfung hat nicht geantwortet. Bitte nochmal versuchen.");
      setItems((current) => current.map((item) => (item.status === "checking" ? { ...item, status: "ready" } : item)));
    } finally {
      setChecking(false);
    }
  };

  const sourceFor = async (asset) => {
    if (prepared.current.has(asset.id)) return prepared.current.get(asset.id);
    const source = await assetForEditor(asset);
    prepared.current.set(asset.id, source.dataUrl);
    return source.dataUrl;
  };

  const patch = (key, data) => setItems((current) => current.map((item) => (item.key === key ? { ...item, ...data } : item)));

  // Der geprüfte Prompt landet mit seiner Bezeichnung in der Prompt-Bibliothek.
  const saveSnippet = async (item, index) => {
    patch(item.key, { saving: true });
    try {
      await base44.entities.PromptSnippet.create({
        title: (item.title || `Prompt ${index + 1}`).slice(0, 60),
        text: item.prompt,
        // Der Negativ-Teil kommt getrennt mit in die Bibliothek.
        negative: item.negative ?? "",
        target_model: model,
        tags: item.tags ?? [],
        is_favorite: false,
        usage_count: 0,
      });
      patch(item.key, { saving: false, saved: true });
      queryClient.invalidateQueries({ queryKey: ["snippets"] });
      toast.success("In der Prompt-Bibliothek gespeichert.");
    } catch {
      patch(item.key, { saving: false });
      toast.error("Speichern hat nicht geklappt. Bitte nochmal versuchen.");
    }
  };

  // Eine weitere Person aus dem Prompt wird als Referenz erzeugt und als Set gespeichert.
  const addPerson = async (item, person) => {
    const mark = (data) => setItems((current) => current.map((row) => (row.key === item.key
      ? { ...row, persons: (row.persons ?? []).map((entry) => (entry.name === person.name ? { ...entry, ...data } : entry)) }
      : row)));
    mark({ busy: true });
    try {
      const result = await addPromptPerson({ data: { name: person.name, description: person.description, kind: person.kind } });
      if (result?.error) throw new Error(result.error);
      mark({ busy: false, done: true });
      queryClient.invalidateQueries({ queryKey: ["identity-sets"] });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success(`„${person.name}" ist als Referenz angelegt.`);
    } catch (error) {
      mark({ busy: false });
      toast.error(String(error?.message ?? error));
    }
  };

  const generate = async (item) => {
    if (!base[0]) return toast.error("Bitte erst ein Basisbild wählen.");
    // Vor dem Start wird das Format noch einmal abgeglichen: die Einstellung gilt.
    const ready = localFix(item.prompt, { limit: hard, setting: format !== "auto" ? format : (item.aspect || "auto") });
    if (ready.prompt !== item.prompt || ready.aspect !== item.aspect) {
      patch(item.key, { prompt: ready.prompt, aspect: ready.aspect, problems: [...new Set([...item.problems, ...ready.problems])] });
      if (ready.problems.length) toast(ready.problems[0]);
    }
    setBusyKey(item.key);
    patch(item.key, { error: null });
    try {
      // Vor dem Absenden: der fertige Prompt geht durch die Prüfung.
      const check = await checkBeforeSend({ model, prompt: ready.prompt.trim(), aspect: ready.aspect || "auto", maxChars: hard });
      if (check.problems.length) patch(item.key, { problems: [...new Set([...item.problems, ...check.problems])] });
      if (check.prompt !== ready.prompt.trim()) patch(item.key, { prompt: check.prompt });

      const baseUrl = await sourceFor(base[0]);
      const references = [];
      for (const asset of refs) references.push(await sourceFor(asset));
      const response = await editImage({
        data: { model, prompt: check.prompt, negative, base: baseUrl, references, aspect: ready.aspect || "auto", resolution },
      });
      if (response?.error) throw new Error(response.error);
      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({
        dataUrl: response.image, width, height, kind: "result",
        extra: { prompt: check.prompt, model, resolution },
      });
      patch(item.key, { image: response.image, assetId: asset.id });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success("Bild erstellt und in der Bibliothek.");
    } catch (error) {
      patch(item.key, { error: String(error?.message ?? error) });
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="flex flex-col md:h-full md:overflow-y-auto">
      <div className="flex h-16 shrink-0 items-center gap-3 px-4 md:px-5">
        <h1 className="text-xl md:text-2xl">Prompt-Liste</h1>
        {checking && <span className="text-[13px] text-muted-foreground">Prüfung läuft …</span>}
      </div>

      <div className="grid min-h-0 flex-1 gap-4 px-4 pb-8 md:px-5 lg:grid-cols-[minmax(320px,1fr)_2fr]">
        <section className="space-y-4">
          <AssetSlot label="Basisbild (Pflicht)" value={base} onChange={setBase} onPick={() => setPicking(true)} />
          <div>
            <p className="mb-1.5 text-[13px] text-muted-foreground">Referenzen</p>
            {refs.length ? (
              <div className="flex flex-wrap gap-1.5">
                {refs.map((asset) => (
                  <div key={asset.id} className="h-14 w-14 overflow-hidden rounded-md border">
                    <SignedImage image={{ file_uri: asset.thumbnail_url || asset.file_url }} className="h-full w-full object-cover" />
                  </div>
                ))}
                <p className="self-center text-[12px] text-muted-foreground">aus deinen verankerten Referenzen</p>
              </div>
            ) : (
              <p className="text-[12px] text-muted-foreground">Noch keine Referenzen verankert. Unter Referenzen einen Satz als Standard setzen.</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <OptionSelect label="Modell" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} />
            <OptionSelect label="Auflösung" value={resolution} onChange={setResolution} options={RESOLUTION_TIERS} />
            <div className="col-span-2">
              <OptionSelect
                label="Format (gilt für alle Prompts)"
                value={format}
                onChange={setFormat}
                options={[["auto", "Automatisch, wie im Prompt"], ...ASPECTS.map((token) => [token, token])]}
              />
            </div>
          </div>
          <PromptBatchInput value={text} onChange={setText} onCheck={check} busy={checking} count={count} />
          <NegativeField
            id="promptlist-negative"
            value={negative}
            onChange={setNegative}
            hint="Gilt für alle Prompts und wird beim Senden angehängt."
          />
        </section>

        <section className="space-y-3">
          {!items.length && (
            <p className="rounded-xl border bg-secondary/40 px-6 py-16 text-center text-sm text-muted-foreground">
              Prompts einfügen und prüfen lassen: jeder Prompt wird gegen deine Vorgaben kontrolliert, angepasst und lässt sich danach direkt als Bild erstellen.
            </p>
          )}
          {items.map((item, index) => (
            <PromptCard
              key={item.key}
              item={item}
              index={index}
              hard={hard}
              canGenerate={Boolean(base[0])}
              busy={busyKey === item.key}
              onPrompt={(prompt) => patch(item.key, { prompt })}
              onTitle={(title) => patch(item.key, { title })}
              onAspect={(aspect) => patch(item.key, { aspect })}
              onGenerate={() => generate(item)}
              onSave={() => saveSnippet(item, index)}
              onPerson={(person) => addPerson(item, person)}
            />
          ))}
        </section>
      </div>

      {picking && (
        <AssetPickDialog
          title="Basisbild wählen"
          onClose={() => setPicking(false)}
          onPick={async (asset) => {
            setPicking(false);
            setBase([await assetForEditor(asset)]);
          }}
        />
      )}
    </div>
  );
}