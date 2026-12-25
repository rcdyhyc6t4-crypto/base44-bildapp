import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import AssetCard from "@/components/assets/AssetCard";
import AssetViewer from "@/components/assets/AssetViewer";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { stashPrompt, uploadFile } from "@/lib/assets";
import { writeEditPrompt } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL } from "@/lib/tools";

export const Route = createFileRoute("/_authed/bilder")({
  head: () => ({ meta: [{ title: "Bildbibliothek – Bildstudio" }] }),
  component: LibraryPage,
});

const KINDS = [["all", "Alle Bilder"], ["upload", "Uploads"], ["result", "Ergebnisse"], ["environment", "Umfeld"], ["toy", "Spielzeug"]];

// Nach Datum oder nach Namen, auf- und absteigend.
const SORTS = [
  ["-created_date", "Neueste zuerst"],
  ["created_date", "Älteste zuerst"],
  ["name", "Name A–Z"],
  ["-name", "Name Z–A"],
];

// Zusammengeführte Bilder einer Person sortieren: Name und Datum, auf- und absteigend.
const sortAssets = (list, sort) => {
  const direction = sort.startsWith("-") ? -1 : 1;
  const field = sort.replace(/^-/, "");
  return [...list].sort((a, b) => {
    if (field === "name") {
      const left = String(a.name ?? "");
      const right = String(b.name ?? "");
      if (!left || !right) return left ? -1 : right ? 1 : 0;
      return direction * left.localeCompare(right, "de");
    }
    return direction * String(a.created_date ?? "").localeCompare(String(b.created_date ?? ""));
  });
};

// Sonderzeichen im Namen dürfen die Suche nicht stören.
const escapeName = (name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const KIND_TOAST = {
  environment: "Als Umfeld markiert.",
  toy: "Als Spielzeug markiert.",
  upload: "Markierung entfernt.",
};

function LibraryPage() {
  const [kind, setKind] = useState("all");
  const [person, setPerson] = useState("");
  const [sort, setSort] = useState("-created_date");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [viewing, setViewing] = useState(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: setsData } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: () => base44.entities.IdentitySet.list({ limit: 50 }),
  });

  // Personen sind die benannten Referenz-Sets: ihr Name und ihre Bilder.
  const persons = useMemo(() => {
    const map = new Map();
    for (const set of setsData?.items ?? []) {
      const name = String(set.name ?? "").trim();
      if (!name) continue;
      const key = name.toLowerCase();
      const entry = map.get(key) ?? { name, kind: set.kind ?? "her", ids: [] };
      entry.ids.push(...(set.asset_ids ?? []).filter(Boolean));
      map.set(key, entry);
    }
    return [...map.values()];
  }, [setsData]);
  const chosen = persons.find((entry) => entry.name === person) ?? null;

  const { data, isPending } = useQuery({
    queryKey: ["assets", kind, sort, person],
    queryFn: async () => {
      // Ohne Person: alles, was in keinem Referenz-Set steht.
      if (person === "__none__") {
        const page = kind === "all"
          ? await base44.entities.ImageAsset.list({ sort, limit: 100 })
          : await base44.entities.ImageAsset.filter({ kind }, { sort, limit: 100 });
        const taken = new Set((setsData?.items ?? []).flatMap((set) => set.asset_ids ?? []));
        return { items: (page.items ?? []).filter((asset) => !taken.has(asset.id)) };
      }
      if (!chosen) {
        return kind === "all"
          ? base44.entities.ImageAsset.list({ sort, limit: 100 })
          : base44.entities.ImageAsset.filter({ kind }, { sort, limit: 100 });
      }
      // Bilder der Person: die Bilder ihres Sets und alles, was ihren Namen trägt.
      const byKind = kind === "all" ? {} : { kind };
      const [byIds, byName] = await Promise.all([
        chosen.ids.length ? base44.entities.ImageAsset.filter({ ...byKind, id: { $in: chosen.ids } }, { limit: 100 }) : null,
        base44.entities.ImageAsset.filter({ ...byKind, name: { $regex: escapeName(chosen.name), $options: "i" } }, { limit: 100 }),
      ]);
      const merged = new Map();
      for (const asset of [...(byIds?.items ?? []), ...(byName?.items ?? [])]) merged.set(asset.id, asset);
      return { items: sortAssets([...merged.values()], sort) };
    },
  });
  const assets = data?.items ?? [];

  const open = (asset, extra = {}) => navigate({ to: "/bearbeiten", search: { basis: asset.id, ...extra } });

  const promptFrom = async (asset) => {
    setBusy(true);
    try {
      const result = await writeEditPrompt({ data: { targetModel: DEFAULT_EDIT_MODEL, text: "", assetId: asset.id, mode: "prompt" } });
      if (result.error) return toast.error(result.error);
      stashPrompt({ text: result.text, model: DEFAULT_EDIT_MODEL });
      navigate({ to: "/bearbeiten", search: { basis: asset.id } });
    } catch {
      toast.error("Der Prompt konnte nicht abgeleitet werden. Bitte nochmal versuchen.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (asset) => {
    try {
      await base44.entities.ImageAsset.delete(asset.id);
      queryClient.invalidateQueries({ queryKey: ["assets"] });
    } catch {
      toast.error("Löschen hat nicht geklappt. Bitte nochmal versuchen.");
    }
  };

  // Namen vergeben: das Bild bleibt geöffnet und der neue Name steht sofort da.
  const rename = async (asset, name) => {
    const next = String(name ?? "").trim();
    try {
      await base44.entities.ImageAsset.update(asset.id, { name: next });
      setViewing((current) => (current ? { ...current, name: next } : current));
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success("Name gespeichert.");
    } catch {
      toast.error("Der Name konnte nicht gespeichert werden. Bitte nochmal versuchen.");
    }
  };

  const mark = async (asset, kind) => {
    try {
      await base44.entities.ImageAsset.update(asset.id, { kind });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success(KIND_TOAST[kind] ?? "Markierung gesetzt.");
    } catch {
      toast.error("Das hat nicht geklappt. Bitte nochmal versuchen.");
    }
  };

  // Pictures uploaded here land in the library and can be marked afterwards.
  const addFiles = async (fileList) => {
    const files = [...fileList].filter((file) => file.type.startsWith("image/"));
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) await uploadFile(file);
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success(files.length === 1 ? "Bild hochgeladen." : `${files.length} Bilder hochgeladen.`);
    } catch {
      toast.error("Der Upload hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="px-4 pb-8 md:h-full md:overflow-y-auto md:px-5">
      <div className="flex h-16 items-center gap-3">
        <h1 className="text-xl md:text-2xl">Bildbibliothek</h1>
        {busy && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
        <label className="ml-auto inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {uploading ? "Wird geladen …" : "Hochladen"}
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={uploading}
            onChange={(event) => { addFiles(event.target.files); event.target.value = ""; }}
          />
        </label>
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {KINDS.map(([value, label]) => (
          <Button key={value} size="sm" variant={kind === value ? "secondary" : "outline"} onClick={() => setKind(value)}>{label}</Button>
        ))}
        <div className="ml-auto w-44">
          <OptionSelect label="Reihenfolge" value={sort} onChange={setSort} options={SORTS} />
        </div>
      </div>

      {/* Personen: eine Schaltfläche je Referenz-Set, dazu alle Bilder. */}
      {persons.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-muted-foreground">Personen</span>
          <Button size="sm" variant={person ? "outline" : "secondary"} onClick={() => setPerson("")}>Alle</Button>
          <Button size="sm" variant={person === "__none__" ? "secondary" : "outline"} onClick={() => setPerson(person === "__none__" ? "" : "__none__")}>Ohne Person</Button>
          {persons.map((entry) => (
            <Button
              key={entry.name}
              size="sm"
              variant={person === entry.name ? "secondary" : "outline"}
              onClick={() => setPerson(person === entry.name ? "" : entry.name)}
            >
              {entry.name}
            </Button>
          ))}
        </div>
      )}

      {isPending ? (
        <p className="flex items-center gap-2 py-10 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Bilder werden geladen …</p>
      ) : !assets.length ? (
        <p className="rounded-xl border bg-secondary/40 px-6 py-16 text-center text-sm text-muted-foreground">
          {person === "__none__"
            ? "Alle Bilder sind bereits einer Person zugeordnet."
            : person ? `Für ${person} gibt es hier noch keine Bilder.` : "Hier erscheinen deine Bilder."}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {assets.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              onOpen={() => setViewing(asset)}
              onBase={() => open(asset)}
              onReference={() => navigate({ to: "/bearbeiten", search: { refs: asset.id } })}
              onEnv={() => mark(asset, asset.kind === "environment" ? "upload" : "environment")}
              onToy={() => mark(asset, asset.kind === "toy" ? "upload" : "toy")}
              onPrompt={() => promptFrom(asset)}
              onDelete={() => remove(asset)}
            />
          ))}
        </div>
      )}

      <AssetViewer
        key={viewing?.id ?? "leer"}
        asset={viewing}
        sets={setsData?.items ?? []}
        onPersonChanged={() => {
          queryClient.invalidateQueries({ queryKey: ["identity-sets"] });
          queryClient.invalidateQueries({ queryKey: ["assets"] });
        }}
        onClose={() => setViewing(null)}
        onRename={(name) => rename(viewing, name)}
        onBase={() => open(viewing)}
        onReference={() => navigate({ to: "/bearbeiten", search: { refs: viewing.id } })}
        onEnv={() => mark(viewing, viewing.kind === "environment" ? "upload" : "environment")}
        onToy={() => mark(viewing, viewing.kind === "toy" ? "upload" : "toy")}
        onPrompt={() => promptFrom(viewing)}
        onDelete={() => remove(viewing)}
      />
    </div>
  );
}