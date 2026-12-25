import AssetPicker from "@/components/editor/AssetPicker";

// Ein Slot, ein Bibliotheks-Knopf: AssetPicker öffnet die Bibliothek über onLibrary.
export default function AssetSlot({ label, value, onChange, onPick, hint }) {
  return <AssetPicker label={label} max={1} value={value} onChange={onChange} hint={hint} onLibrary={onPick} />;
}