import { useEffect, useMemo, useState } from "react";
import { ChevronDown, RotateCcw, Wand2 } from "lucide-react";

import {
  ART, BLOECKE, CAMS, QUELLEN,
  aktionenFuer, anschnittFuer, aufnahmeFuer, bereinige, bildFuer, buildNegative,
  buildPrompt, fesselnFuer, fluessigFuer, gesichtFuer, haendeFuer, kamerasFuer,
  kleidungFuer, kurz, leereWahl, lookFuer, orteFuer, posesFuer, tiefeFuer,
  uebersicht, werkzeugeFuer, winkelFuer,
} from "@/lib/promptBaukasten";

const SCHLUESSEL = "baukasten_wahl_v29";

function Feld({ k, children }) {
  const block = BLOECKE.find((b) => b.key === k);
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium uppercase tracking-wide text-neutral-500">
        {block?.nr}. {block?.label}
      </label>
      {children}
      {block?.hilfe && <p className="text-xs text-neutral-400">{block.hilfe}</p>}
    </div>
  );
}

function Auswahl({ wert, platzhalter, optionen, bei, gesperrt }) {
  return (
    <div className="relative">
      <select
        value={wert ?? ""}
        disabled={gesperrt}
        onChange={(e) => bei(e.target.value)}
        className="w-full appearance-none rounded-lg border border-neutral-300 bg-white px-3 py-2 pr-9 text-sm disabled:opacity-40"
      >
        <option value="">{platzhalter}</option>
        {optionen.map((o) => (
          <option key={o.wert} value={o.wert}>{o.text}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 top-2.5 h-4 w-4 text-neutral-400" />
    </div>
  );
}

function leer() {
  const roh = localStorage.getItem(SCHLUESSEL);
  if (!roh) return leereWahl();
  try {
    return bereinige({ ...leereWahl(), ...JSON.parse(roh) });
  } catch {
    return leereWahl();
  }
}

export default function PromptBaukasten({ onTake }) {
  const [wahl, setWahl] = useState(leer);
  const [offen, setOffen] = useState(true);

  useEffect(() => {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(wahl));
  }, [wahl]);

  const setze = (teil) => setWahl((alt) => bereinige({ ...alt, ...teil }));

  const werkzeuge = werkzeugeFuer(wahl);
  const posen = posesFuer(wahl);
  const orte = orteFuer(wahl);
  const haende = haendeFuer(wahl);
  const fesseln = fesselnFuer(wahl);
  const quellen = [0, 1, 2].filter((q) => q !== 2 || !["Dusche"].includes(wahl.ort));
  const kameras = kamerasFuer(wahl);
  const tiefen = tiefeFuer(wahl);
  const bilder = bildFuer(wahl);
  const schnitte = anschnittFuer(wahl);
  const gesichter = gesichtFuer(wahl);
  const aufnahmen = aufnahmeFuer(wahl);
  const kleidung = kleidungFuer();
  const fluessig = fluessigFuer(wahl);
  const lichter = lookFuer(wahl);
  const winkel = winkelFuer();

  const prompt = useMemo(() => buildPrompt(wahl), [wahl]);
  const negativ = useMemo(() => buildNegative(wahl), [wahl]);
  const fertig = Boolean(wahl.art && wahl.stellung && wahl.kamera);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4">
      <button
        type="button"
        onClick={() => setOffen((o) => !o)}
        className="flex items-center justify-between text-left"
      >
        <span className="text-sm font-semibold">Baukasten</span>
        <ChevronDown className={`h-4 w-4 transition ${offen ? "rotate-180" : ""}`} />
      </button>

      {offen && (
        <div className="flex flex-col gap-4">
          <Feld k="art">
            <Auswahl wert={wahl.art ?? ""} platzhalter="Was passiert"
              optionen={aktionenFuer().map((id) => ({ wert: id, text: ART[id].label }))}
              bei={(v) => setze({ art: v || null, werkzeug: null, ort: null, stellung: null, tiefe: null, kamera: null, bild: null, anschnitt: null, fesseln: null, gesicht: null })} />
          </Feld>

          {werkzeuge && (
            <Feld k="werkzeug">
              <Auswahl wert={wahl.werkzeug ?? ""} platzhalter="Womit"
                optionen={werkzeuge.map((w) => ({ wert: w, text: ART[wahl.art]?.[w]?.label ?? w }))}
                bei={(v) => setze({ werkzeug: v || null, stellung: null, tiefe: null })} />
            </Feld>
          )}

          {tiefen.length > 0 && (
            <Feld k="tiefe">
              <Auswahl wert={String(wahl.tiefe ?? "")} platzhalter="Wie tief"
                optionen={tiefen.map((t) => ({ wert: String(t.index), text: t.gesperrt ? `${t.label} (nicht von oben)` : t.label }))}
                bei={(v) => setze({ tiefe: v === "" ? null : Number(v) })} />
            </Feld>
          )}

          <Feld k="bild">
            {bilder.length > 0 ? (
              <Auswahl wert={wahl.bild ?? ""} platzhalter="Was zeigt das Bild"
                optionen={bilder.map((b) => ({ wert: b.id, text: b.label }))}
                bei={(v) => setze({ bild: v || null, gesicht: null, aufnahme: null, fluessigkeit: null })} />
            ) : (
              <p className="rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-sm text-neutral-500">
                Erst Handlung und Haltung wählen.
              </p>
            )}
          </Feld>

          <Feld k="anschnitt">
            <Auswahl wert={wahl.anschnitt ?? ""} platzhalter="wie das Bild es vorgibt"
              optionen={schnitte.map((a) => ({ wert: a.id, text: a.label }))}
              bei={(v) => setze({ anschnitt: v || null, fluessigkeit: null })} />
          </Feld>

          <Feld k="ort">
            <Auswahl wert={wahl.ort ?? ""} platzhalter="Wo"
              optionen={orte.map((o) => ({ wert: o, text: o }))}
              bei={(v) => setze({ ort: v || null, stellung: null, fesseln: null })} />
          </Feld>

          <Feld k="stellung">
            <Auswahl wert={wahl.stellung ?? ""} platzhalter="Haltung"
              optionen={posen.map((p) => ({ wert: p.id, text: kurz(p.label, 70) }))}
              bei={(v) => setze({ stellung: v || null, tiefe: null })} />
          </Feld>

          <Feld k="haende">
            <Auswahl wert={wahl.haende ?? ""} platzhalter="frei"
              optionen={haende.map((h) => ({ wert: h, text: h }))}
              gesperrt={Boolean(wahl.fesseln && wahl.fesseln !== "keine")}
              bei={(v) => setze({ haende: v || null, kamera: null })} />
          </Feld>

          <Feld k="fesseln">
            <Auswahl wert={wahl.fesseln ?? ""} platzhalter="keine"
              optionen={fesseln.map((f) => ({ wert: f, text: f }))}
              bei={(v) => setze({ fesseln: v || null, haende: null, kamera: null })} />
          </Feld>

          <Feld k="quelle">
            <Auswahl wert={String(wahl.quelle ?? 0)} platzhalter="du filmst"
              optionen={quellen.map((q) => ({ wert: String(q), text: QUELLEN[q] }))}
              bei={(v) => setze({ quelle: Number(v), kamera: null })} />
          </Feld>

          <Feld k="kamera">
            {kameras.length > 0 ? (
              <Auswahl wert={wahl.kamera ?? ""} platzhalter="Kamerawinkel"
                optionen={kameras.map((id) => ({ wert: id, text: CAMS[id]?.label ?? id }))}
                bei={(v) => setze({ kamera: v || null, bild: null, anschnitt: null, gesicht: null })} />
            ) : (
              <p className="rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-sm text-neutral-500">
                Für diese Kombination gibt es keinen Winkel. Wechsle Haltung, Hände oder Quelle.
              </p>
            )}
          </Feld>

          <Feld k="winkel">
            <Auswahl wert={wahl.winkel ?? "passend"} platzhalter="nur passende Winkel"
              optionen={winkel.map((w) => ({ wert: w.id, text: w.label }))}
              bei={(v) => setze({ winkel: v || "passend", kamera: null })} />
          </Feld>

          <Feld k="aufnahme">
            <Auswahl wert={wahl.aufnahme ?? ""} platzhalter="normal"
              optionen={aufnahmen.map((a) => ({ wert: a, text: a }))}
              bei={(v) => setze({ aufnahme: v || null, gesicht: null })} />
          </Feld>

          <Feld k="gesicht">
            {gesichter.length > 0 ? (
              <Auswahl wert={wahl.gesicht ?? ""} platzhalter="kein fester Ausdruck"
                optionen={gesichter.map((g) => ({ wert: g.id, text: g.label }))}
                bei={(v) => setze({ gesicht: v || null })} />
            ) : (
              <p className="rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-sm text-neutral-500">
                Ihr Gesicht ist nicht im Bild.
              </p>
            )}
          </Feld>

          <Feld k="kleidung">
            <Auswahl wert={wahl.kleidung ?? ""} platzhalter="nackt"
              optionen={kleidung.map((k) => ({ wert: k, text: k }))}
              bei={(v) => setze({ kleidung: v || null })} />
          </Feld>

          <Feld k="fluessigkeit">
            <Auswahl wert={wahl.fluessigkeit ?? ""} platzhalter="kein"
              optionen={fluessig.map((f) => ({ wert: f, text: f }))}
              bei={(v) => setze({ fluessigkeit: v || null, licht: null })} />
          </Feld>

          <Feld k="licht">
            <Auswahl wert={wahl.licht ?? ""} platzhalter="Kunstlicht"
              optionen={lichter.map((l) => ({ wert: l, text: l }))}
              bei={(v) => setze({ licht: v || null })} />
          </Feld>

          <Feld k="zusatz">
            <input
              value={wahl.zusatz ?? ""}
              onChange={(e) => setze({ zusatz: e.target.value })}
              placeholder="Freitext"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </Feld>

          <div className="rounded-lg bg-neutral-50 p-3 text-xs text-neutral-600">
            {uebersicht(wahl) || "Noch nichts gewählt."}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!fertig}
              onClick={() => onTake?.({ prompt, negative: negativ, art: wahl.art, depth: wahl.tiefe })}
              className="rounded-lg bg-neutral-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-40"
            >
              <Wand2 className="mr-1 inline h-4 w-4" />
              Beides übernehmen
            </button>
            <button
              type="button"
              onClick={() => setWahl(leereWahl())}
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            >
              <RotateCcw className="mr-1 inline h-4 w-4" />
              Zurücksetzen
            </button>
          </div>
        </div>
      )}
    </div>
  );
}