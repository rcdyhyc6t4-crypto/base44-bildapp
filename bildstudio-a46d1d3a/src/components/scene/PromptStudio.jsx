
// src/components/scene/PromptStudio.jsx
import { useEffect, useMemo, useState } from "react";
import PromptBaukasten from "./PromptBaukasten.jsx";
import ResultPersons from "./ResultPersons.jsx";
import { base44 } from "@/api/base44Client";
import { signedUrl } from "@/lib/signedUrl";
import { downloadImage } from "@/lib/editorUtils";
import {
  CAMS, AKTE, ORTE, HALTUNGEN,
  formatFuer, FORMAT, gesichtLage,
  GRENZE, NEG_MAX, refIds,
} from "../../lib/promptNeu.js";
import {
  buildPrompt, buildNeg, vorschauText, fehltListe, pruefe,
} from "../../lib/promptNeu.js";
import { pruefePrompt } from "./PromptPruefer.js";

const BASIS = {
  "9:16": { width: 768, height: 1344 },
  "4:3": { width: 1024, height: 768 },
  "16:9": { width: 1344, height: 768 },
};

const FALLBACK_MODELLE = ["seedream-v5-5", "seedream-v5", "seedream-v4", "flux-3-image", "flux-2-pro"];

const STUFEN = [
  { id: "1", label: "1×" },
  { id: "1.5", label: "1,5×" },
];

const runde = (n) => Math.max(64, Math.round(n / 64) * 64);

const masse = (format, stufe) => {
  const b = BASIS[format] || BASIS["9:16"];
  const f = Number(stufe) || 1;
  return { width: runde(b.width * f), height: runde(b.height * f) };
};

const REIHE = ["seedream-v5-5", "seedream-v5", "seedream-5-5", "seedream-5", "seedream-v4", "seedream-v3"];

const vorwahl = (liste) => {
  for (const wunsch of REIHE) {
    const treffer = liste.find((m) => m.toLowerCase() === wunsch);
    if (treffer) return treffer;
  }
  const irgendein = liste.find((m) => m.toLowerCase().includes("seedream"));
  return irgendein || liste[0] || "";
};

const KARTE = { border: "1px solid #e2e2e6", borderRadius: 10, padding: 12, background: "#fafafa", marginBottom: 14 };
const FELD = { width: "100%", boxSizing: "border-box", background: "#fff", color: "#1d1d1f", border: "1px solid #e2e2e6", borderRadius: 8, padding: "7px 8px", fontSize: 12 };

// Faehigkeiten eines Modells: Flag und Hoechstzahl stehen an zwei Stellen.
const refFaehig = (eintrag) => {
  if (!eintrag || typeof eintrag === "string") return { kann: false, max: 0 };
  const spec = eintrag.model_spec || {};
  const grenzen = spec.constraints || {};
  const max = Number(grenzen.maxStyleReferences) || 0;
  return { kann: spec.supportsStyleReferences === true || max > 0, max };
};

export default function PromptStudio({ personen = [], saetze = [] }) {
  const [wahl, setWahl] = useState(null);
  const [manuell, setManuell] = useState(false);
  const [eigenerText, setEigenerText] = useState("");
  const [eigenesNeg, setEigenesNeg] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState(null);
  const [bilder, setBilder] = useState([]);
  const [aktiv, setAktiv] = useState(0);
  const [modell, setModell] = useState("seedream-v5-5");
  const [stufe, setStufe] = useState("1");
  const [schritte, setSchritte] = useState(28);
  const [cfg, setCfg] = useState(3.5);
  const [modelle, setModelle] = useState([]);
  const [kann, setKann] = useState({});
  const [refsZwang, setRefsZwang] = useState(false);
  const [modellHinweis, setModellHinweis] = useState("");

  const generiert = useMemo(() => (wahl ? buildPrompt(wahl) : ""), [wahl]);
  const generiertNeg = useMemo(() => (wahl ? buildNeg(wahl) : ""), [wahl]);

  const prompt = manuell ? eigenerText : generiert;
  const neg = manuell ? eigenesNeg : generiertNeg;

  const fehlt = wahl ? fehltListe(wahl) : ["Handlung", "Ort", "Stellung"];
  const ok = wahl ? pruefe(wahl).ok : false;
  const format = wahl ? formatFuer(wahl.cam) : "9:16";
  const groesse = masse(format, stufe);

  useEffect(() => {
    if (!manuell) {
      setEigenerText(generiert);
      setEigenesNeg(generiertNeg);
    }
  }, [generiert, generiertNeg, manuell]);

  useEffect(() => {
    let lebt = true;
    const schluessel = (localStorage.getItem("venice_key") || "").trim();
    if (!schluessel) {
      setModelle([]);
      setKann({});
      setModellHinweis("kein Schlüssel, Ersatzliste");
      return () => { lebt = false; };
    }
    fetch("https://api.venice.ai/api/v1/models?type=image", {
      headers: { Authorization: `Bearer ${schluessel}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!lebt) return;
        if (!d) {
          setModellHinweis("Modellliste nicht abrufbar, Ersatzliste");
          return;
        }
        const roh = Array.isArray(d) ? d : d.data || d.models || [];
        const ids = [];
        const faehig = {};
        roh.forEach((m) => {
          const id = typeof m === "string" ? m : m?.id;
          if (!id) return;
          ids.push(id);
          faehig[id] = refFaehig(m);
        });
        setModelle(ids);
        setKann(faehig);
        if (ids.length) {
          setModell(vorwahl(ids));
          setModellHinweis(ids.some((m) => m.toLowerCase().includes("seedream")) ? "" : "kein Seedream im Konto freigeschaltet");
        }
      })
      .catch(() => {
        if (lebt) setModellHinweis("Modellliste nicht abrufbar, Ersatzliste");
      });
    return () => { lebt = false; };
  }, []);

  const pruefung = useMemo(() => {
    const h = [];
    if (prompt.length > GRENZE) h.push("Prompt über der Grenze");
    if (neg.length > NEG_MAX) h.push("Negativ über der Grenze");
    if (wahl) h.push(...pruefePrompt(prompt, neg, wahl));
    return [...new Set(h)];
  }, [prompt, neg, wahl]);

  const referenzUrls = async (aktuelleWahl, max) => {
    const ids = refIds(aktuelleWahl).slice(0, max || 3);
    if (!ids.length) return [];
    const dateien = await Promise.all(
      ids.map((id) => Promise.resolve(base44.entities.ImageAsset.get(id)).then((a) => a?.file_url).catch(() => null))
    );
    const urls = await Promise.all(
      dateien.filter(Boolean).map((uri) => signedUrl(uri).catch(() => null))
    );
    return urls.filter(Boolean);
  };

  const senden = async () => {
    if (!ok || !prompt || laeuft) return;
    setLaeuft(true);
    setFehler(null);
    try {
      const schluessel = (localStorage.getItem("venice_key") || "").trim().replace(/^["']|["']$/g, "");
      if (!schluessel) {
        throw new Error("Kein Venice-Schlüssel hinterlegt. Oben auf „Schlüssel fehlt“ klicken und eintragen.");
      }
      const faehig = kann[modell] || { kann: false, max: 0 };
      const mitRefs = faehig.kann || refsZwang;
      const koerper = {
        model: modell,
        prompt,
        negative_prompt: neg,
        width: groesse.width,
        height: groesse.height,
        steps: Number(schritte) || 28,
        cfg_scale: Number(cfg) || 3.5,
        format: "png",
        hide_watermark: true,
        safe_mode: false,
      };
      if (mitRefs && refIds(wahl).length) {
        const urls = await referenzUrls(wahl, faehig.max);
        if (urls.length) {
          koerper.style_references = urls.map((image) => ({ image, strength: 0.5 }));
        } else {
          setFehler("Referenzbilder liessen sich nicht signieren.");
        }
      }

      const antwort = await fetch("https://api.venice.ai/api/v1/image/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${schluessel}` },
        body: JSON.stringify(koerper),
      });
      if (!antwort.ok) {
        const roh = await antwort.text().catch(() => "");
        const hinweis =
          antwort.status === 401 ? "Schlüssel fehlt oder wird abgelehnt"
            : antwort.status === 402 ? "Guthaben aufgebraucht"
              : antwort.status === 429 ? "zu viele Anfragen"
                : antwort.status === 404 ? "Modell unbekannt"
                  : antwort.status === 400 ? "Anfrage abgelehnt"
                    : "";
        throw new Error(
          `Status ${antwort.status}${hinweis ? ` – ${hinweis}` : ""} · ${modell} ${groesse.width}×${groesse.height}${roh ? ` · ${roh.slice(0, 220)}` : ""}`
        );
      }
      const daten = await antwort.json();
      const neu = (daten.images || []).map((b) => ({
        src: `data:image/png;base64,${b}`,
        prompt,
        modell,
        format,
        groesse: `${groesse.width}×${groesse.height}`,
        refs: mitRefs ? refIds(wahl).length : 0,
        wahl,
      }));
      if (!neu.length) throw new Error("Antwort ohne Bild");
      setBilder((alt) => [...neu, ...alt]);
      setAktiv(0);
    } catch (e) {
      setFehler(String(e.message || e));
    } finally {
      setLaeuft(false);
    }
  };

  const camLabel = wahl ? CAMS.find((c) => c.id === wahl.cam)?.label : null;
  const aktLabel = wahl?.akt ? AKTE.find((a) => a.id === wahl.akt)?.label : null;
  const ortLabel = wahl?.ort ? ORTE.find((o) => o.id === wahl.ort)?.label : null;
  const haltLabel = wahl?.haltung ? HALTUNGEN.find((h) => h.id === wahl.haltung)?.label : null;
  const modellListe = modelle.length ? modelle : FALLBACK_MODELLE;
  const bild = bilder[aktiv] || null;
  const faehig = kann[modell] || { kann: false, max: 0 };
  const mitRefs = faehig.kann || refsZwang;
  const refAnzahl = wahl ? refIds(wahl).length : 0;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(300px, 1fr) minmax(320px, 1fr)",
        gap: 16,
        padding: 14,
        background: "#f5f5f7",
        color: "#1d1d1f",
        height: "100%",
        minHeight: 0,
        overflow: "hidden",
      }}
    >
      <div style={{ border: "1px solid #e2e2e6", borderRadius: 12, background: "#fff", minHeight: 0, overflowY: "auto" }}>
        <PromptBaukasten
          personen={personen}
          saetze={saetze}
          onSend={(d) => {
            setWahl(d.wahl);
            setEigenerText(d.prompt);
            setEigenesNeg(d.neg);
          }}
        />
      </div>

      <div style={{ minHeight: 0, overflowY: "auto", paddingRight: 2 }}>
        <div style={KARTE}>
          <div style={{ fontSize: 12, color: "#6b6b70", marginBottom: 8 }}>Vorschau</div>
          {wahl ? (
            <pre style={{ margin: 0, fontSize: 12, lineHeight: 1.5, whiteSpace: "pre-wrap", fontFamily: "inherit", color: "#1d1d1f" }}>
              {vorschauText(wahl)}
            </pre>
          ) : (
            <div style={{ fontSize: 12, color: "#8a8a90" }}>Noch nichts gewählt.</div>
          )}
          <div style={{ marginTop: 8, fontSize: 12, color: "#8a8a90" }}>
            {FORMAT[format]} · {gesichtLage(wahl || {})}
          </div>
        </div>

        {wahl ? (
          <div style={{ marginBottom: 14 }}>
            <ResultPersons wahl={wahl} />
          </div>
        ) : null}

        <div style={KARTE}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: "#6b6b70" }}>Prompt {prompt.length}/{GRENZE}</span>
            <button type="button" onClick={() => setManuell((m) => !m)} style={{ background: "none", border: "none", color: "#6b6b70", fontSize: 12, cursor: "pointer" }}>
              {manuell ? "zurücksetzen" : "bearbeiten"}
            </button>
          </div>
          <textarea
            value={prompt}
            onChange={(e) => setEigenerText(e.target.value)}
            readOnly={!manuell}
            rows={7}
            style={{ ...FELD, lineHeight: 1.5, resize: "vertical" }}
          />
          <div style={{ fontSize: 12, color: "#6b6b70", margin: "10px 0 6px" }}>Negativ {neg.length}/{NEG_MAX}</div>
          <textarea
            value={neg}
            onChange={(e) => setEigenesNeg(e.target.value)}
            readOnly={!manuell}
            rows={4}
            style={{ ...FELD, lineHeight: 1.5, resize: "vertical" }}
          />
          {pruefung.length ? (
            <div style={{ marginTop: 8, fontSize: 12, color: "#a56a20" }}>
              {pruefung.map((p) => (
                <div key={p}>– {p}</div>
              ))}
            </div>
          ) : null}
        </div>

        <div style={KARTE}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8, marginBottom: 10 }}>
            <label style={{ display: "block" }}>
              <span style={{ display: "block", fontSize: 11, color: "#6b6b70", marginBottom: 4 }}>Modell</span>
              <select value={modell} onChange={(e) => setModell(e.target.value)} style={FELD}>
                {!modellListe.includes(modell) && <option value={modell}>{modell}</option>}
                {modellListe.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>
            <label style={{ display: "block" }}>
              <span style={{ display: "block", fontSize: 11, color: "#6b6b70", marginBottom: 4 }}>Auflösung</span>
              <select value={stufe} onChange={(e) => setStufe(e.target.value)} style={FELD}>
                {STUFEN.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
            <label style={{ display: "block" }}>
              <span style={{ display: "block", fontSize: 11, color: "#6b6b70", marginBottom: 4 }}>Schritte</span>
              <input type="number" min="8" max="60" value={schritte} onChange={(e) => setSchritte(e.target.value)} style={FELD} />
            </label>
            <label style={{ display: "block" }}>
              <span style={{ display: "block", fontSize: 11, color: "#6b6b70", marginBottom: 4 }}>CFG</span>
              <input type="number" step="0.5" min="1" max="12" value={cfg} onChange={(e) => setCfg(e.target.value)} style={FELD} />
            </label>
          </div>

          <div style={{ fontSize: 11.5, color: "#8a8a90", marginBottom: 4 }}>
            {modell} · {groesse.width}×{groesse.height} px · {FORMAT[format]}
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, marginBottom: 4 }}>
            <input type="checkbox" checked={mitRefs} onChange={(e) => setRefsZwang(e.target.checked)} />
            <span style={{ color: mitRefs ? "#0f766e" : "#a56a20" }}>
              {faehig.kann
                ? `Referenzen gehen mit (${refAnzahl} Bild(er)${faehig.max ? `, höchstens ${faehig.max}` : ""})`
                : refAnzahl
                  ? "Modell meldet keine Referenzbilder, trotzdem senden"
                  : "Referenzen gehen mit, sobald Bilder gewählt sind"}
            </span>
          </label>

          {modellHinweis ? <div style={{ fontSize: 11.5, color: "#a56a20", marginBottom: 8 }}>{modellHinweis}</div> : <div style={{ marginBottom: 8 }} />}

          {fehlt.length ? <div style={{ fontSize: 12.5, color: "#a56a20", marginBottom: 8 }}>Fehlt: {fehlt.join(", ")}</div> : null}
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              disabled={!ok || laeuft}
              onClick={senden}
              style={{
                padding: "9px 16px",
                borderRadius: 8,
                border: "1px solid #c2410c",
                background: ok && !laeuft ? "#c2410c" : "#e5e5ea",
                color: ok && !laeuft ? "#fff" : "#8a8a90",
                fontSize: 13.5,
                cursor: ok && !laeuft ? "pointer" : "not-allowed",
              }}
            >
              {laeuft ? "läuft …" : "Bild erzeugen"}
            </button>
            <span style={{ fontSize: 12, color: "#8a8a90" }}>{[camLabel, ortLabel, haltLabel, aktLabel].filter(Boolean).join(" · ") || "—"}</span>
          </div>
          {fehler ? <div style={{ marginTop: 8, fontSize: 12.5, color: "#a03030" }}>{fehler}</div> : null}
        </div>

        {bild ? (
          <div style={{ ...KARTE, background: "#fff", paddingBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: "#6b6b70" }}>Ergebnis {aktiv + 1} von {bilder.length}</span>
              <span style={{ fontSize: 11, color: "#8a8a90" }}>
                {bild.modell} · {bild.groesse} · {bild.format}{bild.refs ? ` · ${bild.refs} Ref` : ""}
              </span>
            </div>

            <img
              src={bild.src}
              alt=""
              style={{ display: "block", width: "100%", maxHeight: "64vh", objectFit: "contain", borderRadius: 8, background: "#0f0f10" }}
            />

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
              <button
                type="button"
                disabled={aktiv === 0}
                onClick={() => setAktiv((i) => Math.max(0, i - 1))}
                style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #dcdce1", background: "#fff", fontSize: 13, color: aktiv === 0 ? "#b5b5ba" : "#1d1d1f" }}
              >
                zurück
              </button>
              <button
                type="button"
                disabled={aktiv >= bilder.length - 1}
                onClick={() => setAktiv((i) => Math.min(bilder.length - 1, i + 1))}
                style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #dcdce1", background: "#fff", fontSize: 13, color: aktiv >= bilder.length - 1 ? "#b5b5ba" : "#1d1d1f" }}
              >
                weiter
              </button>
              <button
                type="button"
                onClick={() => downloadImage(bild.src, `bild-${Date.now()}.png`)}
                style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #c2410c", background: "#fff", color: "#c2410c", fontSize: 13 }}
              >
                Herunterladen
              </button>
              <button
                type="button"
                onClick={() => setBilder((alt) => alt.filter((_, i) => i !== aktiv))}
                style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #dcdce1", background: "#fff", fontSize: 13 }}
              >
                entfernen
              </button>
            </div>

            {bilder.length > 1 && (
              <div style={{ display: "flex", gap: 6, overflowX: "auto", marginTop: 10, paddingBottom: 4 }}>
                {bilder.map((b, i) => (
                  <button
                    key={`${i}-${b.src.slice(-12)}`}
                    type="button"
                    onClick={() => setAktiv(i)}
                    style={{
                      flex: "0 0 auto",
                      width: 54,
                      height: 68,
                      padding: 0,
                      borderRadius: 6,
                      overflow: "hidden",
                      border: i === aktiv ? "2px solid #c2410c" : "1px solid #e2e2e6",
                      background: "#ececf0",
                      cursor: "pointer",
                    }}
                  >
                    <img src={b.src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                  </button>
                ))}
              </div>
            )}

            <div style={{ marginTop: 10 }}>
              {bild.wahl ? <ResultPersons wahl={bild.wahl} /> : null}
            </div>
            <div style={{ marginTop: 8, fontSize: 11, color: "#8a8a90", lineHeight: 1.45 }}>{bild.prompt.slice(0, 240)}…</div>
          </div>
        ) : (
          <div style={{ ...KARTE, background: "#fff", fontSize: 12.5, color: "#8a8a90" }}>
            Prompt wählen, Personen zuordnen und senden: das Bild erscheint hier groß.
          </div>
        )}
      </div>
    </div>
  );
}