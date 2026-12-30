import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/studio/SignedImage";
import {
  AKTE, AUSDRUCK, FINGER, HALTUNGEN, ORTE, QUELLEN, SPERMA, SQUIRT, TOYS,
  TIEFE_TEXT, akteFuerOrt, buildNeg, buildPrompt, fehltListe, haltungSatz,
  haltungenFuer, haltungenFuerAkt, istEdge, kamerasFuer, kamerasSortiert,
  leereWahl, nachziehen, orteFuer, quellenFuer, refIds, tiefenFuer,
  toysFuer, vorschauText, werkzeugFuer,
} from "../../lib/promptNeu.js";

const KEY_FELD = "venice_key";

const KARTE = { border: "1px solid #e2e2e6", borderRadius: 10, padding: 10, marginBottom: 12, background: "#fbfbfc" };
const LABEL = { fontSize: 11, letterSpacing: ".04em", textTransform: "uppercase", color: "#8a8a90" };
const DUENN = { opacity: 0.5 };

const KURZ_AKT = {
  blasen: "Blasen", lecken: "Lecken", neunundsechzig: "69",
  fingern_v: "Sie fingert", fingern_a: "Sie fingert Po",
  er_fingert_v: "Fingern", er_fingert_a: "Fingern Po",
  penis_v: "Vaginal", penis_a: "Anal",
  toy_v: "Toy vaginal", toy_a: "Toy anal",
  handjob: "Handjob", rimming: "Rimming", sie_an_ihm: "Sie leckt ihn",
  anreiben: "Anreiben", masturbiert: "Masturbieren", solo: "Solo",
};

const KURZ_HALTUNG = {
  ruecken: "Rückenlage", bauch: "Bauchlage", seitlich: "Seitlage",
  neunundsechzig: "69", vier: "Doggy", kante_lieg: "Kopf über Kante",
  kante_sitz: "Sitz auf Kante", kante_steht: "Vorgebeugt", knieend: "Kniend",
  sitz_schoss: "Auf dem Schoß", sitz_reiten: "Reiten", hoch_sitz: "Erhöht",
  steht_vorn: "Stehend vorn", steht_wand: "An der Wand",
  steht_hinten: "Stehend von hinten", auto_sitz: "Im Auto",
};

const KURZ_CAM = {
  ich_koerper: "Über meinen Körper", ich_nah: "Ganz nah", ich_oben: "Von oben",
  handy_neben: "Handy neben", handy_vorn: "Handy vorn", handy_hinten: "Handy hinten",
  sie_handy: "Sie hält",
};

const kurz = (map, id, ersatz = "") => (id ? map[id] || ersatz : "");
const refsOf = (p) => (p?.ref_ids ?? []).filter(Boolean);

function Chips({ optionen, wert, bei, duenn = () => false }) {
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
              ...(duenn(o.wert) && !aktiv ? DUENN : null),
            }}
          >
            {o.text}
          </button>
        );
      })}
    </div>
  );
}

function Kopf({ titel, wert }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
      <span style={LABEL}>{titel}</span>
      <span style={{ fontSize: 11.5, fontWeight: 600, color: wert ? "#c2410c" : "#c9c9ce" }}>{wert || "—"}</span>
    </div>
  );
}

export default function PromptBaukasten({ personen = [], onSend }) {
  const [wahl, setWahl] = useState(leereWahl);
  const [dateien, setDateien] = useState({});
  const [personDateien, setPersonDateien] = useState({});
  const [offen, setOffen] = useState(true);
  const [keyWert, setKeyWert] = useState("");
  const [keyOffen, setKeyOffen] = useState(false);
  const [keyStatus, setKeyStatus] = useState("");

  useEffect(() => {
    try {
      setKeyWert(localStorage.getItem(KEY_FELD) || "");
    } catch {
      /* gesperrt */
    }
  }, []);

  const speichereKey = (wert) => {
    setKeyWert(wert);
    setKeyStatus("");
    try {
      if (wert.trim()) localStorage.setItem(KEY_FELD, wert.trim());
      else localStorage.removeItem(KEY_FELD);
    } catch {
      /* gesperrt */
    }
  };

  const testeKey = async () => {
    const wert = keyWert.trim();
    if (!wert) {
      setKeyStatus("kein Schlüssel");
      return;
    }
    setKeyStatus("prüft …");
    try {
      const antwort = await fetch("https://api.venice.ai/api/v1/models?type=image", {
        headers: { Authorization: `Bearer ${wert}` },
      });
      setKeyStatus(antwort.ok ? "gültig" : `abgelehnt (${antwort.status})`);
    } catch {
      setKeyStatus("nicht erreichbar");
    }
  };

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

  // Reihenfolge: Person, Handlung, Ort, Stellung, Eindringen, Rest.
  // Handlung zuerst, deshalb setzt sie Ort und Stellung zurueck und gibt das Loch vor.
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
  const werkzeug = werkzeugFuer(wahl.akt);

  const aktListe = useMemo(
    () => (wahl.ort ? akteFuerOrt(wahl.ort) : AKTE),
    [wahl.ort]
  );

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

  const prompt = useMemo(() => buildPrompt(wahl), [wahl]);
  const neg = useMemo(() => buildNeg(wahl), [wahl]);
  const zeilen = useMemo(() => vorschauText(wahl).split("\n").filter(Boolean), [wahl]);
  const fehlt = useMemo(() => fehltListe(wahl), [wahl]);
  const fertig = fehlt.length === 0;

  const stand = useMemo(() => {
    const teile = [];
    if (wahl.sieSet?.name) teile.push(wahl.sieSet.name);
    if (wahl.meine.length) teile.push("du");
    if (wahl.akt) teile.push(kurz(KURZ_AKT, wahl.akt));
    if (wahl.ort) teile.push(ORTE.find((o) => o.id === wahl.ort)?.label);
    if (wahl.haltung) teile.push(kurz(KURZ_HALTUNG, wahl.haltung));
    if (wahl.toy) teile.push(TOYS.find((t) => t.id === wahl.toy)?.label);
    if (tiefen.length) teile.push(TIEFE_TEXT[wahl.tiefe]);
    if (wahl.ausdruck) teile.push(AUSDRUCK.find((a) => a.id === wahl.ausdruck)?.label);
    if (wahl.squirt) teile.push(SQUIRT.find((s) => s.id === wahl.squirt)?.label);
    if (wahl.sperma) teile.push(SPERMA.find((s) => s.id === wahl.sperma)?.label);
    if (wahl.cam) teile.push(kurz(KURZ_CAM, wahl.cam));
    return teile.filter(Boolean);
  }, [wahl, tiefen]);

  const reihe = (titel, personenListe, istEr) => (
    <div style={{ marginBottom: 8 }}>
      <Kopf titel={`${titel} · ${personenListe.length}`} wert={istEr ? (wahl.meine.length ? "gesetzt" : "") : wahl.sieSet?.name || ""} />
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

  const zeigtEindringen = Boolean(wahl.akt) && (tiefen.length > 0 || toys.length > 0 || finger.length > 0 || werkzeug === "anreiben" || werkzeug === "mund" || werkzeug === "reiben");

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ position: "sticky", top: 0, zIndex: 2, padding: "10px 12px 8px", borderBottom: "1px solid #eeeef1", background: "#fff" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <button type="button" onClick={() => setOffen((o) => !o)} style={{ flex: 1, display: "flex", justifyContent: "space-between", background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: 13.5, fontWeight: 600, color: "#1d1d1f" }}>
            <span>Baukasten</span>
            <span>{offen ? "−" : "+"}</span>
          </button>
          <button
            type="button"
            onClick={() => setKeyOffen((k) => !k)}
            style={{
              border: `1px solid ${keyWert ? "#0f766e" : "#c2410c"}`,
              color: keyWert ? "#0f766e" : "#c2410c",
              background: "#fff",
              borderRadius: 6,
              padding: "1px 6px",
              fontSize: 10.5,
              cursor: "pointer",
            }}
          >
            {keyWert ? "Schlüssel" : "Schlüssel fehlt"}
          </button>
        </div>

        {keyOffen && (
          <div style={{ marginTop: 6, padding: 8, border: "1px solid #e2e2e6", borderRadius: 8, background: "#fbfbfc" }}>
            <div style={{ fontSize: 11, color: "#6b6b70", marginBottom: 4 }}>Venice-Schlüssel, bleibt lokal</div>
            <div style={{ display: "flex", gap: 6 }}>
              <input
                type="password"
                value={keyWert}
                onChange={(e) => speichereKey(e.target.value)}
                placeholder="VENICE_…"
                style={{ flex: 1, minWidth: 0, border: "1px solid #dcdce1", borderRadius: 6, padding: "5px 7px", fontSize: 12 }}
              />
              <button type="button" onClick={testeKey} style={{ border: "1px solid #dcdce1", background: "#fff", borderRadius: 6, padding: "5px 8px", fontSize: 12 }}>
                testen
              </button>
            </div>
            <div style={{ fontSize: 11, marginTop: 4, color: keyStatus === "gültig" ? "#0f766e" : "#a56a20" }}>
              {keyStatus || (keyWert ? `gesetzt (${keyWert.length} Zeichen)` : "kein Schlüssel")}
            </div>
          </div>
        )}

        <div style={{ marginTop: 4, fontSize: 12, color: stand.length ? "#1d1d1f" : "#8a8a90", lineHeight: 1.45 }}>
          {stand.length ? stand.join("  ›  ") : "noch nichts gewählt"}
        </div>
        <div style={{ marginTop: 2, fontSize: 11, color: "#8a8a90" }}>
          {prompt.length}/1000 · {neg.length}/600{fertig ? " · vollständig" : ""}
        </div>
      </div>

      {offen && (
        <div style={{ padding: 12 }}>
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
            <Kopf titel="Handlung" wert={kurz(KURZ_AKT, wahl.akt)} />
            {aktListe.length ? (
              <Chips wert={wahl.akt} optionen={aktListe.map((a) => ({ wert: a.id, text: kurz(KURZ_AKT, a.id, a.label) }))} bei={(v) => setze("akt", wahl.akt === v ? null : v)} />
            ) : (
              <div style={{ fontSize: 12, color: "#8a8a90" }}>Für diesen Ort gibt es keine Handlung.</div>
            )}
          </div>

          <div style={KARTE}>
            <Kopf titel="Ort" wert={ORTE.find((o) => o.id === wahl.ort)?.label} />
            <Chips wert={wahl.ort} optionen={ortListe.map((o) => ({ wert: o.id, text: o.label }))} bei={(v) => setze("ort", wahl.ort === v ? null : v)} />
          </div>

          <div style={KARTE}>
            <Kopf titel="Stellung" wert={kurz(KURZ_HALTUNG, wahl.haltung)} />
            {haltungListe.length ? (
              <Chips wert={wahl.haltung} optionen={haltungListe.map((h) => ({ wert: h.id, text: kurz(KURZ_HALTUNG, h.id, h.label) }))} bei={(v) => setze("haltung", wahl.haltung === v ? null : v)} />
            ) : (
              <div style={{ fontSize: 12, color: "#8a8a90" }}>Für diese Handlung gibt es keine Stellung.</div>
            )}
            {haltung && <div style={{ fontSize: 11.5, color: "#8a8a90", marginTop: 6 }}>{haltungSatz(haltung.id)}</div>}
          </div>

          {zeigtEindringen && (
            <div style={KARTE}>
              <Kopf
                titel={werkzeug === "toy" ? "Toy und Tiefe" : werkzeug === "penis" ? "Tiefe, mit Penis" : werkzeug === "finger" ? "Finger" : "Eindringen"}
                wert={
                  werkzeug === "toy"
                    ? [TOYS.find((t) => t.id === wahl.toy)?.label, TIEFE_TEXT[wahl.tiefe]].filter(Boolean).join(" · ")
                    : werkzeug === "penis"
                      ? TIEFE_TEXT[wahl.tiefe]
                      : werkzeug === "finger"
                        ? `${wahl.anzahl} Finger, ${wahl.hand === "l" ? "links" : "rechts"}`
                        : null
                }
              />

              {toys.length > 0 && (
                <div style={{ marginBottom: tiefen.length ? 8 : 0 }}>
                  <div style={{ fontSize: 11, color: "#8a8a90", marginBottom: 4 }}>Toy</div>
                  <Chips wert={wahl.toy} optionen={toys.map((t) => ({ wert: t.id, text: t.label }))} bei={(v) => setze("toy", wahl.toy === v ? null : v)} />
                </div>
              )}

              {finger.length > 0 && (
                <Chips wert={wahl.anzahl} optionen={finger.map((f) => ({ wert: f.max, text: f.label }))} bei={(v) => setze("anzahl", v)} />
              )}

              {tiefen.length > 0 && (
                <Chips wert={wahl.tiefe} optionen={tiefen} bei={(v) => setze("tiefe", v)} />
              )}

              {werkzeug === "reiben" && <div style={{ fontSize: 11.5, color: "#8a8a90" }}>nur anreiben, nichts innen</div>}
              {werkzeug === "mund" && <div style={{ fontSize: 11.5, color: "#8a8a90" }}>im Mund, halb, Lippen hinter der Eichel</div>}
            </div>
          )}

          <div style={KARTE}>
            <Kopf titel="Ausdruck" wert={AUSDRUCK.find((a) => a.id === wahl.ausdruck)?.label} />
            <Chips wert={wahl.ausdruck} optionen={AUSDRUCK.map((a) => ({ wert: a.id, text: a.label }))} bei={(v) => setze("ausdruck", wahl.ausdruck === v ? null : v)} />
          </div>

          <div style={KARTE}>
            <Kopf titel="Squirt" wert={SQUIRT.find((s) => s.id === wahl.squirt)?.label} />
            <Chips wert={wahl.squirt} optionen={SQUIRT.map((s) => ({ wert: s.id, text: s.label }))} bei={(v) => setze("squirt", wahl.squirt === v ? null : v)} />
          </div>

          <div style={KARTE}>
            <Kopf titel="Sperma" wert={SPERMA.find((s) => s.id === wahl.sperma)?.label} />
            <Chips wert={wahl.sperma} optionen={SPERMA.map((s) => ({ wert: s.id, text: s.label }))} bei={(v) => setze("sperma", wahl.sperma === v ? null : v)} />
          </div>

          <div style={KARTE}>
            <Kopf titel="Quelle" wert={QUELLEN.find((q) => q.id === wahl.quelle)?.label} />
            <Chips wert={wahl.quelle} optionen={QUELLEN.filter((q) => quelleListe.includes(q.id)).map((q) => ({ wert: q.id, text: q.label }))} bei={(v) => setze("quelle", v)} />
          </div>

          <div style={KARTE}>
            <Kopf titel="Kamera" wert={kurz(KURZ_CAM, wahl.cam)} />
            {camListe.length ? (
              <>
                <Chips
                  wert={wahl.cam}
                  optionen={camListe.map((c) => ({ wert: c.id, text: kurz(KURZ_CAM, c.id, c.label) }))}
                  bei={(v) => setWahl((a) => ({ ...a, cam: v }))}
                  duenn={(v) => Boolean(wahl.akt) && istEdge(wahl.akt, v)}
                />
                {wahl.akt && camListe.some((c) => istEdge(wahl.akt, c.id)) && (
                  <div style={{ fontSize: 11, color: "#8a8a90", marginTop: 6 }}>Blass: Kontakt liegt knapp im Bild.</div>
                )}
              </>
            ) : (
              <div style={{ fontSize: 12, color: "#8a8a90" }}>Erst Handlung und Stellung wählen.</div>
            )}
          </div>

          <div style={KARTE}>
            <Kopf titel="Vorschau" />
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