import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, ClipboardCopy, RotateCcw, Wand2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import {
  AKTE, AUSDRUCK, FINGER, FORMAT, HALTUNGEN, ORTE, QUELLEN, SPERMA, SQUIRT, TOYS,
  GRENZE, NEG_MAX, TIEFE_TEXT,
  akteFuerOrt, buildNeg, buildPrompt, fehltListe, formatFuer, gesichtLage,
  haltungSatz, haltungenFuer, istEdge, kamerasFuer, kamerasSortiert,
  leereWahl, nachziehen, quellenFuer, refIds, refsAusSet, spermaMoeglich,
  spielarten, tiefenFuer, toysFuer, vorschauText, werkzeugFuer,
} from "../../lib/promptNeu.js";

const SPEICHER = "baukasten_wahl_v56";

// Optionen kommen je nach Stand als { wert, text } oder { id, label }.
const alsOption = (o) => ({
  wert: o?.wert ?? o?.id ?? "",
  text: o?.text ?? o?.label ?? String(o?.wert ?? o?.id ?? ""),
});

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
  const liste = (optionen || []).map(alsOption);
  return (
    <div className="flex flex-wrap gap-1.5">
      {liste.map((o) => {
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

function Kachel({ set, bild, refs, aktiv, auto, bei }) {
  return (
    <button
      type="button"
      onClick={bei}
      title={refs ? `${set.name} · ${refs} Referenzfotos` : `${set.name} · kein Referenzfoto`}
      style={{ padding: 0, width: 58, flex: "0 0 auto", border: "none", background: "none", cursor: "pointer", textAlign: "left" }}
    >
      <span
        style={{
          display: "block",
          position: "relative",
          height: 74,
          borderRadius: 8,
          overflow: "hidden",
          outline: aktiv ? "2px solid #c2410c" : "1px solid #e2e2e6",
          background: "#ececf0",
        }}
      >
        {bild ? (
          <SignedImage image={{ file_uri: bild }} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-xs text-neutral-400">
            {String(set.name || "?").slice(0, 2)}
          </span>
        )}
        {refs > 0 && (
          <span style={{ position: "absolute", right: 0, top: 0, background: "#0f766e", color: "#fff", fontSize: 10, padding: "0 3px", borderBottomLeftRadius: 6 }}>
            {refs}
          </span>
        )}
        {aktiv && (
          <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: "#c2410c", color: "#fff", fontSize: 9, textAlign: "center", padding: "1px 0" }}>
            {auto ? "auto" : "gewählt"}
          </span>
        )}
      </span>
      <span style={{ display: "block", fontSize: 10.5, color: "#5a5a60", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {set.name || "ohne Namen"}
      </span>
    </button>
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
    return nachziehen({ ...leereWahl(), ...JSON.parse(roh) });
  } catch {
    return leereWahl();
  }
}

export default function PromptBaukasten({ onTake, onMissing, onPersonen, onClose }) {
  const [wahl, setWahl] = useState(leer);
  const [offen, setOffen] = useState(true);
  const [kopiert, setKopiert] = useState("");
  const [bilder, setBilder] = useState({});
  const [autoEr, setAutoEr] = useState(null);

  const { data: setData, isPending } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: () => base44.entities.IdentitySet.list({ sort: "-created_date", limit: 50 }),
    staleTime: 60 * 1000,
  });

  const alle = useMemo(() => {
    const roh = setData?.items ?? setData;
    return Array.isArray(roh) ? roh.filter(Boolean) : [];
  }, [setData]);

  const liste = useMemo(() => alle.filter((p) => refsAusSet(p).length > 0), [alle]);
  const frauen = useMemo(() => liste.filter((p) => (p.kind ?? "her") !== "him"), [liste]);
  const maenner = useMemo(() => liste.filter((p) => p.kind === "him"), [liste]);

  useEffect(() => {
    try {
      localStorage.setItem(SPEICHER, JSON.stringify(wahl));
    } catch {
      /* gesperrt */
    }
  }, [wahl]);

  useEffect(() => {
    let aktiv = true;
    const paare = liste.map((p) => ({ id: p.id, assetId: refsAusSet(p)[0] })).filter((e) => e.assetId);
    if (!paare.length) {
      setBilder({});
      return () => { aktiv = false; };
    }
    Promise.all(paare.map(({ id, assetId }) =>
      Promise.resolve(base44.entities.ImageAsset.get(assetId))
        .then((a) => [id, a?.thumbnail_url || a?.file_url])
        .catch(() => null)))
      .then((r) => {
        if (!aktiv) return;
        const map = {};
        r.filter(Boolean).forEach(([id, uri]) => { if (uri) map[id] = uri; });
        setBilder(map);
      });
    return () => { aktiv = false; };
  }, [liste]);

  // Du bist automatisch drin: erster Mann mit Referenz, sobald einer da ist.
  useEffect(() => {
    if (wahl.erSet || !maenner.length) return;
    const erster = maenner[0];
    setAutoEr(erster.id);
    setWahl((alt) => (alt.erSet ? alt : { ...alt, erSet: erster }));
  }, [maenner, wahl.erSet]);

  const allein = wahl.spielart === "allein";

  const effektiv = useMemo(
    () => ({
      ...wahl,
      bilder: refsAusSet(wahl.sieSet),
      meine: allein ? [] : refsAusSet(wahl.erSet),
    }),
    [wahl, allein]
  );

  // Das Studio bekommt die Personen sofort, nicht erst beim Uebernehmen.
  useEffect(() => {
    onPersonen?.({ sieSet: wahl.sieSet, erSet: wahl.erSet, allein });
  }, [wahl.sieSet, wahl.erSet, allein, onPersonen]);

  const setze = (feld, wert) =>
    setWahl((alt) => {
      const roh = { ...alt, [feld]: wert };
      if (feld === "spielart") {
        roh.akt = null;
        roh.haltung = null;
        roh.sperma = null;
      }
      if (feld === "ort") {
        roh.akt = null;
        roh.haltung = null;
        roh.toy = null;
        roh.tiefe = 1;
      }
      if (feld === "akt") {
        const a = AKTE.find((x) => x.id === wert);
        roh.haltung = null;
        roh.toy = null;
        roh.tiefe = 1;
        roh.loch = a?.loch || "v";
      }
      if (feld === "haltung") roh.cam = null;
      return nachziehen(roh);
    });

  const akt = AKTE.find((a) => a.id === wahl.akt) || null;
  const haltung = HALTUNGEN.find((h) => h.id === wahl.haltung) || null;
  const werkzeug = werkzeugFuer(wahl.akt);

  const aktListe = useMemo(() => (wahl.ort ? akteFuerOrt(wahl.ort, wahl.spielart) : []), [wahl.ort, wahl.spielart]);
  const haltungListe = useMemo(() => {
    if (!wahl.akt || !wahl.ort) return [];
    return haltungenFuer(wahl.ort, wahl.akt, wahl.quelle, wahl.spielart);
  }, [wahl.ort, wahl.akt, wahl.quelle, wahl.spielart]);
  const quelleListe = useMemo(() => quellenFuer(wahl), [wahl.akt, wahl.spielart, wahl.quelle]);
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

  // Nummern laufen mit: ausgeblendete Felder lassen keine Luecke.
  let zaehler = 0;
  const nr = () => {
    zaehler += 1;
    return zaehler;
  };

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

          <Feld nr={nr()} titel="Was möchtest du sehen" hinweis={allein ? "Sie allein: dein Bild geht nicht mit, kein Mann im Bild." : null}>
            <Chips eng wert={wahl.spielart} optionen={spielarten()} bei={(v) => setze("spielart", v)} />

            <div className="mt-2 flex flex-col gap-1">
              <span className="text-[11px] text-neutral-500">Frau{isPending ? " · lädt" : wahl.sieSet ? "" : " · fehlt"}</span>
              <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }}>
                {frauen.map((p) => (
                  <Kachel
                    key={p.id}
                    set={p}
                    bild={bilder[p.id]}
                    refs={refsAusSet(p).length}
                    aktiv={wahl.sieSet?.id === p.id}
                    bei={() => setze("sieSet", wahl.sieSet?.id === p.id ? null : p)}
                  />
                ))}
                {!frauen.length && !isPending && (
                  <span className="text-xs text-neutral-400">Keine Frau mit markierter Referenz. Unter Referenzen anlegen.</span>
                )}
              </div>
            </div>

            <div className={`mt-2 flex flex-col gap-1 ${allein ? "opacity-60" : ""}`}>
              <span className="text-[11px] text-neutral-500">
                {allein ? "Du · nur Kamera" : `Du${wahl.erSet ? (autoEr === wahl.erSet.id ? " · automatisch" : "") : " · fehlt"}`}
              </span>
              <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }}>
                {maenner.map((p) => (
                  <Kachel
                    key={p.id}
                    set={p}
                    bild={bilder[p.id]}
                    refs={refsAusSet(p).length}
                    aktiv={wahl.erSet?.id === p.id}
                    auto={autoEr === p.id}
                    bei={() => {
                      setAutoEr(null);
                      setWahl((alt) => ({ ...alt, erSet: alt.erSet?.id === p.id ? null : p }));
                    }}
                  />
                ))}
                {!maenner.length && !isPending && (
                  <span className="text-xs text-neutral-400">Kein Mann mit markierter Referenz. Unter Referenzen anlegen.</span>
                )}
              </div>
            </div>
          </Feld>

          <Feld nr={nr()} titel="Wo" hinweis={wahl.spielart ? null : "Erst wählen, was du sehen willst."}>
            <Chips eng wert={wahl.ort} optionen={ORTE.map((o) => ({ wert: o.id, text: o.label }))} bei={(v) => setze("ort", wahl.ort === v ? null : v)} />
          </Feld>

          <Feld nr={nr()} titel="Handlung" hinweis={wahl.ort ? null : "Erst den Ort wählen."}>
            {wahl.ort ? (
              aktListe.length ? (
                <Chips wert={wahl.akt} optionen={aktListe.map((a) => ({ wert: a.id, text: a.label }))} bei={(v) => setze("akt", wahl.akt === v ? null : v)} />
              ) : (
                <p className="text-xs text-neutral-400">An diesem Ort geht nichts.</p>
              )
            ) : (
              <p className="text-xs text-neutral-400">Erst den Ort wählen.</p>
            )}
          </Feld>

          <Feld nr={nr()} titel="Stellung" hinweis={haltung ? haltungSatz(haltung.id) : null}>
            {wahl.akt ? (
              haltungListe.length ? (
                <Chips wert={wahl.haltung} optionen={haltungListe.map((h) => ({ wert: h.id, text: h.label }))} bei={(v) => setze("haltung", wahl.haltung === v ? null : v)} />
              ) : (
                <p className="text-xs text-neutral-400">Für diese Handlung gibt es keine passende Stellung.</p>
              )
            ) : (
              <p className="text-xs text-neutral-400">Erst die Handlung wählen.</p>
            )}
          </Feld>

          {zeigtEindringen && (
            <Feld
              nr={nr()}
              titel={werkzeug === "toy" ? "Toy und Tiefe" : werkzeug === "penis" ? "Tiefe, mit Penis" : werkzeug === "finger" ? "Finger" : werkzeug === "mund" ? "Im Mund" : "Eindringen"}
              hinweis={werkzeug === "reiben" ? "nur anreiben, nichts innen" : werkzeug === "mund" ? "Lippen hinter der Eichel, Schaft halb im Mund" : null}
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

          <Feld nr={nr()} titel="Ausdruck">
            <Chips eng wert={wahl.ausdruck} optionen={AUSDRUCK.map((a) => ({ wert: a.id, text: a.label }))} bei={(v) => setze("ausdruck", wahl.ausdruck === v ? null : v)} />
          </Feld>

          <Feld nr={nr()} titel="Squirt">
            <Chips eng wert={wahl.squirt} optionen={SQUIRT.map((s) => ({ wert: s.id, text: s.label }))} bei={(v) => setze("squirt", wahl.squirt === v ? null : v)} />
          </Feld>

          {spermaMoeglich(effektiv) && (
            <Feld nr={nr()} titel="Sperma">
              <Chips eng wert={wahl.sperma} optionen={SPERMA.map((s) => ({ wert: s.id, text: s.label }))} bei={(v) => setze("sperma", wahl.sperma === v ? null : v)} />
            </Feld>
          )}

          <Feld nr={nr()} titel="Quelle">
            <Chips eng wert={wahl.quelle} optionen={QUELLEN.filter((q) => quelleListe.includes(q.id)).map((q) => ({ wert: q.id, text: q.label }))} bei={(v) => setze("quelle", v)} />
          </Feld>

          <Feld
            nr={nr()}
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

          <Feld nr={nr()} titel="Vorschau">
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
              onClick={() => onTake?.({ prompt, negative: neg, aspect: format, allein, sieSet: wahl.sieSet, erSet: wahl.erSet })}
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
            <button type="button" onClick={() => { setWahl(leereWahl()); setAutoEr(null); }} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm">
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