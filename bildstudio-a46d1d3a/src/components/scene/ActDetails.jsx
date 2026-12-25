import AssetSlot from "@/components/scene/AssetSlot";
import GatedChips from "@/components/scene/GatedChips";
import OutfitChips from "@/components/scene/OutfitChips";
import PenisContactMap from "@/components/scene/PenisContactMap";
import ToyContactMap from "@/components/scene/ToyContactMap";
import ToyPicker from "@/components/scene/ToyPicker";
import {
  AMOUNTS, ENVIRONMENTS, HOLDERS, LIGHTS, OUTFITS, PEN_STATES, SQUIRT_MODES, TOYS, TOY_STATES,
} from "@/lib/sceneCatalog";

// N2: im Hintergrundmodus sind diese Gruppen gesperrt.
const BLOCKED = "im Hintergrundmodus nicht anwendbar";
const blockAll = (list = []) => Object.fromEntries(list.map((entry) => [entry.id, BLOCKED]));

// Aussehen, Spielzeug, Einführung, Menge, Umfeld und Licht.
// Jede Unterauswahl erscheint erst, wenn die Wahl davor getroffen ist.
export default function ActDetails({
  state, onChange, availability, background, scene, toyOptions = [], toyHidden = {},
  envAsset, onEnvAsset, toyAsset, onToyAsset, onPick,
}) {
  const set = (key) => (value) => onChange(key, value);
  const hide = (key, options) => (background ? blockAll(options) : availability.hidden[key]);

  return (
    <>
      <OutfitChips
        value={state.outfit}
        onChange={set("outfit")}
        color={state.outfitColor}
        onColor={set("outfitColor")}
        hidden={hide("outfit", OUTFITS)}
        showColor={availability.show.clothingColor && !background}
      />
      {!background && state.outfit && state.outfit !== "keep" && (
        <label className="flex items-center gap-2 text-[12px] text-muted-foreground">
          <input type="checkbox" checked={state.sourceClothed} onChange={(event) => set("sourceClothed")(event.target.checked)} />
          Quellbild zeigt Kleidung
        </label>
      )}

      {/* Spielzeug ist die erste Wahl: wo, wie weit und wer es hält kommt erst danach. */}
      {availability.show.toy && (
        <>
          <ToyPicker value={state.toyId} onChange={set("toyId")} options={toyOptions} hidden={background ? blockAll(toyOptions) : toyHidden} />
          {!background && <ToyContactMap toy={TOYS.find((toy) => toy.id === state.toyId)} />}
          {availability.show.toyState && (
            <GatedChips label="Einführung Spielzeug" value={state.toyState} onChange={set("toyState")} options={TOY_STATES} hidden={hide("toyState", TOY_STATES)} />
          )}
          {availability.show.holder && (
            <GatedChips label="Halter" value={state.holderId} onChange={set("holderId")} options={HOLDERS} hidden={hide("holder", HOLDERS)} />
          )}
          {!background && <AssetSlot label="Spielzeugbild (optional, sonst das Katalogbild)" value={toyAsset} onChange={onToyAsset} onPick={() => onPick("toy")} />}
        </>
      )}

      {availability.show.pen && (
        <>
          <GatedChips
            label="Einführung"
            value={state.penState}
            onChange={set("penState")}
            options={PEN_STATES}
            hidden={hide("pen", PEN_STATES)}
            hint={scene?.pen_state_fixed || scene?.group === "oral" ? "Vorschlag dieser Szene: jede Tiefe bleibt wählbar." : undefined}
          />
          {!background && <PenisContactMap penState={state.penState} anal={scene?.group === "anal"} />}
        </>
      )}

      {availability.show.amount && (
        <GatedChips label="Menge" value={state.amount} onChange={set("amount")} options={AMOUNTS} hidden={hide("amount", AMOUNTS)} />
      )}

      {/* Block 8: Squirting ist zuschaltbar, nur mit sichtbarer Vulva. */}
      {!background && availability.show.squirt && (
        <GatedChips label="Squirting" value={state.squirt} onChange={set("squirt")} options={SQUIRT_MODES} hidden={availability.hidden.squirt} />
      )}

      <GatedChips label="Umfeld" value={state.envId} onChange={set("envId")} options={ENVIRONMENTS} hidden={hide("env", ENVIRONMENTS)} />
      <AssetSlot label={background ? "Umfeldbild (Pflicht)" : "Umfeldbild (optional)"} value={envAsset} onChange={onEnvAsset} onPick={() => onPick("env")} />
      {/* Licht gilt auch im Hintergrundmodus. */}
      <GatedChips label="Licht" value={state.lightId} onChange={set("lightId")} options={LIGHTS} hidden={availability.hidden.light} />
    </>
  );
}