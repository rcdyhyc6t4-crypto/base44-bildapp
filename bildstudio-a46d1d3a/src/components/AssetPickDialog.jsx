import { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { feldDiagnose, nameWert, textWert } from "@/lib/felder";
import BildKachel from "./BildKachel";

export default function AssetPickDialog({ titel, aufWaehlen, aufSchliessen, aufAnsehen }) {
  const [datensaetze, setDatensaetze] = useState([]);
  const [laedt, setLaedt] = useState(true);
  const [fehler, setFehler] = useState("");
  const [suche, setSuche] = useState("");
  const [diagnose, setDiagnose] = useState(false);
  const [gewaehlt, setGewaehlt] = useState(null);

  useEffect(() => {
    let aktiv = true;
    setLaedt(true);
    base44.entities.ImageAsset.list("-created_date", 400)
      .then((liste) => {
        if (aktiv) setDatensaetze(Array.isArray(liste) ? liste : []);
      })
      .catch((e) => {
        if (aktiv) setFehler(e?.message || "ImageAsset konnte nicht geladen werden.");
      })
      .finally(() => {
        if (aktiv) setLaedt(false);
      });
    return () => {
      aktiv = false;
    };
  }, []);

  const gefiltert = useMemo(() => {
    const s = suche.trim().toLowerCase();
    if (!s) return datensaetze;
    return datensaetze.filter((d) =>
      `${nameWert(d)} ${textWert(d)}`.toLowerCase().includes(s)
    );
  }, [datensaetze, suche]);

  const erste = gefiltert[0] || datensaetze[0];
  const diag = diagnose && erste ? feldDiagnose(erste) : null;

  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center bg-black/40 p-6" onClick={aufSchliessen}>
      <div
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-neutral-200 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-neutral-900">{titel}</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDiagnose((d) => !d)}
                className={`rounded border px-2 py-1 text-[11px] ${
                  diagnose
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-neutral-300 text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                Felder
              </button>
              <button
                type="button"
                onClick={aufSchliessen}
                className="rounded border border-neutral-300 px-2 py-1 text-[11px] text-neutral-700 hover:bg-neutral-100"
              >
                schließen
              </button>
            </div>
          </div>
          <input
            value={suche}
            onChange={(e) => setSuche(e.target.value)}
            placeholder="Name suchen"
            className="mt-2 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
          />
          {diag && (
            <div className="mt-2 rounded-md bg-neutral-50 p-2 text-[11px] text-neutral-700">
              <p className="font-semibold">Echte Felder: {diag.schluessel.join(", ") || "—"}</p>
              <p>Bildfeld: {diag.bild || "keins"} · Namensfeld: {diag.name || "keins"} · {diag.gefunden}</p>
            </div>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {laedt && <p className="p-6 text-center text-sm text-neutral-500">lädt …</p>}
          {!laedt && fehler && <p className="p-6 text-center text-sm text-red-600">{fehler}</p>}
          {!laedt && !fehler && gefiltert.length === 0 && (
            <p className="p-6 text-center text-sm text-neutral-500">Kein Treffer.</p>
          )}
          {!laedt && !fehler && gefiltert.length > 0 && (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {gefiltert.map((d) => (
                <BildKachel
                  key={d.id}
                  datensatz={d}
                  gewaehlt={gewaehlt?.id === d.id}
                  aufWaehlen={setGewaehlt}
                  aufAnsehen={aufAnsehen}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-neutral-200 px-4 py-3">
          <span className="text-[11px] text-neutral-500">
            {gefiltert.length} von {datensaetze.length} · {gewaehlt ? nameWert(gewaehlt) : "nichts gewählt"}
          </span>
          <button
            type="button"
            disabled={!gewaehlt}
            onClick={() => {
              aufWaehlen(gewaehlt);
              aufSchliessen();
            }}
            className="rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white disabled:bg-neutral-300"
          >
            übernehmen
          </button>
        </div>
      </div>
    </div>
  );
}
