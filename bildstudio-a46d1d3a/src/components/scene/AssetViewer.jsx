export default function AssetViewer({ bild, onClose, onReferenz, onOrdner }) {
  if (!bild) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 60, padding: 16 }}>
      <img src={bild.url} alt="" style={{ maxWidth: "92vw", maxHeight: "76vh", objectFit: "contain", borderRadius: 8 }} />

      <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap", justifyContent: "center" }}>
        <button
          type="button"
          onClick={() => onReferenz?.(bild)}
          style={{
            padding: "9px 14px",
            borderRadius: 8,
            border: bild.istReferenz ? "1px solid #7ab48a" : "1px solid #c2410c",
            background: bild.istReferenz ? "#16281c" : "#2a1a12",
            color: "#e8e8e8",
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          {bild.istReferenz ? "Referenz entfernen" : "Als Referenz"}
        </button>
        <button
          type="button"
          onClick={() => onOrdner?.(bild)}
          style={{ padding: "9px 14px", borderRadius: 8, border: "1px solid #3a3a3a", background: "#1b1b1b", color: "#e8e8e8", fontSize: 13, cursor: "pointer" }}
        >
          In den Ordner
        </button>
        <button type="button" onClick={onClose} style={{ padding: "9px 14px", borderRadius: 8, border: "1px solid #3a3a3a", background: "#1b1b1b", color: "#9a9a9a", fontSize: 13, cursor: "pointer" }}>
          schließen
        </button>
      </div>

      <div style={{ marginTop: 10, fontSize: 12, color: "#8a8a8a", textAlign: "center" }}>
        Ordner heißt: das Bild gehört zur Person. Referenz heißt: das Bild geht bei der Erzeugung mit.
      </div>
    </div>
  );
}
