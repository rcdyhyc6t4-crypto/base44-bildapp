import { useEffect } from "react";
import { bildWert, nameWert, textWert } from "@/lib/felder";

export default function AssetViewer({ datensatz, aufSchliessen }) {
  useEffect(() => {
    const h = (e) => {
      if (e.key === "Escape") aufSchliessen();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [aufSchliessen]);

  if (!datensatz) return null;
  const url = bildWert(datensatz);
  const name = nameWert(datensatz);
  const text = textWert(datensatz);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6"
      onClick={aufSchliessen}
    >
      <div
        className="flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2">
          <span className="truncate text-sm font-semibold text-neutral-900">{name}</span>
          <button
            type="button"
            onClick={aufSchliessen}
            className="rounded border border-neutral-300 px-2 py-1 text-xs text-neutral-700 hover:bg-neutral-100"
          >
            schließen
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto bg-neutral-100">
          {url ? (
            <img src={url} alt={name} className="mx-auto max-h-[70vh] w-auto object-contain" />
          ) : (
            <p className="p-8 text-center text-sm text-neutral-500">Für diesen Datensatz ist kein Bildfeld auflösbar.</p>
          )}
        </div>
        {text && (
          <div className="max-h-40 overflow-auto border-t border-neutral-200 px-4 py-2">
            <p className="whitespace-pre-wrap text-xs text-neutral-700">{text}</p>
          </div>
        )}
      </div>
    </div>
  );
}
