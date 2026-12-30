import { useEffect, useState } from "react";
import { bildWert, initialen, nameWert } from "@/lib/felder";

export default function BildKachel({
  datensatz,
  breite = "w-full",
  hoehe = "aspect-[4/5]",
  gewaehlt = false,
  aufWaehlen,
  aufAnsehen,
  aufName,
  zeigeName = true,
  klein = false,
}) {
  const url = bildWert(datensatz);
  const name = nameWert(datensatz);
  const [fehler, setFehler] = useState(false);

  useEffect(() => {
    setFehler(false);
  }, [url]);

  const zeigtBild = Boolean(url) && !fehler;

  return (
    <div className={`group relative ${breite}`}>
      <button
        type="button"
        onClick={() => (aufWaehlen ? aufWaehlen(datensatz) : aufAnsehen?.(datensatz))}
        title={name}
        className={`relative block w-full overflow-hidden rounded-lg border bg-neutral-100 ${
          gewaehlt
            ? "border-neutral-900 ring-2 ring-neutral-900/20"
            : "border-neutral-200 hover:border-neutral-400"
        } ${hoehe}`}
      >
        {zeigtBild ? (
          <img
            src={url}
            alt={name}
            loading="lazy"
            onError={() => setFehler(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full flex-col items-center justify-center gap-1 text-neutral-500">
            <span className={`font-semibold ${klein ? "text-xs" : "text-lg"}`}>
              {initialen(datensatz)}
            </span>
            {!klein && <span className="px-1 text-[10px] leading-tight">kein Bild</span>}
          </span>
        )}
        {gewaehlt && (
          <span className="absolute right-1 top-1 rounded bg-neutral-900 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            ✓
          </span>
        )}
      </button>

      {aufAnsehen && zeigtBild && (
        <button
          type="button"
          onClick={() => aufAnsehen(datensatz)}
          title="Groß ansehen"
          className="absolute left-1 top-1 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-neutral-700 opacity-0 shadow-sm transition group-hover:opacity-100"
        >
          groß
        </button>
      )}

      {zeigeName && (
        <button
          type="button"
          onClick={() => (aufName ? aufName(datensatz) : aufWaehlen?.(datensatz))}
          className="mt-1 block w-full truncate text-left text-[11px] font-medium leading-tight text-neutral-700 hover:text-neutral-900"
          title={name}
        >
          {name}
        </button>
      )}
    </div>
  );
}
