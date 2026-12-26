// src/components/scene/PromptBaukasten.jsx
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ART, ART_ORDER, LEER, buildNegative, buildPrompt, plan } from "@/lib/promptBaukasten";

const KEY = "prompt_baukasten_v1";

function laden() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && typeof saved === "object") return { ...LEER, ...saved };
  } catch {
    /* leer starten */
  }
  return LEER;
}

const Feld = ({ label, children }) => (
  <div>
    <p className="mb-1 text-[11px] text-muted-foreground">{label}</p>
    {children}
  </div>
);

const Auswahl = ({ value, onChange, children }) => (
  <select
    value={value}
    onChange={(event) => onChange(event.target.value)}
    className="h-10 w-full rounded-lg border bg-background px-2 text-[13px]"
  >
    {children}
  </select>
);

// Baut Prompt und Negativ aus Auswahlfeldern. Was zur Pose nicht passt,
// wird nicht ausgegraut, sondern gar nicht erst angeboten.
export default function PromptBaukasten({ onTake, onClose }) {
  const [state, setState] = useState(laden);
  const p = useMemo(() => plan(state), [state]);
  const prompt = useMemo(() => buildPrompt(p), [p]);
  const negative = useMemo(() => buildNegative(p), [p]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ohne Zustand weiter */
    }
  }, [state]);

  const setze = (patch) => setState((current) => ({ ...current, ...patch }));

  return (
    <div className="space-y-3 rounded-xl border bg-secondary/30 p-3">
      <Feld label="Spielart">
        <Auswahl value={p.artId} onChange={(value) => setze({ art: value, pose: 0, action: 0, depth: 0 })}>
          {ART_ORDER.map((id) => <option key={id} value={id}>{ART[id].label}</option>)}
        </Auswahl>
      </Feld>

      {p.quellen.length > 1 ? (
        <div>
          <p className="mb-1 text-[11px] text-muted-foreground">Quelle</p>
          <div className="flex flex-wrap gap-1.5">
            {p.quellen.map((quelle) => (
              <Button
                key={quelle.id}
                type="button"
                size="sm"
                variant={p.quelle === quelle.id ? "secondary" : "outline"}
                onClick={() => setze({ quelle: quelle.id })}
              >
                {quelle.label}
              </Button>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-[11px] text-muted-foreground">Quelle: {p.quellen[0].label}</p>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        <Feld label="Kamera">
          <Auswahl value={p.cam.id} onChange={(value) => setze({ cam: value })}>
            {p.cams.map((cam) => <option key={cam.id} value={cam.id}>{cam.label}</option>)}
          </Auswahl>
        </Feld>
        <Feld label="Referenz">
          <Auswahl value={p.ref.id} onChange={(value) => setze({ ref: value })}>
            {p.refs.map((ref) => <option key={ref.id} value={ref.id}>{ref.label}</option>)}
          </Auswahl>
        </Feld>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Feld label="Pose">
          <Auswahl value={p.poseIdx} onChange={(value) => setze({ pose: Number(value) })}>
            {p.art.poses.map((pose, index) => <option key={pose.label} value={index}>{pose.label}</option>)}
          </Auswahl>
        </Feld>
        <Feld label="Handlung">
          <Auswahl value={p.actIdx} onChange={(value) => setze({ action: Number(value) })}>
            {p.art.actions.map((action, index) => <option key={action.label} value={index}>{action.label}</option>)}
          </Auswahl>
        </Feld>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Feld label="Tiefe">
          <Auswahl value={p.depth} onChange={(value) => setze({ depth: Number(value) })}>
            {p.depths.map((depth, index) => <option key={depth.id} value={index}>{depth.label}</option>)}
          </Auswahl>
        </Feld>
        <Feld label="Schärfe">
          <Auswahl value={p.focus.id} onChange={(value) => setze({ focus: value })}>
            {p.focusList.map((focus) => <option key={focus.id} value={focus.id}>{focus.label}</option>)}
          </Auswahl>
        </Feld>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Feld label="Licht und Look">
          <Auswahl value={p.look.id} onChange={(value) => setze({ look: value })}>
            {p.looks.map((look) => <option key={look.id} value={look.id}>{look.label}</option>)}
          </Auswahl>
        </Feld>
        <Feld label="Zusatz (optional, englisch)">
          <Input value={p.extra} onChange={(event) => setze({ extra: event.target.value })} placeholder="a pillow under her hips" className="h-10" />
        </Feld>
      </div>

      <div>
        <p className="mb-1 text-[11px] text-muted-foreground">Vorschau</p>
        <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-lg border bg-background p-3 font-mono text-[11px] leading-relaxed">{prompt}</pre>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          onClick={() => {
            onTake({ prompt, negative });
            if (onClose) onClose();
          }}
        >
          In Prompt übernehmen
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => setState(LEER)}>Zurücksetzen</Button>
      </div>
    </div>
  );
}
