import GatedChips from "@/components/scene/GatedChips";
import { CAMERAS, FEET, HER_POSES, HIM_POSES, HIS_HEAD_MODES, SOURCES } from "@/lib/sceneCatalog";

// Block 1 bis 5: Quelle, Ausschnitt, du im Bild, ihre Haltung, deine Haltung, Füße.
// Alles hängt an derselben hidden-Map aus den Regeln: was nicht zusammenpasst, fehlt.
export default function SceneSelection({ state, availability, cameraHint, scene, hasPoseRef = false, onChange, onSource }) {
  return (
    <>
      <GatedChips
        label="Quelle"
        value={state.source}
        onChange={onSource}
        options={SOURCES}
        hidden={availability.hidden.source}
        hint="Wer das Handy hält. Das bestimmt, welche Ausschnitte darunter übrig bleiben."
      />
      <GatedChips
        label="Ausschnitt"
        value={state.cameraId}
        onChange={(cameraId) => onChange("cameraId", cameraId)}
        options={CAMERAS}
        hidden={availability.hidden.camera}
        hint={cameraHint}
      />
      {availability.show.headMode && (
        <>
          <GatedChips
            label="Du im Bild"
            value={state.hisHeadMode}
            onChange={(hisHeadMode) => onChange("hisHeadMode", hisHeadMode)}
            options={HIS_HEAD_MODES}
            hidden={availability.hidden.headMode}
            hint="Nicht im Bild: nichts von dir ist zu sehen. Nur Körper: eine Hand oder dein Körper, kein Gesicht. Gesicht sichtbar: dein Gesicht ist im Bild, dann fällt POV weg."
          />
          {state.hisHeadMode === "visible" && scene?.his_face_possible === false && (
            <p className="-mt-2 text-[12px] text-amber-700">Dein Gesicht ist in dieser Position kaum sichtbar.</p>
          )}
        </>
      )}
      {availability.show.pose && !hasPoseRef && (
        <GatedChips
          label="Ihre Haltung"
          value={state.hisPose}
          onChange={(hisPose) => onChange("hisPose", hisPose)}
          options={HER_POSES}
          hidden={availability.hidden.pose}
          hint="Die Haltung der Szene steht im Prompt, eine andere wird ausdrücklich darüber gestellt. Sie schränkt deine Haltung darunter ein."
        />
      )}
      {availability.show.himPose && (
        <GatedChips
          label="Deine Haltung"
          value={state.himPose}
          onChange={(himPose) => onChange("himPose", himPose)}
          options={HIM_POSES}
          hidden={availability.hidden.himPose}
          hint="Was zu ihrer Haltung nicht passt, fällt hier weg."
        />
      )}
      {availability.show.feet && (
        <GatedChips
          label="Füße"
          value={state.feet}
          onChange={(feet) => onChange("feet", feet)}
          options={FEET}
          hidden={availability.hidden.feet}
          hint="Ohne Wahl bleiben die Füße draußen, wo die Szene sie nicht braucht."
        />
      )}
    </>
  );
}