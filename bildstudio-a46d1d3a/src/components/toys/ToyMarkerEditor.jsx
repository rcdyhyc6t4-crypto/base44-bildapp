import { useState } from "react";
import { Crosshair, Hand, RotateCcw } from "lucide-react";
import SignedImage from "@/components/studio/SignedImage";
import { Button } from "@/components/ui/button";

// Markierungen auf den Bildern des Toys: welcher Teil eingeführt wird und wo die Hand liegt.
// Die Werte sind Anteile der Bildfläche, damit sie auf jeder Größe stimmen.
const KINDS = [
  { id: "insert", label: "Eingeführter Teil", icon: Crosshair, color: "bg-primary" },
  { id: "grip", label: "Hand", icon: Hand, color: "bg-amber-500" },
];

const pointsOf = (markers, view, kind) => markers.filter((marker) => marker.view === view && marker.kind === kind);

export default function ToyMarkerEditor({ views, value, onChange }) {
  const [view, setView] = useState(views[0]?.id ?? "full");
  const [mode, setMode] = useState("insert");
  const markers = value.markers ?? [];
  const image = views.find((entry) => entry.id === view)?.asset ?? views[0]?.asset ?? null;
  const start = pointsOf(markers, view, "insert_start")[0] ?? null;
  const end = pointsOf(markers, view, "insert_end")[0] ?? null;
  const grip = pointsOf(markers, view, "grip")[0] ?? null;

  const setMarkers = (next) => onChange({ ...value, markers: next });
  // Eine Markierung ersetzt die alte derselben Art in dieser Ansicht.
  const put = (kind, point) => setMarkers([
    ...markers.filter((marker) => !(marker.view === view && marker.kind === kind)),
    { view, kind, ...point },
  ]);

  const click = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const point = {
      x: Number(Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)).toFixed(3)),
      y: Number(Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)).toFixed(3)),
    };
    if (mode === "grip") return put("grip", point);
    // Der eingeführte Teil ist eine Strecke: erst der Anfang, dann das Ende.
    if (!start) return put("insert_start", point);
    if (!end) return put("insert_end", point);
    setMarkers([...markers.filter((marker) => !(marker.view === view && marker.kind.startsWith("insert"))), { view, kind: "insert_start", ...point }]);
  };

  const clear = () => setMarkers(markers.filter((marker) => marker.view !== view));

  return (
    <div className="space-y-2 rounded-xl border bg-secondary/30 p-2.5">
      <p className="text-[13px] text-muted-foreground">Markierungen auf den Bildern</p>

      {views.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {views.map((entry) => (
            <Button key={entry.id} type="button" size="sm" variant={view === entry.id ? "secondary" : "outline"} onClick={() => setView(entry.id)}>
              {entry.label}
            </Button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {KINDS.map((entry) => (
          <Button key={entry.id} type="button" size="sm" variant={mode === entry.id ? "secondary" : "outline"} onClick={() => setMode(entry.id)}>
            <entry.icon /> {entry.label}
          </Button>
        ))}
        <Button type="button" size="sm" variant="ghost" onClick={clear}><RotateCcw /> Diese Ansicht leeren</Button>
      </div>

      {image ? (
        <button type="button" onClick={click} className="relative block w-full cursor-crosshair overflow-hidden rounded-lg border">
          <SignedImage image={{ file_uri: image.thumbnail_url || image.file_url }} className="max-h-80 w-full object-contain" />
          {start && end && (
            <svg viewBox="0 0 1 1" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
              <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="hsl(var(--primary))" strokeWidth="0.01" strokeDasharray="0.03 0.02" />
            </svg>
          )}
          {[["Anfang", start], ["Ende", end]].map(([label, point]) => (point ? (
            <span key={label} style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }} className="absolute -translate-x-1/2 -translate-y-1/2 text-center">
              <span className="mx-auto block h-3 w-3 rounded-full border-2 border-white bg-primary shadow" />
              <span className="mt-0.5 block whitespace-nowrap rounded bg-black/70 px-1 text-[10px] text-white">{label}</span>
            </span>
          ) : null))}
          {grip && (
            <span style={{ left: `${grip.x * 100}%`, top: `${grip.y * 100}%` }} className="absolute -translate-x-1/2 -translate-y-1/2 text-center">
              <span className="mx-auto block h-3 w-3 rounded-full border-2 border-white bg-amber-500 shadow" />
              <span className="mt-0.5 block whitespace-nowrap rounded bg-black/70 px-1 text-[10px] text-white">Hand</span>
            </span>
          )}
        </button>
      ) : (
        <p className="text-[12px] text-muted-foreground">Für diese Ansicht gibt es noch kein Bild.</p>
      )}

      <p className="text-[11px] text-muted-foreground">
        {mode === "grip"
          ? "Antippen setzt die Hand an die getippte Stelle."
          : !start ? "Antippen setzt den Anfang des eingeführten Teils." : !end ? "Jetzt das Ende des eingeführten Teils antippen." : "Beide Punkte sitzen. Ein weiterer Tipp beginnt eine neue Strecke."}
      </p>
    </div>
  );
}