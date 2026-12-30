import { AKTE, ORTE, HALTUNGEN, CAMS, TOYS } from "../../lib/promptNeu.js";

export default function ResultPersons({ wahl }) {
  if (!wahl) return null;
  const zeilen = [
    ["Frau", wahl.sieSet?.label || "—"],
    ["Mann", wahl.erBild ? "eigenes Bild, automatisch" : "—"],
    ["Ort", ORTE.find((o) => o.id === wahl.ort)?.label || "—"],
    ["Stellung", HALTUNGEN.find((h) => h.id === wahl.haltung)?.label || "—"],
    ["Handlung", AKTE.find((a) => a.id === wahl.akt)?.label || "—"],
    ["Kamera", CAMS.find((c) => c.id === wahl.cam)?.label || "—"],
  ];
  if (wahl.toy) zeilen.push(["Toy", TOYS.find((t) => t.id === wahl.toy)?.label || "—"]);

  return (
    <div style={{ fontSize: 12, color: "#a8a8a8", border: "1px solid #333", borderRadius: 8, padding: 8, background: "#141414" }}>
      {zeilen.map(([k, v]) => (
        <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <span style={{ color: "#7a7a7a" }}>{k}</span>
          <span>{v}</span>
        </div>
      ))}
    </div>
  );
}
