// R86: die Bildliste steht vor dem Senden als Chips, fehlende Rollen rot mit Grund.
export default function SceneSlots({ slots }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {slots.map((slot) => (
        <span
          key={slot.label}
          className={`rounded-full border px-2.5 py-1 text-[12px] ${
            slot.ok ? "text-muted-foreground" : "border-destructive/50 bg-destructive/10 text-destructive"
          }`}
        >
          {slot.label}{slot.ok ? "" : ` · ${slot.reason}`}
        </span>
      ))}
    </div>
  );
}