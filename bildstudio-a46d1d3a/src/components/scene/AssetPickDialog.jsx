import { useMemo, useState } from "react";

const QUELLEN = [
  { id: "ordner", label: "Ordner der Person" },
  { id: "referenz", label: "Nur Referenzen" },
];

export default function AssetPickDialog({ offen, person, bilder = [], onWahl, onClose }) {
  const [quelle, setQuelle] = useState("ordner");
  const [gewaehlt, setGewaehlt] = useState([]);

  const liste = useMemo(() => {
    const roh = (bilder || []).filter((b) => !person || b.person === person);
    return quelle === "referenz" ? roh.filter((b) => b.istReferenz) : roh;
  }, [bilder, person, quelle]);

  if (!offen) return null;

  const umschalten = (id) =>
    setGewaehlt((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id]));

  const uebernehmen = () => {
    onWahl?.(gewaehlt);
    setGewaehlt([]);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
      <div style={{ width: "min(760px, 92vw)", maxHeight: "86vh", overflow: "auto", background: "#141414", border: "1px solid #333", borderRadius: 12, padding: 14, color: "#e8e8e8" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <strong style={{ fontSize: 14 }}>Bilder wählen</strong>
          <button type="button" onClick={onClose} style={{ background: "none", border: "none", color: "#9a9a9a", cursor: "pointer" }}>
            schließen
          </button>
        </div>

        <div style={{ display: "flex", gap: 7, marginBottom: 12 }}>
          {QUELLEN.map((q) => (
            <button
              key={q.id}
              type="button"
              onClick={() => setQuelle(q.id)}
              style={{
                padding: "6px 10px",
                borderRadius: 8,
                border: quelle === q.id ? "1px solid #c2410c" : "1px solid #3a3a3a",
                background: quelle === q.id ? "#2a1a12" : "#1b1b1b",
                color: "#e8e8e8",
                fontSize: 12.5,
                cursor: "pointer",
              }}
            >
              {q.label}
            </button>
          ))}
        </div>

        {liste.length ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
            {liste.map((b) => {
              const an = gewaehlt.includes(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => umschalten(b.id)}
                  style={{
                    padding: 0,
                    border: an ? "2px solid #c2410c" : "1px solid #333",
                    borderRadius: 8,
                    overflow: "hidden",
                    background: "#1b1b1b",
                    cursor: "pointer",
                    position: "relative",
                  }}
                >
                  <img src={b.url} alt="" style={{ width: "100%", aspectRatio: "1", objectFit: "cover", display: "block" }} />
                  {b.istReferenz ? (
                    <span style={{ position: "absolute", left: 4, bottom: 4, fontSize: 10, background: "#c2410c", color: "#fff", borderRadius: 4, padding: "1px 4px" }}>
                      Referenz
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : (
          <div style={{ fontSize: 12.5, color: "#8a8a8a" }}>Keine Bilder in dieser Ansicht.</div>
        )}

        <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 14 }}>
          <button
            type="button"
            disabled={!gewaehlt.length}
            onClick={uebernehmen}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              border: "1px solid #c2410c",
              background: gewaehlt.length ? "#c2410c" : "#333",
              color: "#fff",
              fontSize: 13,
              cursor: gewaehlt.length ? "pointer" : "not-allowed",
            }}
          >
            {gewaehlt.length} übernehmen
          </button>
          <span style={{ fontSize: 12, color: "#8a8a8a" }}>{liste.length} Bilder</span>
        </div>
      </div>
    </div>
  );
}
