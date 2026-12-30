import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ClipboardCopy, RotateCcw, Wand2 } from "lucide-react";
import {
  AKTE, AUSDRUCK, FINGER, FORMAT, HALTUNGEN, ORTE, QUELLEN, SPERMA, SQUIRT, TOYS,
  GRENZE, NEG_MAX, TIEFE_TEXT,
  akteFuerOrt, buildNeg, buildPrompt, fehltListe, formatFuer, gesichtLage,
  haltungSatz, haltungenFuer, haltungenFuerAkt, istEdge, kamerasFuer, kamerasSortiert,
  leereWahl, nachziehen, orteFuer, quellenFuer, refIds, tiefenFuer, toysFuer,
  vorschauText, werkzeugFuer,
} from "../../lib/promptNeu.js";

const SPEICHER = "baukasten_wahl_v53";

function Feld({ nr, titel, hinweis, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium uppercase tracking-wide text-neutral-500">
        {nr}. {titel}
      </label>
      {children}
      {hinweis && <p className="text-xs text-neutral-400">{hinweis}</p>}
    </div>
  );
}

function Chips({ optionen, wert, bei, eng, duenn = () => false }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {optionen.map((o) => {
        const aktiv = String(o.wert) === String(wert ?? "");
        return (
          <button
            key={o.wert}
            type="button"
            onClick={() => bei(o.wert)}
            className={[
              "rounded-full border transition",
              eng ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm",
              aktiv
                ? "border-neutral-900 bg-neutral-900 text-white"
                : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500",
              duenn(o.wert) && !aktiv ? "opacity-50" : "",
            ].join(" ")}
          >
            {o.text}
          </button>
        );
      })}
    </div>
  );
}

function leer() {
  let roh = null;
  try {
    roh = localStorage.getItem(SPEICHER);
  } catch {
    return leereWahl();
  }
  if (!roh) return leereWahl();
  try {
    return { ...leereWahl(), ...JSON.parse(roh) };
  } catch {
    return leereWahl();
  }
}

export default function PromptBaukasten({ sieRefs = [], meineRefs = [], onTake, onMissing, onClose }) {
  const [wahl, setWahl] = useState(leer);
  const [offen, setOffen] = useState(true);
  const [kopiert, setKopiert] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(SPEICHER, JSON.stringify(wahl));
    } catch {
      /* gesperrt */
    }
  }, [wahl]);

  const effektiv = useMemo(
    () => ({ ...wahl, bilder: sieRefs, meine: meineRefs }),
    [wahl, sieRefs, meineRefs]
  );

  const setze = (feld, wert) =>
    setWahl((alt) => {
      const roh = { ...alt, [feld]: wert };
      if (feld === "akt") {
        const a = AKTE.find((x) => x.id === wert);
        roh.ort = null;
        roh.haltung = null;
        roh.toy = null;
        roh.tiefe = 1;
        roh.loch = a?.loch || "v";
      }
      if (feld === "ort") roh.haltung = null;
      return nachziehen(roh);
    });

  const akt = AKTE.find((a) => a.id === wahl.akt) || null;
  const haltung = HALTUNGEN.find((h) => h.id === wahl.haltung) || null;
  const werkzeug = werkzeugFuer(wahl.akt);

  const aktListe = useMemo(() => (wahl.ort ? akteFuerOrt(wahl.ort) : AKTE), [wahl.ort]);
  const ortListe = useMemo(() => (wahl.akt ? orteFuer(wahl.akt) : ORTE), [wahl.akt]);
  const haltungListe = useMemo(() => {
    if (wahl.ort) return haltungenFuer(wahl.ort, wahl.akt, wahl.quelle);
    if (wahl.akt) return haltungenFuerAkt(wahl.akt);
    return HALTUNGEN;
  }, [wahl.ort, wahl.akt, wahl.quelle]);
  const quelleListe = useMemo(() => quellenFuer(wahl), [wahl.akt, wahl.quelle]);
  const camListe = useMemo(
    () => (wahl.akt ? kamerasSortiert(kamerasFuer(wahl.akt, wahl.ort, wahl.haltung, wahl.quelle), wahl.akt) : []),
    [wahl.akt, wahl.ort, wahl.haltung, wahl.quelle]
  );
  const tiefen = useMemo(() => tiefenFuer(wahl.akt), [wahl.akt]);
  const toys = useMemo(() => (akt?.loch ? toysFuer(akt.loch) : []), [akt]);
  const finger = useMemo(
    () => (akt?.hand ? FINGER.filter((f) => f.wer === akt.hand && f.loch === akt.loch) : []),
    [akt]
  );

  const prompt = useMemo(() => buildPrompt(effektiv), [effektiv]);
  const neg = useMemo(() => buildNeg(effektiv), [effektiv]);
  const zeilen = useMemo(() => vorschauText(effektiv).split("\n").filter(Boolean), [effektiv]);
  const format = useMemo(() => formatFuer(wahl.cam), [wahl.cam]);
  const fehlt = useMemo(() => fehltListe(effektiv), [effektiv]);
  const fertig = fehlt.length === 0;

  useEffect(() => {
    onMissing?.(fehlt);
  }, [fehlt, onMissing]);

  async function kopiere(text, was) {
    try {
      await navigator.clipboard.writeText(text);
      setKopiert(was);
      setTimeout(() => setKopiert(""), 1500);
    } catch {
      setKopiert("");
    }
  }

  const zeigtEindringen =
    Boolean(wahl.akt) &&
    (tiefen.length > 0 || toys.length > 0 || finger.length > 0 || werkzeug === "anreiben" || werkzeug === "mund" || werkzeug === "reiben");

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4">
      <button type="button" onClick={() => setOffen((o) => !o)} className="flex items-center justify-between text-left">
        <span className="text-sm font-semibold">Baukasten</span>
        <ChevronDown className={`h-4 w-4 transition ${offen ? "rotate-180" : ""}`} />
      </button>

      {offen && (
        <div className="flex flex-col gap-4">
          <div className="text-[11px] text-neutral-500">
            {refIds(effektiv).length} Referenzbild(er) verankert · {prompt.length}/{GRENZE} · Negativ {neg.length}/{NEG_MAX}
          </div>

          <Feld nr={1} titel="Handlung">
            {aktListe.length ? (
              <Chips wert={wahl.akt} optionen={aktListe.map((a) => ({ wert: a.id, text: a.label }))} bei={(v) => setze("akt", wahl.akt === v ? null : v)} />
            ) : (
              <p className="text-xs text-neutral-400">Für diesen Ort gibt es keine Handlung.</p>
            )}
          </Feld>

          <Feld nr={2} titel="Ort">
            <Chips eng wert={wahl.ort} optionen={ortListe.map((o) => ({ wert: o.id, text: o.label }))} bei={(v) => setze("ort", wahl.ort === v ? null : v)} />
          </Feld>

          <Feld nr={3} titel="Stellung" hinweis={haltung ? haltungSatz(haltung.id) : null}>
            {haltungListe.length ? (
              <Chips wert={wahl.haltung} optionen={haltungListe.map((h) => ({ wert: h.id, text: h.label }))} bei={(v) => setze("haltung", wahl.haltung === v ? null : v)} />
            ) : (
              <p className="text-xs text-neutral-400">Für diese Handlung gibt es keine Stellung.</p>
            )}
          </Feld>

          {zeigtEindringen && (
            <Feld
              nr={4}
              titel={werkzeug === "toy" ? "Toy und Tiefe" : werkzeug === "penis" ? "Tiefe, mit Penis" : werkzeug === "finger" ? "Finger" : "Eindringen"}
              hinweis={werkzeug === "reiben" ? "nur anreiben, nichts innen" : werkzeug === "mund" ? "im Mund, halb, Lippen hinter der Eichel" : null}
            >
              <div className="flex flex-col gap-2">
                {toys.length > 0 && (
                  <Chips eng wert={wahl.toy} optionen={toys.map((t) => ({ wert: t.id, text: t.label }))} bei={(v) => setze("toy", wahl.toy === v ? null : v)} />
                )}
                {finger.length > 0 && (
                  <Chips eng wert={wahl.anzahl} optionen={finger.map((f) => ({ wert: f.max, text: f.label }))} bei={(v) => setze("anzahl", v)} />
                )}
                {tiefen.length > 0 && (
                  <Chips eng wert={wahl.tiefe} optionen={tiefen} bei={(v) => setze("tiefe", v)} />
                )}
              </div>
            </Feld>
          )}

          <Feld nr={5} titel="Ausdruck">
            <Chips eng wert={wahl.ausdruck} optionen={AUSDRUCK.map((a) => ({ wert: a.id, text: a.label }))} bei={(v) => setze("ausdruck", wahl.ausdruck === v ? null : v)} />
          </Feld>

          <Feld nr={6} titel="Squirt">
            <Chips eng wert={wahl.squirt} optionen={SQUIRT.map((s) => ({ wert: s.id, text: s.label }))} bei={(v) => setze("squirt", wahl.squirt === v ? null : v)} />
          </Feld>

          <Feld nr={7} titel="Sperma">
            <Chips eng wert={wahl.sperma} optionen={SPERMA.map((s) => ({ wert: s.id, text: s.label }))} bei={(v) => setze("sperma", wahl.sperma === v ? null : v)} />
          </Feld>

          <Feld nr={8} titel="Quelle">
            <Chips eng wert={wahl.quelle} optionen={QUELLEN.filter((q) => quelleListe.includes(q.id)).map((q) => ({ wert: q.id, text: q.label }))} bei={(v) => setze("quelle", v)} />
          </Feld>

          <Feld
            nr={9}
            titel="Kamera"
            hinweis={camListe.length ? `Format ${FORMAT[format] ?? format} · ${gesichtLage(effektiv)}` : "Erst Handlung und Stellung wählen."}
          >
            {camListe.length ? (
              <>
                <Chips
                  eng
                  wert={wahl.cam}
                  optionen={camListe.map((c) => ({ wert: c.id, text: c.label }))}
                  bei={(v) => setWahl((a) => ({ ...a, cam: v }))}
                  duenn={(v) => Boolean(wahl.akt) && istEdge(wahl.akt, v)}
                />
                {wahl.akt && camListe.some((c) => istEdge(wahl.akt, c.id)) && (
                  <p className="text-[11px] text-neutral-400">Blass: Kontakt liegt knapp im Bild.</p>
                )}
              </>
            ) : (
              <p className="text-xs text-neutral-400">Erst Handlung und Stellung wählen.</p>
            )}
          </Feld>

          <Feld nr={10} titel="Vorschau">
            <div className="rounded-lg bg-neutral-50 p-3 text-xs text-neutral-600">
              {zeilen.length ? zeilen.map((z) => <div key={z}>{z}</div>) : "Noch nichts gewählt."}
            </div>
          </Feld>

          {fehlt.length > 0 && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-800">
              Es fehlt noch: {fehlt.join(", ")}.
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!fertig}
              onClick={() => onTake?.({ prompt, negative: neg, aspect: format })}
              className="rounded-lg bg-neutral-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-40"
            >
              <Wand2 className="mr-1 inline h-4 w-4" />
              Beides übernehmen
            </button>
            <button type="button" onClick={() => kopiere(prompt, "prompt")} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm">
              <ClipboardCopy className="mr-1 inline h-4 w-4" />
              {kopiert === "prompt" ? "kopiert" : "Prompt"}
            </button>
            <button type="button" onClick={() => kopiere(neg, "negativ")} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm">
              <ClipboardCopy className="mr-1 inline h-4 w-4" />
              {kopiert === "negativ" ? "kopiert" : "Negativ"}
            </button>
            <button type="button" onClick={() => setWahl(leereWahl())} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm">
              <RotateCcw className="mr-1 inline h-4 w-4" />
              Zurücksetzen
            </button>
            {onClose && (
              <button type="button" onClick={() => { setOffen(false); onClose(); }} className="ml-auto rounded-lg px-3 py-2 text-sm text-neutral-500">
                schließen
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}