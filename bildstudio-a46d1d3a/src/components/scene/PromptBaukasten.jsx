import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import {
  AKTE, AUSDRUCK, FINGER, HALTUNGEN, ORTE, QUELLEN, SPERMA, SQUIRT,
  TIEFE_TEXT, akteFuer, buildNeg, buildPrompt, fehltListe,
  haltungSatz, haltungenFuer, kamerasFuer, kamerasSortiert, leereWahl,
  nachziehen, quellenFuer, refIds, vorschauText, toysFuer,
} from "../../lib/promptNeu.js";

const KARTE = { border: "1px solid #e2e2e6", borderRadius: 10, padding: 10, marginBottom: 12, background: "#fbfbfc" };
const LABEL = { fontSize: 11, letterSpacing: ".04em", textTransform: "uppercase", color: "#8a8a90", marginBottom: 6 };

// Nur markierte Referenzfotos, nie der ganze Ordner.
const refsOf = (p) => (p?.ref_ids ?? []).filter(Boolean);

function Chips({ optionen, wert, bei }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {optionen.map((o) => {
        const aktiv = String(o.wert) === String(wert ?? "");
        return (
          <button
            key={o.wert}
            type="button"
            onClick={() => bei(o.wert)}
            style={{
              padding: "4px 10px",
              borderRadius: 999,
              fontSize: 12,
              cursor: "pointer",
              border: `1px solid ${aktiv ? "#c2410c" : "#dcdce1"}`,
              background: aktiv ? "#c2410c" : "#fff",
              color: aktiv ? "#fff" : "#3a3a3f",
            }}
          >
            {o.text}
          </button>
        );
      })}
    </div>
  );
}

export default function PromptBaukasten({ personen = [], onSend }) {
  const [wahl, setWahl] = useState(leereWahl);
  const [dateien, setDateien] = useState({});
  const [personDateien, setPersonDateien] = useState({});
  const [offen, setOffen] = useState(true);

  const { data: setData, isPending } = useQuery({
    queryKey: ["identity-sets"],
    queryFn: () => base44.entities.IdentitySet.list({ sort: "-created_date", limit: 50 }),
    staleTime: 60 * 1000,
  });

  const geladen = useMemo(() => {
    const roh = setData?.items ?? setData;
    return Array.isArray(roh) ? roh.filter(Boolean) : [];
  }, [setData]);

  const alle = useMemo(() => {
    const eigen = Array.isArray(personen) ? personen.filter(Boolean) : [];
    return eigen.length ? eigen : geladen;
  }, [personen, geladen]);

  // Nur Personen mit mindestens einer markierten Referenz.
  const liste = useMemo(() => alle.filter((p) => refsOf(p).length > 0), [alle]);
  const ohneRef = alle.length - liste.length;

  const frauen = useMemo(() => liste.filter((p) => (p.kind ?? "her") !== "him"), [liste]);
  const maenner = useMemo(() => liste.filter((p) => p.kind === "him"), [liste]);

  useEffect(() => {
    let aktiv = true;
    const paare = liste.map((p) => ({ id: p.id, assetId: refsOf(p)[0] })).filter((e) => e.assetId);
    if (!paare.length) {
      setPersonDateien({});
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
        setPersonDateien(map);
      });
    return () => { aktiv = false; };
  }, [liste]);

  useEffect(() => {
    let aktiv = true;
    const ids = refIds(wahl).filter((id) => !dateien[id]);
    if (!ids.length) return () => { aktiv = false; };
    Promise.all(ids.map((id) =>
      Promise.resolve(base44.entities.ImageAsset.get(id))
        .then((a) => [id, a?.thumbnail_url || a?.file_url])
        .catch(() => null)))
      .then((r) => {
        if (!aktiv) return;
        setDateien((alt) => {
          const map = { ...alt };
          r.filter(Boolean).forEach(([id, uri]) => { if (uri) map[id] = uri; });
          return map;
        });
      });
    return () => { aktiv = false; };
  }, [wahl]);

  const setze = (feld, wert) =>
    setWahl((alt) => {
      const roh = { ...alt, [feld]: wert };
      if (feld === "ort") {
        roh.haltung = null;
        roh.akt = null;
      }
      if (feld === "haltung") roh.akt = null;
      if (feld === "akt") roh.toy = null;
      return nachziehen(roh);
    });

  const waehlePerson = (p, istEr) =>
    setWahl((alt) => {
      const refs = refsOf(p);
      return nachziehen(
        istEr
          ? { ...alt, meine: refs, erBild: refs[0] ?? null }
          : { ...alt, bilder: refs, sieSet: { ...p, label: p.name } }
      );
    });

  const akt = AKTE.find((a) => a.id === wahl.akt) || null;
  const haltung = HALTUNGEN.find((h) => h.id === wahl.haltung) || null;

  const ortListe = useMemo(() => {
    const a = AKTE.find((x) => x.id === wahl.akt);
    return a?.k ? ORTE.filter((o) => o.k.some((k) => a.k.includes(k))) : ORTE;
  }, [wahl.akt]);

  const haltungListe = useMemo(() => {
    if (wahl.ort) return haltungenFuer(wahl.ort, wahl.akt, wahl.quelle);
    const a = AKTE.find((x) => x.id === wahl.akt);
    return a?.k ? HALTUNGEN.filter((h) => a.k.includes(h.k)) : HALTUNGEN;
  }, [wahl.ort, wahl.akt, wahl.quelle]);

  const aktListe = useMemo(
    () => (wahl.haltung ? akteFuer(wahl.ort, wahl.haltung, wahl.quelle) : AKTE),
    [wahl.ort, wahl.haltung, wahl.quelle]
  );

  const quelleListe = useMemo(() => quellenFuer(wahl), [wahl.akt, wahl.quelle]);

  const camListe = useMemo(
    () => (wahl.akt ? kamerasSortiert(kamerasFuer(wahl.akt, wahl.ort, wahl.haltung, wahl.quelle), wahl.akt) : []),
    [wahl.akt, wahl.ort, wahl.haltung, wahl.quelle]
  );

  const tiefen = useMemo(
    () => (akt?.tiefe && wahl.akt !== "anreiben"
      ? Object.keys(TIEFE_TEXT).map((id) => ({ wert: Number(id), text: TIEFE_TEXT[id] }))
      : []),
    [akt, wahl.akt]
  );

  const toys = useMemo(() => (akt?.loch ? toysFuer(akt.loch) : []), [akt]);
  const finger = useMemo(
    () => (akt?.hand ? FINGER.filter((f) => f.wer === akt.hand && f.loch === akt.loch) : []),
    [akt]
  );

  const prompt = useMemo(() => buildPrompt(wahl), [wahl]);
  const neg = useMemo(() => buildNeg(wahl), [wahl]);
  const zeilen = useMemo(() => vorschauText(wahl).split("\n").filter(Boolean), [wahl]);
  const fehlt = useMemo(() => fehltListe(wahl), [wahl]);
  const fertig = fehlt.length === 0;

  const reihe = (titel, personenListe, istEr) => (
    <div style={{ marginBottom: 8 }}>
      <div style={LABEL}>{titel} · {personenListe.length}</div>
      {!personenListe.length && (
        <div style={{ fontSize: 12, color: "#8a8a90" }}>
          {isPending ? "wird geladen …" : "Keine Person mit markierter Referenz."}
        </div>
      )}
      <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 4 }}>
        {personenListe.map((p) => {
          const refs = refsOf(p);
          const aktiv = istEr ? Boolean(wahl.erBild) && wahl.meine[0] === refs[0] : wahl.sieSet?.id === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => waehlePerson(p, istEr)}
              title={`${p.name || "ohne Namen"} · ${refs.length} Referenz${refs.length === 1 ? "" : "en"}`}
              style={{ border: "none", background: "none", padding: 0, cursor: "pointer", width: 62, flex: "0 0 auto", textAlign: "left" }}
            >
              <span
                style={{
                  display: "block",
                  position: "relative",
                  height: 78,
                  borderRadius: 8,
                  overflow: "hidden",
                  outline: aktiv ? "2px solid #c2410c" : "1px solid #e2e2e6",
                  background: "#ececf0",
                }}
              >
                {personDateien[p.id] ? (
                  <SignedImage image={{ file_uri: personDateien[p.id] }} className="h-full w-full object-cover" />
                ) : (
                  <span style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#8a8a90" }}>
                    {String(p.name || "?").slice(0, 2)}
                  </span>
                )}
                <span style={{ position: "absolute", right: 0, top: 0, background: "#0f766e", color: "#fff", fontSize: 10, padding: "0 3px", borderBottomLeftRadius: 6 }}>
                  {refs.length}
                </span>
                {aktiv && (
                  <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: "#c2410c", color: "#fff", fontSize: 9, textAlign: "center", padding: "1px 0" }}>
                    gewählt
                  </span>
                )}
              </span>
              <span style={{ display: "block", fontSize: 10.5, color: "#5a5a60", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {p.name || "ohne Namen"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div style={{ padding: 12 }}>
      <button type="button" onClick={() => setOffen((o) => !o)} style={{ width: "100%", display: "flex", justifyContent: "space-between", background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: 13.5, fontWeight: 600, color: "#1d1d1f" }}>
        <span>Baukasten</span>
        <span>{offen ? "−" : "+"}</span>
      </button>

      {offen && (
        <div style={{ marginTop: 10 }}>
          <div style={KARTE}>
            {reihe("Ihr Bild", frauen, false)}
            {reihe("Dein Bild", maenner, true)}
            {ohneRef > 0 && (
              <div style={{ fontSize: 11.5, color: "#8a8a90", marginBottom: 6 }}>
                {ohneRef} Person{ohneRef === 1 ? "" : "en"} ohne markierte Referenz ausgeblendet.
              </div>
            )}
            {refIds(wahl).length > 0 && (
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                {refIds(wahl).map((id) => (
                  <span key={id} style={{ display: "block", width: 40, height: 50, border: "1px solid #e2e2e6", borderRadius: 6, overflow: "hidden", background: "#ececf0" }}>
                    {dateien[id] ? (
                      <SignedImage image={{ file_uri: dateien[id] }} className="h-full w-full object-cover" />
                    ) : null}
                  </span>
                ))}
              </div>
            )}
            <div style={{ fontSize: 11.5, color: "#8a8a90", marginTop: 6 }}>{refIds(wahl).length} Referenzbild(er) verankert</div>
          </div>

          <div style={KARTE}>
            <div style={LABEL}>Ort</div>
            <Chips wert={wahl.ort} optionen={ortListe.map((o) => ({ wert: o.id, text: o.label }))} bei={(v) => setze("ort", wahl.ort === v ? null : v)} />
          </div>

          <div style={KARTE}>
            <div style={LABEL}>Stellung</div>
            {haltungListe.length ? (
              <Chips wert={wahl.haltung} optionen={haltungListe.map((h) => ({ wert: h.id, text: h.label }))} bei={(v) => setze("haltung", wahl.haltung === v ? null : v)} />
            ) : (
              <div style={{ fontSize: 12, color: "#8a8a90" }}>Erst einen Ort wählen.</div>
            )}
            {haltung && <div style={{ fontSize: 11.5, color: "#8a8a90", marginTop: 6 }}>{haltungSatz(haltung.id)}</div>}
          </div>

          <div style={KARTE}>
            <div style={LABEL}>Handlung</div>
            {aktListe.length ? (
              <Chips wert={wahl.akt} optionen={aktListe.map((a) => ({ wert: a.id, text: a.label }))} bei={(v) => setze("akt", wahl.akt === v ? null : v)} />
            ) : (
              <div style={{ fontSize: 12, color: "#8a8a90" }}>Für diese Stellung gibt es keine Handlung.</div>
            )}
          </div>

          {toys.length > 0 && (
            <div style={KARTE}>
              <div style={LABEL}>Toy</div>
              <Chips wert={wahl.toy} optionen={toys.map((t) => ({ wert: t.id, text: t.label }))} bei={(v) => setze("toy", wahl.toy === v ? null : v)} />
            </div>
          )}

          {finger.length > 0 && (
            <div style={KARTE}>
              <div style={LABEL}>Finger</div>
              <Chips wert={wahl.anzahl} optionen={finger.map((f) => ({ wert: f.max, text: f.label }))} bei={(v) => setze("anzahl", v)} />
            </div>
          )}

          {tiefen.length > 0 && (
            <div style={KARTE}>
              <div style={LABEL}>Tiefe</div>
              <Chips wert={wahl.tiefe} optionen={tiefen} bei={(v) => setze("tiefe", v)} />
            </div>
          )}

          <div style={KARTE}>
            <div style={LABEL}>Ausdruck</div>
            <Chips wert={wahl.ausdruck} optionen={AUSDRUCK.map((a) => ({ wert: a.id, text: a.label }))} bei={(v) => setze("ausdruck", wahl.ausdruck === v ? null : v)} />
          </div>

          <div style={KARTE}>
            <div style={LABEL}>Squirt</div>
            <Chips wert={wahl.squirt} optionen={SQUIRT.map((s) => ({ wert: s.id, text: s.label }))} bei={(v) => setze("squirt", wahl.squirt === v ? null : v)} />
          </div>

          <div style={KARTE}>
            <div style={LABEL}>Sperma</div>
            <Chips wert={wahl.sperma} optionen={SPERMA.map((s) => ({ wert: s.id, text: s.label }))} bei={(v) => setze("sperma", wahl.sperma === v ? null : v)} />
          </div>

          <div style={KARTE}>
            <div style={LABEL}>Quelle</div>
            <Chips wert={wahl.quelle} optionen={QUELLEN.filter((q) => quelleListe.includes(q.id)).map((q) => ({ wert: q.id, text: q.label }))} bei={(v) => setze("quelle", v)} />
          </div>

          <div style={KARTE}>
            <div style={LABEL}>Kamera</div>
            {camListe.length ? (
              <Chips wert={wahl.cam} optionen={camListe.map((c) => ({ wert: c.id, text: c.label }))} bei={(v) => setWahl((a) => ({ ...a, cam: v }))} />
            ) : (
              <div style={{ fontSize: 12, color: "#8a8a90" }}>Erst Handlung und Stellung wählen.</div>
            )}
          </div>

          <div style={KARTE}>
            <div style={LABEL}>Vorschau</div>
            {zeilen.map((z) => (
              <div key={z} style={{ fontSize: 11.5, color: "#4a4a50", lineHeight: 1.5 }}>{z}</div>
            ))}
          </div>

          {fehlt.length > 0 && (
            <div style={{ ...KARTE, background: "#fdf6ec", borderColor: "#e8c79a", color: "#8a5a1a", fontSize: 12 }}>
              Fehlt: {fehlt.join(", ")}
            </div>
          )}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              disabled={!fertig}
              onClick={() => onSend?.({ wahl, prompt, neg })}
              style={{
                padding: "9px 16px",
                borderRadius: 8,
                border: "1px solid #c2410c",
                background: fertig ? "#c2410c" : "#e5e5ea",
                color: fertig ? "#fff" : "#8a8a90",
                fontSize: 13,
                cursor: fertig ? "pointer" : "not-allowed",
              }}
            >
              Übernehmen
            </button>
            <button type="button" onClick={() => navigator.clipboard?.writeText(prompt)} style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid #dcdce1", background: "#fff", fontSize: 13 }}>
              Prompt
            </button>
            <button type="button" onClick={() => navigator.clipboard?.writeText(neg)} style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid #dcdce1", background: "#fff", fontSize: 13 }}>
              Negativ
            </button>
            <button type="button" onClick={() => { setWahl(leereWahl()); setDateien({}); }} style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid #dcdce1", background: "#fff", fontSize: 13 }}>
              Zurücksetzen
            </button>
          </div>

          <div style={{ marginTop: 8, fontSize: 11.5, color: "#8a8a90" }}>
            {prompt.length}/1000 · {neg.length}/600
          </div>
        </div>
      )}
    </div>
  );
}