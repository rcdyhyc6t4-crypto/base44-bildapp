// src/components/scene/PromptBaukasten.jsx
// Der Baukasten: Auswahlfelder von oben nach unten, nummeriert.
// Was zur Pose nicht passt, wird nicht ausgegraut, sondern gar nicht erst angeboten.
// Spielart, Werkzeug, Tiefe und Personen reisen mit, damit die Prüfung sie kennt.
import { useMemo, useState } from "react";
import { RotateCcw, Table2, Wand2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ART, ART_ORDER, CAMS, FOCUS, GRENZE, LOOKS, NEG_MAX, QUELLEN, aktionenFuer, buildNegative, buildPrompt, kurz,
  leereWahl, plan, startTiefe, uebersicht,
} from "@/lib/promptBaukasten";

const SPEICHER = "baukasten_wahl_v2";

const laden = () => {
  try {
    const roh = localStorage.getItem(SPEICHER);
    if (!roh) return leereWahl("vag");
    const gespeichert = JSON.parse(roh);
    const start = leereWahl(ART[gespeichert.art] ? gespeichert.art : "vag");
    const werkzeug = ART[start.art].werkzeuge.some((eintrag) => eintrag.id === gespeichert.werkzeug)
      ? gespeichert.werkzeug
      : start.werkzeug;
    const pose = ART[start.art].poses.some((eintrag) => eintrag.id === gespeichert.pose)
      ? gespeichert.pose
      : start.pose;
    const stufen = ART[start.art].werkzeuge.find((eintrag) => eintrag.id === werkzeug)?.depths ?? [];
    const tiefe = stufen.some((stufe) => stufe[1] === gespeichert.tiefe) ? gespeichert.tiefe : start.tiefe;
    return { ...start, ...gespeichert, art: start.art, werkzeug, pose, tiefe };
  } catch {
    return leereWahl("vag");
  }
};

function Feld({ nummer, titel, hilfe, children }) {
  return (
    <div>
      <p className="mb-1 flex items-baseline gap-1.5 text-[13px]">
        <span className="text-muted-foreground">{nummer}.</span>
        <span className="font-medium">{titel}</span>
      </p>
      <p className="mb-1.5 text-[11px] leading-snug text-muted-foreground">{hilfe}</p>
      {children}
    </div>
  );
}

function Wahl({ value, onChange, children, className = "" }) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`h-10 w-full rounded-lg border bg-background px-2 text-[13px] ${className}`}
    >
      {children}
    </select>
  );
}

export default function PromptBaukasten({ onTake, onClose }) {
  const [state, setState] = useState(laden);
  const [zeigeUebersicht, setZeigeUebersicht] = useState(false);
  const p = useMemo(() => plan(state), [state]);
  const matrix = useMemo(() => uebersicht(state), [state]);

  const setzen = (teil) => setState((current) => {
    const next = { ...current, ...teil };
    try {
      localStorage.setItem(SPEICHER, JSON.stringify(next));
    } catch {
      /* ohne Zustand weiter */
    }
    return next;
  });

  const artWechsel = (artId) => {
    const neu = leereWahl(artId);
    setzen({ ...neu, quelle: state.quelle, look: state.look, focus: state.focus });
  };

  const werkzeugWechsel = (werkzeugId) => {
    const neu = leereWahl(state.art);
    setzen({ ...neu, werkzeug: werkzeugId, tiefe: startTiefe(state.art, werkzeugId) });
  };

  // Wechselt die Pose, bleibt die Handlung nur, wenn sie weiter passt.
  const poseWechsel = (poseId) => {
    const pose = p.art.poses.find((entry) => entry.id === poseId);
    const passend = aktionenFuer(p.art, p.werkzeug, pose, p.refsWahl);
    const behalten = passend.some((aktion) => aktion.id === state.aktion);
    setzen({ pose: poseId, aktion: behalten ? state.aktion : (passend[0]?.id ?? "") });
  };

  // Wechselt die Personenzahl, fällt jede Handlung weg, die seinen Körper braucht.
  const refsWechsel = (wert) => {
    const refs = Number(wert);
    const passend = aktionenFuer(p.art, p.werkzeug, p.pose, refs);
    const behalten = passend.some((aktion) => aktion.id === state.aktion);
    setzen({ refs, aktion: behalten ? state.aktion : (passend[0]?.id ?? "") });
  };

  const bauen = (nurNegativ) => {
    if (!nurNegativ && !p.cam) {
      toast.error("Für diese Kombination gibt es keinen Winkel. Andere Haltung oder anderen Halter wählen.");
      return;
    }
    const prompt = nurNegativ ? "" : buildPrompt(state);
    const negative = buildNegative(state);
    if (!nurNegativ && prompt.length > GRENZE) toast.warning(`Der Prompt ist ${prompt.length} Zeichen lang, die Grenze liegt bei ${GRENZE}.`);
    if (negative.length > NEG_MAX) toast.warning("Das Negativ ist an der Grenze gekürzt.");
    onTake({ prompt, negative, art: state.art, tiefe: state.tiefe });
  };

  return (
    <div className="space-y-3 rounded-xl border bg-secondary/20 p-3">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium">Baukasten</p>
        <Button type="button" size="sm" variant="ghost" className="h-7 gap-1 px-2" onClick={onClose}>
          <X className="h-4 w-4" /> zu
        </Button>
      </div>

      <Feld nummer="1" titel="Was passiert" hilfe="Die Spielart bestimmt Werkzeuge, Posen und Tiefen. Wechselst du sie, wird der Rest zurückgesetzt.">
        <Wahl value={state.art} onChange={artWechsel}>
          {ART_ORDER.map((id) => <option key={id} value={id}>{ART[id].label}</option>)}
        </Wahl>
      </Feld>

      {p.art.werkzeuge.length > 1 && (
        <Feld nummer="2" titel="Womit" hilfe="Jedes Werkzeug hat eigene Anatomie, eigene Tiefen und ein eigenes Negativ.">
          <Wahl value={state.werkzeug} onChange={werkzeugWechsel}>
            {p.art.werkzeuge.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
          </Wahl>
        </Feld>
      )}

      <Feld nummer="3" titel="Haltung" hilfe="Nach Stellung sortiert. Die Haltung liefert den Kontaktpunkt, an dem die Tiefe verankert wird.">
        <Wahl value={state.pose} onChange={poseWechsel}>
          {p.gruppen.map((gruppe) => (
            <optgroup key={gruppe.gruppe} label={gruppe.gruppe}>
              {gruppe.poses.map((pose) => <option key={pose.id} value={pose.id}>{pose.text.split(",")[0]}</option>)}
            </optgroup>
          ))}
        </Wahl>
      </Feld>

      {p.werkzeug.depths.length > 0 && (
        <Feld nummer="4" titel="Wie tief" hilfe="Die Stufe beschreibt nur die Geometrie. Wie stark es gestaucht wirkt, entscheidet die Kamera.">
          <Wahl value={state.tiefe} onChange={(wert) => setzen({ tiefe: wert })}>
            {p.werkzeug.depths.map((stufe) => <option key={stufe[1]} value={stufe[1]}>{stufe[0]}</option>)}
          </Wahl>
        </Feld>
      )}

      <Feld nummer="5" titel="Wer hält das Handy" hilfe="Ein Dritter kann jede Stellung. Sie nur von vorn oder nah. POV fällt weg, sobald beide Hände belegt sind.">
        <Wahl value={state.quelle} onChange={(wert) => setzen({ quelle: wert })}>
          {QUELLEN.map((q) => <option key={q.id} value={q.id}>{q.label}</option>)}
        </Wahl>
      </Feld>

      <Feld nummer="6" titel="Kamerawinkel" hilfe="Hier steht die Perspektive. Jeder Winkel liefert einen anderen Satz, der die Stellung zum Kontaktpunkt beschreibt.">
        {p.cams.length ? (
          <Wahl value={p.cam?.id ?? ""} onChange={(wert) => setzen({ cam: wert })}>
            {p.cams.map((cam) => <option key={cam.id} value={cam.id}>{cam.label}</option>)}
          </Wahl>
        ) : (
          <p className="rounded-lg border border-amber-500/40 bg-amber-500/5 px-2.5 py-1.5 text-[12px]">
            Für diese Kombination gibt es keinen Winkel. Andere Haltung oder anderen Halter wählen.
          </p>
        )}
      </Feld>

      <Feld nummer="7" titel="Nebenhandlung" hilfe="Nur was zu Werkzeug, Stellung, Winkel und Personenzahl passt. Belegte Hände nehmen POV aus der Kameraliste.">
        {p.aktionen.length ? (
          <Wahl value={p.aktion?.id ?? ""} onChange={(wert) => setzen({ aktion: wert })}>
            {p.aktionen.map((aktion) => <option key={aktion.id} value={aktion.id}>{aktion.label}</option>)}
          </Wahl>
        ) : (
          <p className="rounded-lg border bg-background px-2.5 py-1.5 text-[12px] text-muted-foreground">
            Für diese Kombination gibt es keine Nebenhandlung.
          </p>
        )}
      </Feld>

      <Feld nummer="8" titel="Wer ist im Bild" hilfe={"Nur eine Person, oder sie und er. Bei „nur sie“ fallen Handlungen weg, die seinen Körper brauchen."}>
        <Wahl value={state.refs} onChange={refsWechsel}>
          {p.refs.map((ref) => <option key={ref.id} value={ref.id}>{ref.label}</option>)}
        </Wahl>
      </Feld>

      <Feld nummer="9" titel="Licht" hilfe="Handyoptik. Kein Studio, kein Blitzlicht-Set.">
        <Wahl value={state.look} onChange={(wert) => setzen({ look: wert })}>
          {LOOKS.map((look) => <option key={look.id} value={look.id}>{look.label}</option>)}
        </Wahl>
      </Feld>

      <Feld nummer="10" titel="Schärfe" hilfe="Worauf die Kamera scharf stellt. Alles andere wird weicher.">
        <Wahl value={state.focus} onChange={(wert) => setzen({ focus: wert })}>
          {FOCUS.map((punkt) => <option key={punkt.id} value={punkt.id}>{punkt.label}</option>)}
        </Wahl>
      </Feld>

      <Feld nummer="11" titel="Zusatz" hilfe="Freitext, wird wörtlich ans Ende gehängt.">
        <Input value={state.extras} onChange={(event) => setzen({ extras: event.target.value })} placeholder="z. B. Schweiß auf der Haut" />
      </Feld>

      <div className="rounded-lg border bg-background/60 p-2 text-[11px] leading-snug text-muted-foreground">
        {kurz(state)}
      </div>

      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="gap-2"
        onClick={() => setZeigeUebersicht((offen) => !offen)}
      >
        <Table2 /> {zeigeUebersicht ? "Übersicht schließen" : "Welche Haltung erlaubt welchen Winkel?"}
      </Button>

      {zeigeUebersicht && (
        <div className="overflow-x-auto rounded-lg border bg-background p-2">
          <table className="w-full text-left text-[11px]">
            <thead>
              <tr className="text-muted-foreground">
                <th className="py-1 pr-2 font-medium">Haltung</th>
                {Object.entries(CAMS).map(([id, cam]) => (
                  <th key={id} className="px-1 py-1 text-center font-medium">{cam.label.split(",")[0]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((gruppe) => gruppe.poses.map((pose, index) => (
                <tr key={pose.id} className="border-t">
                  <td className="py-1 pr-2">
                    {index === 0 && <span className="text-muted-foreground">{gruppe.gruppe}: </span>}
                    {pose.kurz}
                  </td>
                  {Object.keys(CAMS).map((achse) => {
                    const frei = pose.frei.includes(achse);
                    const hand = pose.mitHand.includes(achse);
                    return (
                      <td key={achse} className="px-1 py-1 text-center">
                        {frei ? (hand ? <span className="text-primary">●</span> : <span className="text-amber-600">○</span>) : <span className="text-muted-foreground">–</span>}
                      </td>
                    );
                  })}
                </tr>
              )))}
            </tbody>
          </table>
          <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
            ● frei nutzbar · ○ nur ohne belegte Hände · – nicht möglich. Welche Quelle welchen Winkel kann, steht in Feld 5.
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" className="gap-2" onClick={() => bauen(false)}>
          <Wand2 /> Prompt bauen
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => bauen(true)}>
          Nur Negativ
        </Button>
        <Button type="button" size="sm" variant="ghost" className="gap-2" onClick={() => setzen(leereWahl(state.art))}>
          <RotateCcw /> Zurücksetzen
        </Button>
      </div>
    </div>
  );
}