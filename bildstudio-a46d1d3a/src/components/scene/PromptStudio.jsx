import { useEffect, useMemo, useState } from "react";
import PromptBaukasten from "./PromptBaukasten.jsx";
import ResultPersons from "./ResultPersons.jsx";
import {
  CAMS, AKTE, ORTE, HALTUNGEN,
  formatFuer, FORMAT, gesichtLage,
  GRENZE, NEG_MAX,
} from "../../lib/promptNeu.js";
import {
  buildPrompt, buildNeg, vorschauText, fehltListe, pruefe, refIds,
} from "../../lib/promptNeu.js";
import { pruefePrompt } from "./PromptPruefer.js";

const GROESSE = {
  "9:16": { width: 768, height: 1344 },
  "4:3": { width: 1024, height: 768 },
  "16:9": { width: 1344, height: 768 },
};

const KARTE = { border: "1px solid #e2e2e6", borderRadius: 10, padding: 12, background: "#fafafa", marginBottom: 14 };

export default function PromptStudio({ personen = [], saetze = [] }) {
  const [wahl, setWahl] = useState(null);
  const [manuell, setManuell] = useState(false);
  const [eigenerText, setEigenerText] = useState("");
  const [eigenesNeg, setEigenesNeg] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState(null);
  const [bilder, setBilder] = useState([]);
  const [letzterPrompt, setLetzterPrompt] = useState("");

  const generiert = useMemo(() => (wahl ? buildPrompt(wahl) : ""), [wahl]);
  const generiertNeg = useMemo(() => (wahl ? buildNeg(wahl) : ""), [wahl]);

  const prompt = manuell ? eigenerText : generiert;
  const neg = manuell ? eigenesNeg : generiertNeg;

  const fehlt = wahl ? fehltListe(wahl) : ["Ort", "Stellung", "Handlung"];
  const ok = wahl ? pruefe(wahl).ok : false;
  const format = wahl ? formatFuer(wahl.cam) : "9:16";

  useEffect(() => {
    if (!manuell) {
      setEigenerText(generiert);
      setEigenesNeg(generiertNeg);
    }
  }, [generiert, generiertNeg, manuell]);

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
      const schluessel = localStorage.getItem("venice_key") || "";
      const masse = GROESSE[format] || GROESSE["9:16"];
      const antwort = await fetch("https://api.venice.ai/api/v1/image/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${schluessel}` },
        body: JSON.stringify({
          model: "flux-dev",
          prompt,
          negative_prompt: neg,
          width: masse.width,
          height: masse.height,
          steps: 28,
          cfg_scale: 3.5,
          format: "png",
          hide_watermark: true,
          reference_images: refIds(wahl).map((id) => ({ id })),
        }),
      });
      if (!antwort.ok) throw new Error(`Status ${antwort.status}`);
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

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(300px, 1fr) minmax(320px, 1fr)",
        gap: 16,
        padding: 14,
        background: "#f5f5f7",
        color: "#1d1d1f",
        alignItems: "start",
      }}
    >
      <div style={{ border: "1px solid #e2e2e6", borderRadius: 12, background: "#fff", overflow: "hidden" }}>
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

      <div style={{ maxHeight: "calc(100vh - 88px)", overflowY: "auto", paddingRight: 2 }}>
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
            style={{ width: "100%", boxSizing: "border-box", background: "#fff", color: "#1d1d1f", border: "1px solid #e2e2e6", borderRadius: 8, padding: 8, fontSize: 12, lineHeight: 1.5, resize: "vertical" }}
          />
          <div style={{ fontSize: 12, color: "#6b6b70", margin: "10px 0 6px" }}>Negativ {neg.length}/{NEG_MAX}</div>
          <textarea
            value={neg}
            onChange={(e) => setEigenesNeg(e.target.value)}
            readOnly={!manuell}
            rows={4}
            style={{ width: "100%", boxSizing: "border-box", background: "#fff", color: "#1d1d1f", border: "1px solid #e2e2e6", borderRadius: 8, padding: 8, fontSize: 12, lineHeight: 1.5, resize: "vertical" }}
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