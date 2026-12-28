import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Folder, ImagePlus, Loader2, Upload } from "lucide-react";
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

const SORTS = [
  ["-created_date", "Neueste zuerst"],
  ["created_date", "Älteste zuerst"],
  ["name", "Name A–Z"],
  ["-name", "Name Z–A"],
];

const PRO_SEITE = 60;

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
  const [nurRef, setNurRef] = useState(false);
  const [seiten, setSeiten] = useState(1);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [viewing, setViewing] = useState(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    setSeiten(1);
  }, [kind, person, sort, nurRef]);

  const menge = PRO_SEITE * seiten;

  const { data: setsData } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: () => base44.entities.IdentitySet.list({ limit: 50 }),
  });

  // Der Ordner einer Person: alles, was ihr zugeordnet ist. Die Referenzliste
  // darin ist etwas anderes und lädt bei der Erstellung mit.
  const persons = useMemo(() => {
    const map = new Map();
    for (const set of setsData?.items ?? []) {
      const name = String(set.name ?? "").trim();
      if (!name) continue;
      const key = name.toLowerCase();
      const entry = map.get(key) ?? { name, kind: set.kind ?? "her", ids: [], refIds: [], setIds: [] };
      entry.ids.push(...(set.asset_ids ?? []).filter(Boolean));
      entry.refIds.push(...(set.ref_ids ?? []).filter(Boolean));
      entry.setIds.push(set.id);
      map.set(key, entry);
    }
    return [...map.values()];
  }, [setsData]);
  const chosen = persons.find((entry) => entry.name === person) ?? null;

  const personOf = (asset) => {
    const imSet = persons.find((entry) => entry.ids.includes(asset.id));
    if (imSet) return imSet;
    const name = String(asset.name ?? "").toLowerCase();
    if (!name) return null;
    return persons.find((entry) => name.includes(entry.name.toLowerCase())) ?? null;
  };

  const { data, isPending } = useQuery({
    queryKey: ["assets", kind, sort, person, seiten],
    queryFn: async () => {
      if (person === "__none__") {
        const page = kind === "all"
          ? await base44.entities.ImageAsset.list({ sort, limit: menge })
          : await base44.entities.ImageAsset.filter({ kind }, { sort, limit: menge });
        const taken = new Set((setsData?.items ?? []).flatMap((set) => set.asset_ids ?? []));
        return { items: (page.items ?? []).filter((asset) => !taken.has(asset.id)), total: page.total };
      }
      if (!chosen) {
        return kind === "all"
          ? await base44.entities.ImageAsset.list({ sort, limit: menge })
          : await base44.entities.ImageAsset.filter({ kind }, { sort, limit: menge });
      }
      const byKind = kind === "all" ? {} : { kind };
      const [byIds, byName] = await Promise.all([
        chosen.ids.length ? base44.entities.ImageAsset.filter({ ...byKind, id: { $in: chosen.ids } }, { limit: menge }) : null,
        base44.entities.ImageAsset.filter({ ...byKind, name: { $regex: escapeName(chosen.name), $options: "i" } }, { limit: menge }),
      ]);
      const merged = new Map();
      for (const asset of [...(byIds?.items ?? []), ...(byName?.items ?? [])]) merged.set(asset.id, asset);
      return { items: sortAssets([...merged.values()], sort) };
    },
  });
  const assets = data?.items ?? [];
  const sichtbar = nurRef ? assets.filter((asset) => asset.ref) : assets;

  const gesamt = Number(data?.total ?? data?.count ?? data?.totalCount ?? 0) || null;
  const seitenGesamt = gesamt ? Math.max(1, Math.ceil(gesamt / PRO_SEITE)) : null;
  const mehrDa = gesamt ? assets.length < gesamt : assets.length >= menge;

  const open = (asset, extra = {}) => navigate({ to: "/bearbeiten", search: { basis: asset.id, ...extra } });

  // Referenzfoto oder normales Foto. Die Marke sitzt am Bild und wandert in die
  // Referenzliste der Person. Ins Bild gehört es in beiden Fällen: der Ordner
  // der Person bleibt, wie er ist.
  const setRef = async (asset, next) => {
    if (!asset) return;
    const zugehoerig = personOf(asset);
    try {
      await base44.entities.ImageAsset.update(asset.id, { ref: next });
      if (zugehoerig) {
        for (const setId of zugehoerig.setIds) {
          const set = (setsData?.items ?? []).find((eintrag) => eintrag.id === setId);
          if (!set) continue;
          const refs = new Set(set.ref_ids ?? []);
          const ordner = new Set(set.asset_ids ?? []);
          if (next) {
            refs.add(asset.id);
            ordner.add(asset.id);
          } else {
            refs.delete(asset.id);
          }
          await base44.entities.IdentitySet.update(setId, { ref_ids: [...refs], asset_ids: [...ordner] });
        }
      }
      setViewing((current) => (current && current.id === asset.id ? { ...current, ref: next } : current));
      queryClient.invalidateQueries({ queryKey: ["identity-sets"] });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success(
        next
          ? zugehoerig
            ? `Referenzfoto für ${zugehoerig.name}. Geht bei jeder Erstellung mit.`
            : "Als Referenzfoto markiert."
          : "Nur noch im Ordner, kein Referenzfoto mehr."
      );
    } catch {
      toast.error("Die Markierung hat nicht geklappt. Bitte nochmal versuchen.");
    }
  };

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
        <Button size="sm" variant={nurRef ? "secondary" : "outline"} onClick={() => setNurRef((v) => !v)}>
          Nur Referenzfotos
        </Button>
        <div className="ml-auto w-44">
          <OptionSelect label="Reihenfolge" value={sort} onChange={setSort} options={SORTS} />
        </div>
      </div>

      {persons.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[13px] text-muted-foreground"><Folder className="h-3.5 w-3.5" /> Ordner</span>
          <Button size="sm" variant={person ? "outline" : "secondary"} onClick={() => setPerson("")}>Alle</Button>
          <Button size="sm" variant={person === "__none__" ? "secondary" : "outline"} onClick={() => setPerson(person === "__none__" ? "" : "__none__")}>Ohne Person</Button>
          {persons.map((entry) => (
            <Button
              key={entry.name}
              size="sm"
              variant={person === entry.name ? "secondary" : "outline"}
              onClick={() => setPerson(person === entry.name ? "" : entry.name)}
              title={`${entry.ids.length} Bilder im Ordner, ${entry.refIds.length} davon Referenzfotos`}
            >
              <Folder />
              {entry.name}
              {entry.ids.length ? ` · ${entry.ids.length}` : ""}
              {entry.refIds.length ? ` · ${entry.refIds.length} Ref` : ""}
            </Button>
          ))}
        </div>
      )}

      {isPending ? (
        <p className="flex items-center gap-2 py-10 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Bilder werden geladen …</p>
      ) : !sichtbar.length ? (
        <p className="rounded-xl border bg-secondary/40 px-6 py-16 text-center text-sm text-muted-foreground">
          {nurRef
            ? "Hier ist noch kein Bild als Referenzfoto markiert."
            : person === "__none__"
              ? "Alle Bilder sind bereits einer Person zugeordnet."
              : person ? `Der Ordner ${person} ist leer.` : "Hier erscheinen deine Bilder."}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {sichtbar.map((asset) => {
              const zugehoerig = personOf(asset);
              return (
                <div key={asset.id} className="flex flex-col gap-1">
                  <AssetCard
                    asset={asset}
                    onOpen={() => setViewing(asset)}
                    onBase={() => open(asset)}
                    onReference={() => navigate({ to: "/bearbeiten", search: { refs: asset.id } })}
                    onEnv={() => mark(asset, asset.kind === "environment" ? "upload" : "environment")}
                    onToy={() => mark(asset, asset.kind === "toy" ? "upload" : "toy")}
                    onPrompt={() => promptFrom(asset)}
                    onDelete={() => remove(asset)}
                  />
                  <button
                    type="button"
                    onClick={() => setRef(asset, !asset.ref)}
                    className={`flex items-center justify-center gap-1 rounded-md border px-2 py-1 text-[11px] ${
                      asset.ref
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-neutral-300 text-neutral-600"
                    }`}
                  >
                    <ImagePlus className="h-3 w-3" />
                    {asset.ref ? "Referenzfoto" : "normales Foto"}
                  </button>
                  {zugehoerig && (
                    <span className="inline-flex items-center gap-1 truncate px-0.5 text-[10px] text-muted-foreground">
                      <Folder className="h-2.5 w-2.5" /> {zugehoerig.name}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4">
            <span className="text-[13px] text-muted-foreground">
              Seite {seiten}{seitenGesamt ? ` von ${seitenGesamt}` : ""} · {sichtbar.length}{gesamt ? ` von ${gesamt}` : ""} Bilder
            </span>
            <div className="ml-auto flex gap-2">
              <Button size="sm" variant="outline" disabled={seiten <= 1} onClick={() => setSeiten((s) => Math.max(1, s - 1))}>Zurück</Button>
              <Button size="sm" variant="outline" disabled={!mehrDa} onClick={() => setSeiten((s) => s + 1)}>Weiter</Button>
            </div>
          </div>
        </>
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
        onRef={(asset, next) => setRef(asset, next)}
        onEnv={() => mark(viewing, viewing.kind === "environment" ? "upload" : "environment")}
        onToy={() => mark(viewing, viewing.kind === "toy" ? "upload" : "toy")}
        onPrompt={() => promptFrom(viewing)}
        onDelete={() => remove(viewing)}
      />
    </div>
  );
}