// src/components/scene/PromptStudio.jsx
// Rechts die Ausgabe, links der Baukasten. Kleine Vorschau, Klick öffnet groß,
// Ergebnis lässt sich einer Person zuordnen.

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Maximize2, RotateCcw, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PromptBaukasten from "@/components/scene/PromptBaukasten";
import { assetForEditor, uploadAsset } from "@/lib/assets";
import { imageSize } from "@/lib/editorUtils";
import { editImage, estimateRun } from "@/lib/server-fns";
import { DEFAULT_EDIT_MODEL, RESOLUTION_TIERS, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";
import { GRENZE, leereWahl } from "@/lib/promptNeu";

const alsPaar = (eintrag) =>
  Array.isArray(eintrag)
    ? { id: eintrag[0], label: String(eintrag[1] ?? eintrag[0]) }
    : { id: eintrag?.id ?? eintrag?.value ?? "", label: String(eintrag?.label ?? eintrag?.id ?? "") };

export default function PromptStudio() {
  const qc = useQueryClient();

  const [wahl, setWahl] = useState(leereWahl);
  const [prompt, setPrompt] = useState("");
  const [negativ, setNegativ] = useState("");
  const [refIds, setRefIds] = useState([]);
  const [format, setFormat] = useState("9:16");

  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [resolution, setResolution] = useState("2K");
  const [mitNegativ, setMitNegativ] = useState(true);

  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState(null);
  const [ergebnis, setErgebnis] = useState(null);
  const [gross, setGross] = useState(false);
  const [zuPerson, setZuPerson] = useState("");
  const [gespeichert, setGespeichert] = useState(null);

  const modelle = useMemo(
    () => (Array.isArray(VENICE_EDIT_MODEL_OPTIONS) ? VENICE_EDIT_MODEL_OPTIONS : []).map(alsPaar),
    []
  );
  const stufen = useMemo(() => {
    const roh = Array.isArray(RESOLUTION_TIERS) ? RESOLUTION_TIERS : ["1K", "2K", "4K"];
    return roh.map(alsPaar).filter((s) => s.id);
  }, []);

  const { data: setDaten } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: async () => {
      const daten = await base44.entities.IdentitySet.list();
      return Array.isArray(daten) ? daten : daten?.items ?? [];
    },
  });
  const sets = (setDaten ?? []).filter((s) => s?.name);

  const { data: kosten } = useQuery({
    queryKey: ["kosten", model, resolution, refIds.length],
    enabled: Boolean(model) && refIds.length > 0,
    queryFn: () => estimateRun({ data: { model, resolution, images: Math.max(1, refIds.length) } }),
  });
  const preis = kosten?.credits_estimate ?? kosten?.credits ?? kosten?.estimate ?? kosten?.usd ?? null;

  const bauen = ({ prompt: p, negativ: n, refIds: ids, format: f }) => {
    setPrompt(p ?? "");
    setNegativ(n ?? "");
    setRefIds(Array.isArray(ids) ? ids : []);
    setFormat(f === "4:3" ? "4:3" : "9:16");
    setFehler(null);
  };

  const senden = async () => {
    if (!prompt || busy) return;
    if (!refIds.length) {
      setFehler("Ohne Referenzbild geht es nicht. Wähle eine Person und ein Bild.");
      return;
    }
    setBusy(true);
    setFehler(null);
    setErgebnis(null);
    setGespeichert(null);
    setZuPerson("");
    try {
      const daten = [];
      for (const id of refIds.slice(0, 12)) {
        const satz = await base44.entities.ImageAsset.get(id).catch(() => null);
        if (!satz) continue;
        const bild = await assetForEditor(satz).catch(() => null);
        if (bild?.dataUrl) daten.push(bild.dataUrl);
      }
      if (!daten.length) throw new Error("Referenzbilder ließen sich nicht laden.");

      const text = mitNegativ && negativ ? `${prompt}\n\nnegative: ${negativ}` : prompt;
      const antwort = await editImage({
        data: {
          model,
          prompt: text.slice(0, 33000),
          base: daten[0],
          references: daten.slice(1),
          aspect: format,
          resolution,
        },
      });

      if (antwort?.error) {
        setFehler(typeof antwort.error === "string" ? antwort.error : JSON.stringify(antwort.error));
        return;
      }
      if (!antwort?.image) {
        setFehler("Die Antwort enthielt kein Bild.");
        return;
      }
      const { width, height } = await imageSize(antwort.image);
      setErgebnis({ image: antwort.image, width, height });
    } catch (e) {
      setFehler(e?.message || "Lauf fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  };

  const speichern = async () => {
    if (!ergebnis || gespeichert) return null;
    try {
      const satz = await uploadAsset({
        dataUrl: ergebnis.image,
        width: ergebnis.width,
        height: ergebnis.height,
        kind: "result",
        extra: { prompt, model, resolution },
      });
      setGespeichert(satz);
      qc.invalidateQueries({ queryKey: ["bibliothek-bilder"] });
      return satz;
    } catch (e) {
      setFehler(e?.message || "Speichern fehlgeschlagen.");
      return null;
    }
  };

  const merken = async () => {
    if (!zuPerson) return;
    const satz = gespeichert ?? (await speichern());
    if (!satz?.id) return;
    const set = sets.find((s) => s.id === zuPerson);
    if (!set) return;
    const alt = new Set(set.ref_ids ?? []);
    alt.add(satz.id);
    await base44.entities.IdentitySet.update(set.id, { ref_ids: [...alt] }).catch(() => null);
    qc.invalidateQueries({ queryKey: ["identity-sets"] });
    qc.invalidateQueries({ queryKey: ["set-bilder", set.id] });
    setFehler(null);
  };

  return (
    <div
      className="flex flex-col gap-2 overflow-y-auto bg-slate-100 p-3 lg:overflow-hidden"
      style={{ height: "calc(100dvh - 3.5rem)" }}
    >
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-hidden lg:grid-cols-[minmax(340px,420px)_1fr]">
        <div className="min-h-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
          <PromptBaukasten wahl={wahl} setWahl={setWahl} onBuild={bauen} />
        </div>

        <div className="flex min-h-0 flex-col gap-2 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="flex shrink-0 flex-wrap items-end gap-2">
            <label className="flex flex-col gap-1 text-[11px] text-slate-500">
              Modell
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
              >
                {modelle.length ? (
                  modelle.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))
                ) : (
                  <option value={DEFAULT_EDIT_MODEL}>{DEFAULT_EDIT_MODEL}</option>
                )}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-[11px] text-slate-500">
              Auflösung
              <select
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
              >
                {stufen.length
                  ? stufen.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))
                  : ["1K", "2K", "4K"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
              </select>
            </label>

            <label className="flex items-center gap-1.5 pb-1 text-[11px] text-slate-500">
              <input
                type="checkbox"
                checked={mitNegativ}
                onChange={(e) => setMitNegativ(e.target.checked)}
                className="h-3.5 w-3.5 accent-emerald-600"
              />
              Negative mitgeben
            </label>

            <div className="ml-auto flex items-center gap-2 pb-1 text-[11px] text-slate-400">
              <span>{refIds.length} Referenzen</span>
              <span>·</span>
              <span>{format}</span>
              {preis != null ? (
                <>
                  <span>·</span>
                  <span className="text-slate-600">ca. {String(preis)}</span>
                </>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            onClick={senden}
            disabled={busy || !prompt}
            className="flex shrink-0 items-center justify-center gap-2 rounded-md bg-emerald-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {busy ? "läuft" : "Bild erzeugen"}
          </button>

          {fehler ? (
            <p className="shrink-0 rounded border border-rose-200 bg-rose-50 px-2 py-1.5 text-[11px] text-rose-700">
              {fehler}
            </p>
          ) : null}

          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
            {ergebnis ? (
              <>
                <button
                  type="button"
                  onClick={() => setGross(true)}
                  className="relative block w-full overflow-hidden rounded-lg border border-slate-200"
                >
                  <img src={ergebnis.image} alt="Ergebnis" className="max-h-[52vh] w-full object-contain" />
                  <span className="absolute right-2 top-2 rounded bg-white/80 p-1 text-slate-700 shadow">
                    <Maximize2 className="h-3.5 w-3.5" />
                  </span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={speichern}
                    disabled={Boolean(gespeichert)}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600 disabled:opacity-40"
                  >
                    {gespeichert ? "gespeichert" : "in die Bibliothek"}
                  </button>

                  <select
                    value={zuPerson}
                    onChange={(e) => setZuPerson(e.target.value)}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600"
                  >
                    <option value="">Person wählen…</option>
                    {sets.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={merken}
                    disabled={!zuPerson}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600 disabled:opacity-40"
                  >
                    als Referenz zuordnen
                  </button>

                  <button
                    type="button"
                    onClick={senden}
                    disabled={busy}
                    className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600 disabled:opacity-40"
                  >
                    <RotateCcw className="h-3 w-3" /> nochmal
                  </button>

                  <button
                    type="button"
                    onClick={() => setErgebnis(null)}
                    className="ml-auto flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-400"
                  >
                    <Trash2 className="h-3 w-3" /> verwerfen
                  </button>
                </div>

                {gespeichert ? <p className="text-[11px] text-emerald-700">In der Bibliothek abgelegt.</p> : null}
              </>
            ) : (
              <div className="flex min-h-[30vh] flex-1 items-center justify-center rounded-lg border border-dashed border-slate-200 text-[11px] text-slate-400">
                {busy ? "Bild wird gerechnet…" : "noch kein Bild"}
              </div>
            )}

            {prompt ? (
              <p className="rounded border border-slate-200 bg-slate-50 px-2 py-1.5 text-[10px] leading-snug text-slate-400">
                {prompt.length}/{GRENZE} Zeichen im Prompt
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {gross && ergebnis ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setGross(false)}>
          <img
            src={ergebnis.image}
            alt="Ergebnis groß"
            className="max-h-[92vh] max-w-full rounded-lg border border-white/40 bg-white object-contain"
          />
        </div>
      ) : null}
    </div>
  );
}

export { PromptStudio };