// src/components/scene/PromptBaukasten.jsx
// Reihenfolge: Wer, was passiert, wo, Stellung, Tiefe, Aufnahme, Winkel,
// Bildinhalt, Referenzen, Prompt. Es erscheint nur, was zur Handlung passt.

import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import {
  AKTE, AUSDRUCK, FINGER, GRENZE, KOPF, NEG_MAX, QUELLEN, SPERMA, SPIELARTEN, SQUIRT,
  allein as istAllein, buildNeg, buildPrompt, camId, fehltListe, formatFuer, haltungenFuer,
  kamerasFuer, kamerasSortiert, leereWahl, nachziehen, orteFuer, pruefe, quellenFuer,
  refIds as refIdsVon, tiefenFuer, toyLoch, toysFuer, werkzeugArt,
} from "@/lib/promptNeu";

const MAX_HALTUNG = 18;

const norm = (v) => String(v ?? "").trim().toLowerCase();
const zeilen = (daten) => (Array.isArray(daten) ? daten : daten?.items ?? []);
const bild = (b) => ({
  ...b,
  file_uri: b?.file_uri || b?.file_url || b?.thumbnail_url || b?.thumb_url || b?.url || b?.signed_url,
});

const NAMENSFELDER = ["person", "person_name", "name_person", "identity_name", "set_name"];
const passtZuName = (b, name) => {
  const person = norm(name);
  if (!person) return false;
  if (norm(b?.name).includes(person)) return true;
  return NAMENSFELDER.some((feld) => {
    const wert = b?.[feld];
    if (Array.isArray(wert)) return wert.map(norm).includes(person);
    return norm(wert) === person;
  });
};

const holeBilder = async (ids) => {
  const raus = [];
  for (const id of ids) {
    const b = await base44.entities.ImageAsset.get(id).catch(() => null);
    if (b) raus.push(bild(b));
  }
  return raus;
};

const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const BEHALTEN = ["ausdruck", "sperma", "squirt", "bilder", "meine", "sieSet", "erSet"];
const passtSpielart = (a, allein) => (allein ? a.solo === true : a.solo !== true);

function Feld({ nummer, titel, hinweis, children }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-2.5">
      <div className="mb-1.5 flex items-baseline gap-2">
        <span className="text-[11px] tabular-nums text-slate-400">{nummer}</span>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{titel}</h3>
      </div>
      {hinweis ? <p className="mb-1.5 text-[11px] leading-snug text-slate-400">{hinweis}</p> : null}
      {children}
    </section>
  );
}

function Chip({ aktiv, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "rounded-md border px-2 py-1 text-[11px] leading-snug text-left transition",
        aktiv
          ? "border-emerald-500 bg-emerald-50 text-emerald-700"
          : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function Kachel({ b, gewaehlt, onWaehlen, onGross }) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onWaehlen}
        className={[
          "block h-16 w-16 overflow-hidden rounded border",
          gewaehlt ? "border-emerald-500 ring-1 ring-emerald-500/50" : "border-slate-200",
        ].join(" ")}
      >
        <SignedImage image={b} className="h-16 w-16 object-cover" />
      </button>
      <button
        type="button"
        onClick={onGross}
        title="groß ansehen"
        className="absolute -right-1 -top-1 rounded-full border border-slate-300 bg-white px-1 text-[10px] text-slate-600 shadow"
      >
        +
      </button>
    </div>
  );
}

export default function PromptBaukasten({ wahl: wahlAussen, setWahl: setWahlAussen, onBuild }) {
  const qc = useQueryClient();
  const [intern, setIntern] = useState(leereWahl);
  const [gross, setGross] = useState(null);
  const [alleHaltungen, setAlleHaltungen] = useState(false);

  const wahl = wahlAussen ?? intern;
  const setWahl = (updater) => {
    const next = typeof updater === "function" ? updater(wahl) : updater;
    if (setWahlAussen) setWahlAussen(next);
    else setIntern(next);
  };
  const setz = (teil) => setWahl((w) => ({ ...w, ...teil }));

  const allein = istAllein(wahl);
  const akt = AKTE.find((a) => a.id === wahl.akt) || null;
  const werkzeug = werkzeugArt(wahl);

  // ---------- Listen ----------
  const akte = useMemo(() => AKTE.filter((a) => passtSpielart(a, allein)), [allein]);
  const orte = useMemo(() => orteFuer(wahl.akt), [wahl.akt]);
  const haltungen = useMemo(
    () => (wahl.akt ? haltungenFuer(wahl.ort, wahl.akt) : []),
    [wahl.ort, wahl.akt]
  );
  const tiefen = useMemo(() => (akt?.tiefe ? tiefenFuer(wahl.akt, wahl.toy) : []), [wahl.akt, wahl.toy, akt?.tiefe]);
  const toys = useMemo(() => {
    if (!wahl.akt) return [];
    return toysFuer(werkzeug === "toy" ? akt?.loch : toyLoch(wahl.akt));
  }, [wahl.akt, werkzeug, akt?.loch]);

  const quellen = useMemo(() => {
    const erlaubt = quellenFuer(wahl);
    return QUELLEN.filter((q) => erlaubt.includes(q.id));
  }, [wahl.akt, wahl.spielart]);

  const cams = useMemo(
    () =>
      wahl.akt
        ? kamerasSortiert(
            kamerasFuer(wahl.akt, wahl.ort, wahl.haltung, wahl.kopf, wahl.quelle, allein),
            wahl.haltung
          )
        : [],
    [wahl.akt, wahl.ort, wahl.haltung, wahl.kopf, wahl.quelle, allein]
  );
  const gruppen = useMemo(() => [...new Set(cams.map((c) => c.gruppe))], [cams]);
  const sichtbar = alleHaltungen ? haltungen : haltungen.slice(0, MAX_HALTUNG);
  const kopfMoeglich = !allein && Number(wahl.quelle) !== 1;

  // ---------- Personen ----------
  const { data: setDaten } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: async () => zeilen(await base44.entities.IdentitySet.list()),
  });
  const sets = useMemo(() => (setDaten ?? []).filter((s) => norm(s?.name)), [setDaten]);
  const frauen = useMemo(() => sets.filter((s) => norm(s.kind) !== "him"), [sets]);
  const maenner = useMemo(() => sets.filter((s) => norm(s.kind) === "him"), [sets]);

  const { data: alleDaten } = useQuery({
    queryKey: ["bibliothek-bilder"],
    queryFn: async () => zeilen(await base44.entities.ImageAsset.list({ limit: 1000, sort: "created_date" })),
  });
  const alleBilder = useMemo(() => (alleDaten ?? []).map(bild).filter((b) => b.file_uri), [alleDaten]);

  const sieIds = useMemo(() => wahl?.sieSet?.ref_ids ?? [], [wahl?.sieSet]);
  const { data: sieDaten } = useQuery({
    queryKey: ["set-bilder", wahl?.sieSet?.id, sieIds.join(",")],
    enabled: Boolean(wahl?.sieSet?.id) && sieIds.length > 0,
    queryFn: () => holeBilder(sieIds),
  });
  const seineIds = useMemo(() => wahl?.erSet?.ref_ids ?? [], [wahl?.erSet]);
  const { data: seineDaten } = useQuery({
    queryKey: ["set-bilder", wahl?.erSet?.id, seineIds.join(",")],
    enabled: Boolean(wahl?.erSet?.id) && seineIds.length > 0,
    queryFn: () => holeBilder(seineIds),
  });

  const zugeordnet = (daten, set) => {
    if (!set) return [];
    const direkt = (daten ?? []).filter((b) => b.file_uri);
    const quelle = direkt.length ? direkt : alleBilder.filter((b) => passtZuName(b, set.name));
    const markiert = quelle.filter((b) => b.ref === true);
    return markiert.length ? markiert : quelle;
  };

  const sieBilder = useMemo(() => zugeordnet(sieDaten, wahl?.sieSet), [sieDaten, alleBilder, wahl?.sieSet]);
  const seineBilder = useMemo(() => zugeordnet(seineDaten, wahl?.erSet), [seineDaten, alleBilder, wahl?.erSet]);

  const waehlen = (feld, id) =>
    setWahl((w) => {
      const liste = new Set(w?.[feld] ?? []);
      if (liste.has(id)) liste.delete(id);
      else liste.add(id);
      return { ...w, [feld]: [...liste] };
    });

  const merken = async (set, id) => {
    if (!set?.id) return;
    const alt = new Set(set.ref_ids ?? []);
    alt.add(id);
    await base44.entities.IdentitySet.update(set.id, { ref_ids: [...alt] }).catch(() => null);
    qc.invalidateQueries({ queryKey: ["identity-sets"] });
    qc.invalidateQueries({ queryKey: ["set-bilder", set.id] });
  };

  // ---------- Aufräumen: alles in nachziehen ----------
  useEffect(() => {
    setWahl((w) => {
      const next = nachziehen(w);
      for (const feld of BEHALTEN) if (w[feld] !== undefined) next[feld] = w[feld];
      return gleich(next, w) ? w : next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wahl.akt, wahl.ort, wahl.quelle, wahl.toy, wahl.haltung, wahl.kopf, wahl.spielart, wahl.tiefe, wahl.anzahl, wahl.cam]);

  // ---------- Ergebnis ----------
  const roh = useMemo(() => buildPrompt(wahl), [wahl]);
  const rohNeg = useMemo(() => buildNeg(wahl), [wahl]);
  const geprueft = useMemo(() => pruefe(wahl, roh, rohNeg), [wahl, roh, rohNeg]);
  const prompt = geprueft.prompt || "";
  const negativ = geprueft.negative || "";
  const fehlt = useMemo(() => fehltListe(wahl), [wahl]);
  const format = formatFuer(camId(wahl)) === "quer" ? "4:3" : "9:16";
  const refIds = useMemo(() => refIdsVon(wahl), [wahl]);

  const wechsleSpielart = (id) => {
    setWahl((w) => {
      const next = { ...w, spielart: id };
      const a = AKTE.find((x) => x.id === w.akt);
      if (a && !passtSpielart(a, id === "allein")) next.akt = null;
      return next;
    });
    setAlleHaltungen(false);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-2 overflow-y-auto pr-1">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">Baukasten</h2>
        <button
          type="button"
          onClick={() => setWahl(leereWahl())}
          className="text-[11px] text-slate-400 hover:text-slate-600 hover:underline"
        >
          zurücksetzen
        </button>
      </div>

      <Feld nummer="1" titel="Wer ist im Bild">
        <div className="flex flex-wrap gap-1.5">
          {SPIELARTEN.map((e) => (
            <Chip key={e.id} aktiv={wahl.spielart === e.id} onClick={() => wechsleSpielart(e.id)}>
              {e.label}
            </Chip>
          ))}
        </div>
      </Feld>

      <Feld nummer="2" titel="Was passiert">
        <div className="flex flex-wrap gap-1.5">
          {akte.map((a) => (
            <Chip
              key={a.id}
              aktiv={wahl.akt === a.id}
              onClick={() => {
                setz({ akt: wahl.akt === a.id ? null : a.id, haltung: null, toy: null });
                setAlleHaltungen(false);
              }}
            >
              {a.label}
            </Chip>
          ))}
        </div>
      </Feld>

      {wahl.akt ? (
        <Feld nummer="3" titel="Wo">
          <div className="flex flex-wrap gap-1.5">
            {orte.map((o) => (
              <Chip
                key={o.id}
                aktiv={wahl.ort === o.id}
                onClick={() => setz({ ort: wahl.ort === o.id ? null : o.id, haltung: null })}
              >
                {o.label}
              </Chip>
            ))}
          </div>
        </Feld>
      ) : null}

      {wahl.akt ? (
        <Feld nummer="4" titel="Stellung" hinweis={wahl.ort ? "" : "Der Ort schränkt die Stellungen ein."}>
          <div className="flex flex-wrap gap-1.5">
            {sichtbar.map((h) => (
              <Chip
                key={h.id}
                aktiv={wahl.haltung === h.id}
                onClick={() => setz({ haltung: wahl.haltung === h.id ? null : h.id })}
              >
                {h.label}
              </Chip>
            ))}
            {!haltungen.length ? <span className="text-[11px] text-slate-400">hier keine</span> : null}
          </div>
          {haltungen.length > MAX_HALTUNG ? (
            <button
              type="button"
              onClick={() => setAlleHaltungen((x) => !x)}
              className="mt-1.5 text-[11px] text-slate-400 hover:text-slate-600 hover:underline"
            >
              {alleHaltungen ? "weniger" : `alle ${haltungen.length}`}
            </button>
          ) : null}
        </Feld>
      ) : null}

      {wahl.akt && (tiefen.length || toys.length || werkzeug === "finger") ? (
        <Feld
          nummer="5"
          titel="Tiefe und Toy"
          hinweis={toyLoch(wahl.akt) ? "Ein Toy läuft im anderen Loch mit." : ""}
        >
          {tiefen.length ? (
            <div className="mb-1.5 flex flex-wrap gap-1.5">
              {tiefen.map((t, i) => (
                <Chip key={t.id} aktiv={wahl.tiefe === i} onClick={() => setz({ tiefe: i })}>
                  {t.label}
                </Chip>
              ))}
            </div>
          ) : null}
          {toys.length ? (
            <div className="flex flex-wrap gap-1.5 border-t border-slate-200 pt-1.5">
              {toys.map((t) => (
                <Chip key={t.id} aktiv={wahl.toy === t.id} onClick={() => setz({ toy: wahl.toy === t.id ? null : t.id })}>
                  {t.label}
                </Chip>
              ))}
            </div>
          ) : null}
          {werkzeug === "finger" ? (
            <div className="mt-1.5 flex flex-wrap gap-1.5 border-t border-slate-200 pt-1.5">
              {FINGER.filter((f) => f.wer === (akt?.hand === "sie" ? "sie" : "er") && f.loch === (akt?.loch === "a" ? "a" : "v"))
                .map((f) => f.max)
                .filter((n, i, arr) => arr.indexOf(n) === i)
                .map((n) => (
                  <Chip key={n} aktiv={wahl.anzahl === n} onClick={() => setz({ anzahl: n })}>
                    {n === 1 ? "ein Finger" : "zwei Finger"}
                  </Chip>
                ))}
              {[["l", "links"], ["r", "rechts"]].map(([id, label]) => (
                <Chip key={id} aktiv={wahl.hand === id} onClick={() => setz({ hand: id })}>
                  {label}
                </Chip>
              ))}
            </div>
          ) : null}
        </Feld>
      ) : null}

      {wahl.akt ? (
        <Feld nummer="6" titel="Wie wird aufgenommen">
          <div className="flex flex-wrap gap-1.5">
            {quellen.map((q) => (
              <Chip key={q.id} aktiv={wahl.quelle === q.id} onClick={() => setz({ quelle: q.id })}>
                {q.label}
              </Chip>
            ))}
          </div>
        </Feld>
      ) : null}

      {wahl.akt ? (
        <Feld nummer="7" titel="Aus welchem Winkel" hinweis={`Format: ${format}`}>
          {gruppen.map((gruppe) => (
            <div key={gruppe} className="mb-1.5 last:mb-0">
              <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">{gruppe}</p>
              <div className="flex flex-wrap gap-1.5">
                {cams
                  .filter((c) => c.gruppe === gruppe)
                  .map((c) => (
                    <Chip key={c.id} aktiv={camId(wahl) === c.id} onClick={() => setz({ cam: c.id })}>
                      {c.label}
                    </Chip>
                  ))}
              </div>
            </div>
          ))}
        </Feld>
      ) : null}

      <Feld nummer="8" titel="Was ist auf dem Bild">
        <div className="space-y-2">
          <div>
            <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">Sie</p>
            <div className="flex flex-wrap gap-1.5">
              {frauen.map((s) => (
                <Chip
                  key={s.id}
                  aktiv={wahl.sieSet?.id === s.id}
                  onClick={() => setWahl((w) => ({ ...w, sieSet: w.sieSet?.id === s.id ? null : s, bilder: [] }))}
                >
                  {s.name}
                </Chip>
              ))}
              {!frauen.length ? <span className="text-[11px] text-slate-400">keine Person angelegt</span> : null}
            </div>
          </div>

          {!allein ? (
            <div>
              <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">Du</p>
              <div className="flex flex-wrap gap-1.5">
                {maenner.map((s) => (
                  <Chip
                    key={s.id}
                    aktiv={wahl.erSet?.id === s.id}
                    onClick={() => setWahl((w) => ({ ...w, erSet: w.erSet?.id === s.id ? null : s, meine: [] }))}
                  >
                    {s.name}
                  </Chip>
                ))}
                {!maenner.length ? <span className="text-[11px] text-slate-400">kein eigener Satz</span> : null}
              </div>
            </div>
          ) : null}

          {kopfMoeglich ? (
            <div>
              <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">Dein Kopf</p>
              <div className="flex flex-wrap gap-1.5">
                {KOPF.map((k) => (
                  <Chip key={k.id} aktiv={wahl.kopf === k.id} onClick={() => setz({ kopf: k.id })}>
                    {k.label}
                  </Chip>
                ))}
              </div>
            </div>
          ) : null}

          <div>
            <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">Ihr Ausdruck</p>
            <div className="flex flex-wrap gap-1.5">
              {AUSDRUCK.map((a) => (
                <Chip
                  key={a.id}
                  aktiv={wahl.ausdruck === a.id}
                  onClick={() => setz({ ausdruck: wahl.ausdruck === a.id ? null : a.id })}
                >
                  {a.label}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">Squirt</p>
            <div className="flex flex-wrap gap-1.5">
              {SQUIRT.map((s) => (
                <Chip
                  key={s.id}
                  aktiv={wahl.squirt === s.id}
                  onClick={() => setz({ squirt: wahl.squirt === s.id ? null : s.id })}
                >
                  {s.label}
                </Chip>
              ))}
            </div>
          </div>

          {!allein ? (
            <div>
              <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">Sperma</p>
              <div className="flex flex-wrap gap-1.5">
                {SPERMA.map((s) => (
                  <Chip
                    key={s.id}
                    aktiv={wahl.sperma === s.id}
                    onClick={() => setz({ sperma: wahl.sperma === s.id ? null : s.id })}
                  >
                    {s.label}
                  </Chip>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </Feld>

      <Feld nummer="9" titel="Referenzen" hinweis="Nur Bilder, die einer benannten Person zugeordnet sind.">
        <details className="text-[11px]">
          <summary className="cursor-pointer text-slate-500">
            ihre Bilder ({sieBilder.length}){allein ? "" : ` · deine Bilder (${seineBilder.length})`}
          </summary>
          <div className="mt-2 space-y-2">
            <div>
              <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">{wahl.sieSet?.name ?? "sie"}</p>
              <div className="flex flex-wrap gap-1.5">
                {sieBilder.map((b) => (
                  <Kachel
                    key={b.id}
                    b={b}
                    gewaehlt={(wahl.bilder ?? []).includes(b.id)}
                    onWaehlen={() => waehlen("bilder", b.id)}
                    onGross={() => setGross(b)}
                  />
                ))}
                {!sieBilder.length ? <span className="text-slate-400">nichts zugeordnet</span> : null}
              </div>
            </div>

            {!allein ? (
              <div>
                <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-400">{wahl.erSet?.name ?? "du"}</p>
                <div className="flex flex-wrap gap-1.5">
                  {seineBilder.map((b) => (
                    <Kachel
                      key={b.id}
                      b={b}
                      gewaehlt={(wahl.meine ?? []).includes(b.id)}
                      onWaehlen={() => waehlen("meine", b.id)}
                      onGross={() => setGross(b)}
                    />
                  ))}
                  {!seineBilder.length ? <span className="text-slate-400">nichts zugeordnet</span> : null}
                </div>
              </div>
            ) : null}

            <details className="rounded border border-slate-200 bg-slate-50 p-1.5">
              <summary className="cursor-pointer text-slate-400">aus der Bibliothek dauerhaft zuordnen</summary>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {alleBilder
                  .filter(
                    (b) =>
                      (wahl.sieSet && passtZuName(b, wahl.sieSet.name) && !sieBilder.some((x) => x.id === b.id)) ||
                      (!allein && wahl.erSet && passtZuName(b, wahl.erSet.name) && !seineBilder.some((x) => x.id === b.id))
                  )
                  .slice(0, 40)
                  .map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => merken(passtZuName(b, wahl.sieSet?.name) ? wahl.sieSet : wahl.erSet, b.id)}
                      title={b.name || "zuordnen"}
                      className="h-12 w-12 overflow-hidden rounded border border-slate-200 opacity-80 hover:opacity-100"
                    >
                      <SignedImage image={b} className="h-12 w-12 object-cover" />
                    </button>
                  ))}
              </div>
            </details>
          </div>
        </details>
      </Feld>

      <Feld nummer="10" titel="Prompt">
        {fehlt.length ? <p className="mb-1.5 text-[11px] text-amber-700">Es fehlt: {fehlt.join(", ")}</p> : null}
        {geprueft.ergaenzt?.length ? (
          <p className="mb-1.5 text-[11px] text-slate-400">ergänzt: {geprueft.ergaenzt.join(", ")}</p>
        ) : null}
        {geprueft.hinweis ? <p className="mb-1.5 text-[11px] text-amber-700">{geprueft.hinweis}</p> : null}

        <details className="rounded border border-slate-200 bg-slate-50">
          <summary className="flex cursor-pointer items-center justify-between px-2 py-1 text-[11px] text-slate-500">
            <span>Prompt anzeigen</span>
            <span className={prompt.length > GRENZE ? "text-amber-600" : "text-slate-400"}>
              {prompt.length}/{GRENZE}
            </span>
          </summary>
          <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap break-words px-2 pb-2 text-[11px] leading-snug text-slate-700">
            {prompt || "noch nichts gewählt"}
          </pre>
        </details>

        <details className="mt-1.5 rounded border border-slate-200 bg-slate-50">
          <summary className="flex cursor-pointer items-center justify-between px-2 py-1 text-[11px] text-slate-500">
            <span>Negative anzeigen</span>
            <span className={negativ.length > NEG_MAX ? "text-amber-600" : "text-slate-400"}>
              {negativ.length}/{NEG_MAX}
            </span>
          </summary>
          <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words px-2 pb-2 text-[11px] leading-snug text-slate-600">
            {negativ || "—"}
          </pre>
        </details>

        <button
          type="button"
          onClick={() => onBuild?.({ prompt, negativ, refIds, format, wahl })}
          disabled={!prompt || fehlt.length > 0}
          className="mt-2 w-full rounded-md bg-emerald-600 px-2 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
        >
          Prompt übernehmen
        </button>
      </Feld>

      {gross ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6" onClick={() => setGross(null)}>
          <div className="max-h-full max-w-3xl overflow-hidden rounded-lg border border-white/40 bg-white">
            <SignedImage image={gross} className="max-h-[80vh] w-auto object-contain" />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export { PromptBaukasten };