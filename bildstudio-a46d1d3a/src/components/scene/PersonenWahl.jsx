export default function PersonenWahl({ titel, wert, bilder, bei }) {
  if (!bilder || bilder.length === 0) {
    return (
      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium text-neutral-800">{titel}</span>
        <p className="rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-sm text-neutral-500">
          Noch kein Bild hochgeladen.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-neutral-800">{titel}</span>
      <div className="flex flex-wrap gap-2">
        {bilder.map((b) => {
          const aktiv = wert === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => bei(aktiv ? null : b.id)}
              className={`relative h-20 w-16 overflow-hidden rounded-lg border-2 ${
                aktiv ? "border-violet-600" : "border-neutral-200"
              }`}
            >
              <img src={b.bild} alt="" className="h-full w-full object-cover" />
              {aktiv && (
                <span className="absolute inset-x-0 bottom-0 bg-violet-600 py-0.5 text-center text-[10px] text-white">
                  gewählt
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
