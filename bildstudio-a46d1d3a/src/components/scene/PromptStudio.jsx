// src/components/scene/PromptStudio.jsx
import { useEffect, useMemo, useState } from "react";
import PromptBaukasten from "./PromptBaukasten.jsx";
import ResultPersons from "./ResultPersons.jsx";
import {
  CAMS, AKTE, ORTE, HALTUNGEN,
  formatFuer, FORMAT, gesichtLage,
  GRENZE, NEG_MAX,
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

export default function PromptStudio({ personen = [], saetze = [] }) {
  const [wahl, setWahl] = useState(null);
  const [manuell, setManuell] = useState(false);
  const [eigenerText, setEigenerText] = useState("");
  const [eigenesNeg, setEigenesNeg] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState(null);
  const [bilder, setBilder] = useState([]);
  const [letzterPrompt, setLetzterPrompt] = useState("");
  const [modell, setModell] = useState("seedream-v5-5");
  const [stufe, setStufe] = useState("1");
  const [schritte, setSchritte] = useState(28);
  const [cfg, setCfg] = useState(3.5);
  const [modelle, setModelle] = useState([]);
  const [modellHinweis, setModellHinweis] = useState("");

  const generiert = useMemo(() => (wahl ? buildPrompt(wahl) : ""), [wahl]);
  const generiertNeg = useMemo(() => (wahl ? buildNeg(wahl) : ""), [wahl]);

  const prompt = manuell ? eigenerText : generiert;
  const neg = manuell ? eigenesNeg : generiertNeg;

  const fehlt = wahl ? fehltListe(wahl) : ["Ort", "Stellung", "Handlung"];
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
    let aktiv = true;
    const schluessel = (localStorage.getItem("venice_key") || "").trim();
    if (!schluessel) {
      setModelle([]);
      setModellHinweis("kein Schlüssel, Ersatzliste");
      return () => { aktiv = false; };
    }
    fetch("https://api.venice.ai/api/v1/models?type=image", {
      headers: { Authorization: `Bearer ${schluessel}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!aktiv) return;
        if (!d) {
          setModellHinweis("Modellliste nicht abrufbar, Ersatzliste");
          return;
        }
        const roh = Array.isArray(d) ? d : d.data || d.models || [];
        const ids = roh.map((m) => (typeof m === "string" ? m : m?.id)).filter(Boolean);
        setModelle(ids);
        if (ids.length) {
          setModell(vorwahl(ids));
          setModellHinweis(ids.some((m) => m.toLowerCase().includes("seedream")) ? "" : "kein Seedream im Konto freigeschaltet");
        }
      })
      .catch(() => {
        if (aktiv) setModellHinweis("Modellliste nicht abrufbar, Ersatzliste");
      });
    return () => { aktiv = false; };
  }, []);

  const pruefung = useMemo(() => {
    const h = [];
    if (prompt.length > GRENZE) h.push("Prompt über der Grenze");
    if (neg.length > NEG_MAX) h.push("Negativ über der Grenze");
    if (wahl) h.push(...pruefePrompt(prompt, neg, wahl));
    return [...new Set(h)];
  }, [prompt, neg, wahl]);

  const senden = async () => {
    if (!ok || !prompt || laeuft) return;
    setLaeuft(true);
    setFehler(null);
    setLetzterPrompt(prompt);
    try {
      const schluessel = (localStorage.getItem("venice_key") || "").trim().replace(/^["']|["']$/g, "");
      if (!schluessel) {
        throw new Error("Kein Venice-Schlüssel hinterlegt. Oben rechts auf „Schlüssel fehlt“ klicken und eintragen.");
      }
      // Nur Parameter, die der Endpunkt kennt: kein reference_images.
      const antwort = await fetch("https://api.venice.ai/api/v1/image/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${schluessel}` },
        body: JSON.stringify({
          model: modell,
          prompt,
          negative_prompt: neg,
          width: groesse.width,
          height: groesse.height,
          steps: Number(schritte) || 28,
          cfg_scale: Number(cfg) || 3.5,
          format: "png",
          hide_watermark: true,
        }),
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
          `Status ${antwort.status}${hinweis ? ` – ${hinweis}` : ""} · ${modell} ${groesse.width}×${groesse.height}${roh ? ` · ${roh.slice(0, 200)}` : ""}`
        );
      }
      const daten = await antwort.json();
      const neu = (daten.images || []).map((b) => `data:image/png;base64,${b}`);
      setBilder((alt) => [...neu, ...alt]);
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

        {bilder.length ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10, paddingBottom: 20 }}>
            {bilder.map((src, i) => (
              <figure key={`${i}-${src.slice(-16)}`} style={{ margin: 0 }}>
                <img src={src} alt="" style={{ width: "100%", borderRadius: 8, display: "block" }} />
                <figcaption style={{ fontSize: 11, color: "#8a8a90", marginTop: 4 }}>
                  {camLabel || "—"} · {format} · {letzterPrompt.slice(0, 60)}…
                </figcaption>
              </figure>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}