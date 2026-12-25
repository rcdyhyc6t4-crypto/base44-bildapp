import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ContactSchema from "@/components/scene/ContactSchema";
import SceneSchematic from "@/components/scene/SceneSchematic";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { HIS_HEAD_MODES, SCENE_GROUPS, withSlug } from "@/lib/sceneCatalog";
import { PREVIEW_ZONES, poseOptionsOf, sceneHimPose, scenePose, zoneCounts, zonePositions } from "@/lib/previewZones";
import { computeAvailability, resolveSelection } from "@/lib/rules";
import { loadSceneState, saveSceneState } from "@/lib/sceneState";

export const Route = createFileRoute("/_authed/vorschau")({
  head: () => ({ meta: [{ title: "Szenen-Vorschau – Bildstudio" }] }),
  component: PreviewPage,
});

const DEFAULTS = {
  sceneId: "", source: "", cameraId: "", envId: "", lightId: "", outfit: "nude", hisHeadMode: "",
  penState: "", toyId: "", hisPose: "", feet: "",
};

const KINDS = [{ id: "all", label: "Alle" }, ...SCENE_GROUPS];

// Interaktive Vorschau: Art → Szene → Kontaktstelle auf dem Schema → Stellung.
function PreviewPage() {
  const [state, setState] = useState(() => ({ ...DEFAULTS, ...loadSceneState() }));
  const [group, setGroup] = useState("solo");
  const [zone, setZone] = useState("vulva");
  const navigate = useNavigate();

  const { data: sceneData } = useQuery({ queryKey: ["scenes"], queryFn: () => base44.entities.Scene.list({ sort: "sort", limit: 100 }) });
  const scenes = useMemo(() => withSlug(sceneData?.items), [sceneData]);
  const { data: identityData } = useQuery({ queryKey: ["identity-sets"], queryFn: () => base44.entities.IdentitySet.list({ limit: 20 }) });
  const hasHimSet = (identityData?.items ?? []).some((set) => set.kind === "him" && (set.asset_ids ?? []).some(Boolean));

  const scene = scenes.find((entry) => entry.id === state.sceneId) ?? null;
  const availability = useMemo(
    () => computeAvailability({ ...state, hasHimSet, refCount: 2, scene, scenes }),
    [state, hasHimSet, scene, scenes],
  );

  const counts = zoneCounts({ scene, hidden: availability.hidden, show: availability.show });
  // Die gewählte Zone fällt weg, wenn die Szene dort nichts hergibt.
  const activeZone = counts[zone] ? zone : (PREVIEW_ZONES.find((entry) => counts[entry.id])?.id ?? "");
  const positions = zonePositions({ zone: activeZone, scene, hidden: availability.hidden, show: availability.show });
  const current = positions.find((entry) => (entry.kind === "pen" && entry.id === state.penState)
    || (entry.kind === "toy" && entry.id === state.toyId)
    || (entry.kind === "hand" && activeZone === "hand"));
  const poses = poseOptionsOf(scene);
  const listScenes = group === "all" ? scenes : scenes.filter((entry) => entry.group === group);

  // Jede Änderung läuft durch dieselben Regeln wie die Bildgenerierung.
  const apply = (patch) => setState((existing) => {
    const next = { ...existing, ...patch };
    const nextScene = scenes.find((entry) => entry.id === next.sceneId) ?? null;
    return resolveSelection({ scene: nextScene, scenes, selection: next, hasHimSet }).selection;
  });

  const take = (position) => {
    if (position.kind === "pen") apply({ penState: position.id });
    else if (position.kind === "toy") apply({ toyId: position.id });
  };

  const toStudio = () => {
    saveSceneState({ ...state, mode: "mode_scene" });
    navigate({ to: "/szene" });
  };

  return (
    <div className="flex flex-col md:h-full md:overflow-y-auto lg:overflow-hidden">
      <div className="flex h-16 shrink-0 items-center gap-3 px-4 md:px-5">
        <h1 className="text-xl md:text-2xl">Szenen-Vorschau</h1>
        {!scenes.length && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(340px,2fr)_3fr] lg:divide-x">
        <section className="space-y-4 px-4 pb-6 md:px-5 lg:overflow-y-auto">
          {/* Art zuerst: Solo, Oral, Vaginal, Anal … */}
          <div>
            <p className="mb-1.5 text-[13px] text-muted-foreground">Art</p>
            <div className="flex flex-wrap gap-1.5">
              {KINDS.map((kind) => (
                <button
                  key={kind.id}
                  type="button"
                  onClick={() => setGroup(kind.id)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[12px] transition",
                    group === kind.id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary",
                  )}
                >
                  {kind.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[13px] text-muted-foreground">Szene</p>
            <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded-lg border p-2.5">
              {listScenes.map((entry) => {
                const reason = availability.hidden.scene[entry.id];
                return (
                  <button
                    key={entry.id}
                    type="button"
                    disabled={Boolean(reason)}
                    title={reason || entry.label_de}
                    onClick={() => apply({ sceneId: entry.id })}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[12px] transition",
                      state.sceneId === entry.id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary",
                      reason && "opacity-40",
                    )}
                  >
                    {entry.label_de}
                  </button>
                );
              })}
              {!listScenes.length && <p className="text-[13px] text-muted-foreground">Szenen werden geladen …</p>}
            </div>
          </div>

          {scene && (
            <>
              {/* Kontaktstelle direkt auf dem Körper wählen. */}
              <div>
                <p className="mb-1.5 text-[13px] text-muted-foreground">Kontaktstelle</p>
                <ContactSchema counts={counts} value={activeZone} onChange={setZone} />
              </div>

              <div>
                <p className="mb-1.5 text-[13px] text-muted-foreground">
                  Stellung {activeZone ? `· ${PREVIEW_ZONES.find((entry) => entry.id === activeZone)?.label}` : ""}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {positions.map((position) => {
                    const active = current?.kind === position.kind && current?.id === position.id;
                    return (
                      <button
                        key={`${position.kind}-${position.id}`}
                        type="button"
                        onClick={() => take(position)}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[12px] transition",
                          active ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary",
                        )}
                      >
                        {position.label}
                      </button>
                    );
                  })}
                  {!positions.length && (
                    <p className="text-[13px] text-muted-foreground">Diese Stelle kommt in der Szene nicht vor.</p>
                  )}
                </div>
              </div>

              {poses.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[13px] text-muted-foreground">Ihre Haltung</p>
                  <div className="flex flex-wrap gap-1.5">
                    {poses.map((pose) => (
                      <button
                        key={pose.id}
                        type="button"
                        onClick={() => apply({ hisPose: pose.id })}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[12px] transition",
                          (state.hisPose || scenePose(scene)) === pose.id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary",
                        )}
                      >
                        {pose.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {availability.show.headMode && (
                <div>
                  <p className="mb-1.5 text-[13px] text-muted-foreground">Du im Bild</p>
                  <div className="flex flex-wrap gap-1.5">
                    {HIS_HEAD_MODES.map((mode) => {
                      const reason = availability.hidden.headMode[mode.id];
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          disabled={Boolean(reason)}
                          title={reason || mode.label}
                          onClick={() => apply({ hisHeadMode: mode.id })}
                          className={cn(
                            "rounded-full border px-2.5 py-1 text-[12px] transition",
                            state.hisHeadMode === mode.id ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary",
                            reason && "opacity-40",
                          )}
                        >
                          {mode.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        <section className="px-4 pb-8 pt-2 md:px-5 lg:overflow-y-auto lg:pt-6">
          {!scene ? (
            <p className="rounded-xl border bg-secondary/40 px-6 py-16 text-center text-sm text-muted-foreground">
              Erst die Art, dann die Szene wählen. Danach zeigt die Vorschau den Aufbau.
            </p>
          ) : (
            <div className="space-y-3">
              <SceneSchematic
                scene={scene}
                cameraId={state.cameraId || (scene.cameras ?? [])[0]}
                zone={activeZone}
                pose={state.hisPose || scenePose(scene)}
                himPose={sceneHimPose(scene)}
                withHim={Boolean(scene.with_man) && state.hisHeadMode !== "off"}
                envId={state.envId || scene.default_env}
                lightId={state.lightId}
                contactLabel={current?.label ?? ""}
              />
              <div className="space-y-1 text-[13px]">
                <p className="font-medium">{scene.label_de}</p>
                <p className="text-muted-foreground">{current ? `Kontakt: ${current.label}` : "Noch keine Kontaktstelle gewählt."}</p>
                <p className="text-muted-foreground">{scene.action_de}</p>
              </div>
              <Button className="h-11 w-full gap-2 md:w-auto" onClick={toStudio}>
                Im Studio öffnen <ArrowRight />
              </Button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}