import { useEffect, useMemo, useState } from "react";
import { ChevronDown, RotateCcw, Wand2 } from "lucide-react";

import {
  ART, AUSDRUCK, BLOECKE, CAMS, MENGE, QUELLEN, REFS,
  aktionenFuer, anschnittFuer, aufnahmeFuer, bereinige, blickFuer, buildNegative,
  buildPrompt, fesselnFuer, fluessigFuer, grund, kamerasFuer, kleidungFuer, kurz,
  leereWahl, lookFuer, nebenFuer, orteFuer, positionenFuer, posesFuer, quellenFuer,
  schaerfeFuer, startTiefe, tiefeFuer, uebersicht, werkzeugeFuer,
} from "@/lib/promptBaukasten";

const SPEICHER = "baukasten_wahl_v25";

function lade() {
  try {
    const roh = localStorage.getItem(SPEICHER);
    if (!roh) return leereWahl();
    return bereinige({ ...leereWahl(), ...JSON.parse(roh) });
  } catch {
    return leereWahl();
  }
}

export default function PromptBaukasten({ onTake, onClose }) {
  const [wahl, setWahl] = useState(lade);
  const [offen, setOffen] = useState(true);

  useEffect(() => {
    localStorage.setItem(SPEICHER, JSON.stringify(wahl));
  }, [wahl]);

  const aktionen = useMemo(() => aktionenFuer(wahl), [wahl.refs]);
  const werkzeuge = useMemo(() => werkzeugeFuer(wahl), [wahl.art]);
  const orte = useMemo(() => orteFuer(wahl), [wahl.art, wahl.werkzeug]);
  const stellungen = useMemo(() => posesFuer(wahl), [wahl.art, wahl.werkzeug, wahl.ort]);
  const kameras = useMemo(
    () => kamerasFuer(wahl),
    [wahl.art, wahl.werkzeug, wahl.stellung, wahl.quelle, wahl.fesseln, wahl.ort, wahl.tiefe]
  );
  const quellen = useMemo(() => quellenFuer(wahl), [wahl.ort]);
  const positionen = useMemo(() => positionenFuer(wahl), [wahl.stellung, wahl.kamera, wahl.ort]);
  const anschnitte = useMemo(() => anschnittFuer(wahl), [wahl.art, wahl.kamera]);
  const neben = useMemo(() => nebenFuer(wahl), [wahl.stellung, wahl.fesseln]);
  const fesseln = useMemo(() => fesselnFuer(wahl), [wahl.ort]);
  const fluessig = useMemo(() => fluessigFuer(wahl), [wahl.refs, wahl.art]);
  const aufnahmen = useMemo(() => aufnahmeFuer(wahl), [wahl.art, wahl.kamera]);
  const blicke = useMemo(() => blickFuer(wahl), [wahl.aufnahme, wahl.art, wahl.kamera]);
  const looke = useMemo(() => lookFuer(wahl), [wahl.fluessig]);
  const schaerfen = useMemo(() => schaerfeFuer(wahl), [wahl.art, wahl.kamera]);
  const tiefen = useMemo(() => tiefeFuer(wahl), [wahl.art, wahl.werkzeug, wahl.stellung, wahl.kamera]);

  function setze(patch) {
    setWahl((alt) => bereinige({ ...alt, ...patch }));
  }

  function waehleRefs(v) {
    const neu = v === "" ? null : Number(v);
    setWahl((alt) => {
      const probe = { ...alt, refs: neu };
      if (alt.art && aktionenFuer(probe).includes(alt.art)) return bereinige(probe);
      return bereinige({ ...leereWahl(), refs: neu, quelle: alt.quelle });
    });
  }

  function waehleArt(id) {
    setWahl((alt) => {
      const probe = { ...leereWahl(), refs: alt.refs, quelle: alt.quelle, art: id || null };
      const ort = orteFuer(probe)[0] ?? null;
      const probe2 = { ...probe, ort };
      const pose = posesFuer(probe2)[0]?.id ?? null;
      return bereinige({ ...probe2, stellung: pose, tiefe: startTiefe({ ...probe2, stellung: pose }) });
    });
  }

  function waehleWerkzeug(id) {
    setWahl((alt) => {
      const probe = { ...alt, werkzeug: id || null, ort: null, stellung: null, kamera: null, tiefe: null };
      const ort = orteFuer(probe)[0] ?? null;
      const probe2 = { ...probe, ort };
      const pose = posesFuer(probe2)[0]?.id ?? null;
      return bereinige({ ...probe2, stellung: pose, tiefe: startTiefe({ ...probe2, stellung: pose }) });
    });
  }

  function waehleOrt(id) {
    setWahl((alt) => {
      const probe = { ...alt, ort: id || null, stellung: null, kamera: null, tiefe: null, fesseln: null };
      const erste = posesFuer(probe)[0]?.id ?? null;
      return bereinige({ ...probe, stellung: erste, tiefe: startTiefe({ ...probe, stellung: erste }) });
    });
  }

  function waehleStellung(id) {
    setWahl((alt) => {
      const probe = { ...alt, stellung: id || null, kamera: null, neben: null };
      return bereinige({ ...probe, kamera: kamerasFuer(probe)[0] ?? null, tiefe: startTiefe(probe) });
    });
  }

  function waehleQuelle(v) {
    setWahl((alt) => {
      const probe = { ...alt, quelle: Number(v), kamera: null };
      return bereinige({ ...probe, kamera: kamerasFuer(probe)[0] ?? null });
    });
  }

  function waehleAufnahme(v) {
    setWahl((alt) => bereinige({
      ...alt,
      aufnahme: v || null,
      ausdruck: v === "erwischt" ? alt.ausdruck : null,
      blick: v === "erwischt" ? alt.blick ?? "kamera" : alt.blick,
    }));
  }

  function bauen() {
    const p = buildPrompt(wahl);
    const n = buildNegative(wahl);
    if (onTake) onTake({ prompt: p, negative: n });
  }

  function nurNegativ() {
    if (onTake) onTake({ prompt: "", negative: buildNegative(wahl) });
  }

  function zuruecksetzen() {
    setWahl(leereWahl());
    if (onTake) onTake({ prompt: "", negative: "" });
  }

  const zeilen = useMemo(() => uebersicht(wahl), [wahl]);

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-xl border border-neutral-200 bg-white">
        <button
          type="button"
          onClick={() => setOffen((o) => !o)}
          className="flex w-full items-center justify-between px-4 py-3 text-left"
        >
          <span className="text-sm font-medium text-neutral-900">Baukasten</span>
          <ChevronDown size={18} className={`text-neutral-500 ${offen ? "rotate-180" : ""}`} />
        </button>

        {offen && (
          <div className="flex flex-col gap-3 border-t border-neutral-200 p-4">
            <Feld k="refs">
              <Auswahl wert={wahl.refs ?? ""} platzhalter="Wer ist im Bild"
                optionen={REFS.map((r, i) => ({ wert: String(i), text: r }))}
                bei={waehleRefs} />
            </Feld>

            <Feld k="art">
              <Auswahl wert={wahl.art ?? ""} platzhalter="Handlung wählen"
                optionen={aktionen.map((id) => ({ wert: id, text: ART[id]?.label ?? id }))}
                bei={waehleArt} feld="art" />
            </Feld>

            {werkzeuge && (
              <Feld k="werkzeug">
                <Auswahl wert={wahl.werkzeug ?? ""} platzhalter="Womit"
                  optionen={werkzeuge.map((id) => ({ wert: id, text: ART[wahl.art]?.[id]?.label ?? id }))}
                  bei={waehleWerkzeug} feld="werkzeug" />
              </Feld>
            )}

            {tiefen.length > 0 && (
              <Feld k="tiefe">
                <Auswahl wert={wahl.tiefe ?? ""} platzhalter="Wie tief"
                  optionen={tiefen.map((t) => ({ wert: String(t.index), text: t.label, gesperrt: t.gesperrt }))}
                  bei={(v) => setze({ tiefe: v === "" ? null : Number(v) })} feld="tiefe" />
              </Feld>
            )}

            <Feld k="ort">
              <Auswahl wert={wahl.ort ?? ""} platzhalter="Ort wählen"
                optionen={orte.map((o) => ({ wert: o, text: o }))}
                bei={waehleOrt} feld="ort" />
            </Feld>

            <Feld k="stellung">
              {stellungen.length > 0 ? (
                <Auswahl wert={wahl.stellung ?? ""} platzhalter="Haltung"
                  optionen={stellungen.map((p) => ({ wert: p.id, text: p.label }))}
                  bei={waehleStellung} />
              ) : (
                <p className="rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-sm text-neutral-500">
                  An diesem Ort gibt es für diese Handlung keine Haltung.
                </p>
              )}
            </Feld>

            <Feld k="quelle">
              <Auswahl wert={String(wahl.quelle ?? 0)} platzhalter="wie aufnehmen"
                optionen={quellen.map((i) => ({ wert: String(i), text: QUELLEN[i] }))}
                bei={waehleQuelle} feld="quelle" />
            </Feld>

            <Feld k="kamera">
              {kameras.length > 0 ? (
                <Auswahl wert={wahl.kamera ?? ""} platzhalter="Kamerawinkel"
                  optionen={kameras.map((id) => ({ wert: id, text: CAMS[id]?.label ?? id }))}
                  bei={(v) => setze({ kamera: v || null, position: null })} />
              ) : (
                <p className="rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-sm text-neutral-500">
                  Für diese Kombination gibt es keinen Winkel. Wechsle Quelle, Haltung oder Fesselung.
                </p>
              )}
            </Feld>

            {positionen.length > 0 && (
              <Feld k="position">
                <Auswahl wert={wahl.position ?? ""} platzhalter="Position"
                  optionen={positionen.map((p) => ({ wert: p, text: p }))}
                  bei={(v) => setze({ position: v || null })} />
              </Feld>
            )}

            <Feld k="anschnitt">
              <Auswahl wert={wahl.anschnitt ?? ""} platzhalter="ganzer Körper, ganze Szene"
                optionen={anschnitte.map((a) => ({ wert: a.id, text: a.label }))}
                bei={(v) => setze({ anschnitt: v || null })} feld="anschnitt" />
            </Feld>

            <Feld k="neben">
              <Auswahl wert={wahl.neben ?? ""} platzhalter="Hand frei"
                optionen={neben.map((n) => ({ wert: n, text: n }))}
                bei={(v) => setze({ neben: v || null })} feld="neben" />
            </Feld>

            <Feld k="fesseln">
              <Auswahl wert={wahl.fesseln ?? ""} platzhalter="nichts gefesselt"
                optionen={fesseln.map((f) => ({ wert: f, text: f }))}
                bei={(v) => setze({ fesseln: v || null, kamera: null })} feld="fesseln" />
            </Feld>

            <Feld k="kleidung">
              <Auswahl wert={wahl.kleidung ?? ""} platzhalter="nackt"
                optionen={kleidungFuer().map((k) => ({ wert: k, text: k }))}
                bei={(v) => setze({ kleidung: v || null })} />
            </Feld>

            <Feld k="fluessig">
              <Auswahl wert={wahl.fluessig ?? ""} platzhalter="nichts"
                optionen={fluessig.map((f) => ({ wert: f, text: f }))}
                bei={(v) => setze({ fluessig: v || null, menge: v && v !== "kein" ? wahl.menge ?? "wenig" : null })} feld="fluessig" />
            </Feld>

            {wahl.fluessig && wahl.fluessig !== "kein" && (
              <Feld k="menge">
                <Auswahl wert={wahl.menge ?? "wenig"} platzhalter="wenig"
                  optionen={MENGE.map((m) => ({ wert: m, text: m }))}
                  bei={(v) => setze({ menge: v || null })} />
              </Feld>
            )}

            <Feld k="aufnahme">
              <Auswahl wert={wahl.aufnahme ?? ""} platzhalter="normal"
                optionen={aufnahmen.map((a) => ({ wert: a, text: a }))}
                bei={waehleAufnahme} feld="aufnahme" />
            </Feld>

            <Feld k="blick">
              <Auswahl wert={wahl.blick ?? ""} platzhalter="kein fester Blick"
                optionen={blicke.map((b) => ({ wert: b.id, text: b.label }))}
                bei={(v) => setze({ blick: v || null })} feld="blick" />
            </Feld>

            {wahl.aufnahme === "erwischt" && (
              <Feld k="ausdruck">
                <Auswahl wert={wahl.ausdruck ?? ""} platzhalter="Ausdruck"
                  optionen={AUSDRUCK.map((a) => ({ wert: a, text: a }))}
                  bei={(v) => setze({ ausdruck: v || null })} />
              </Feld>
            )}

            <Feld k="look">
              <Auswahl wert={wahl.look ?? ""} platzhalter="Handy, vorhandenes Licht"
                optionen={looke.map((l) => ({ wert: l, text: l }))}
                bei={(v) => setze({ look: v || null })} feld="look" />
            </Feld>

            <Feld k="focus">
              <Auswahl wert={wahl.focus ?? ""} platzhalter="Kontakt und Gesicht"
                optionen={schaerfen.map((s) => ({ wert: s, text: s }))}
                bei={(v) => setze({ focus: v || null })} feld="focus" />
            </Feld>

            <Feld k="zusatz">
              <input
                value={wahl.zusatz ?? ""}
                onChange={(e) => setze({ zusatz: e.target.value })}
                placeholder="z. B. Schweiß auf der Haut"
                className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
              />
            </Feld>

            <p className="text-xs text-neutral-500">
              {kurz(zeilen, 160) || "Noch nichts gewählt."}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={bauen}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-sm text-white hover:bg-violet-500">
          <Wand2 size={16} /> Prompt bauen
        </button>
        <button type="button" onClick={nurNegativ}
          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-800 hover:bg-neutral-100">
          Nur Negativ
        </button>
        <button type="button" onClick={zuruecksetzen}
          className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-100">
          <RotateCcw size={16} /> Zurücksetzen
        </button>
        {onClose && (
          <button type="button" onClick={onClose}
            className="ml-auto text-sm text-neutral-500 hover:text-neutral-800">
            schließen
          </button>
        )}
      </div>
    </div>
  );
}

function Feld({ k, children }) {
  const block = BLOECKE.find((b) => b.key === k);
  if (!block) return null;
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-neutral-800">
        {block.nr}. {block.label}
      </span>
      {children}
      <span className="text-[11px] leading-snug text-neutral-500">{block.hilfe}</span>
    </div>
  );
}

function Auswahl({ wert, platzhalter, optionen, bei, feld }) {
  return (
    <select
      value={wert}
      onChange={(e) => bei(e.target.value)}
      className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
    >
      <option value="">{platzhalter}</option>
      {optionen.map((o) => (
        <option
          key={o.wert}
          value={o.wert}
          disabled={Boolean(o.gesperrt)}
          title={o.gesperrt ?? grund(feld, o.wert)}
        >
          {o.gesperrt ? `${o.text} (gesperrt)` : o.text}
        </option>
      ))}
    </select>
  );
}