import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import ActDetails from "@/components/scene/ActDetails";
import AssetPickDialog from "@/components/scene/AssetPickDialog";
import AssetSlot from "@/components/scene/AssetSlot";
import ExtrasPanel from "@/components/scene/ExtrasPanel";
import IdentityFeatures from "@/components/scene/IdentityFeatures";
import IdentityNameField from "@/components/scene/IdentityNameField";
import ReferenceRows from "@/components/scene/ReferenceRows";
import ScenePicker from "@/components/scene/ScenePicker";
import PromptImages from "@/components/scene/PromptImages";
import PromptStudio from "@/components/scene/PromptStudio";
import ScenePromptFields from "@/components/scene/ScenePromptFields";
import BackgroundResult from "@/components/scene/BackgroundResult";
import SceneResult from "@/components/scene/SceneResult";
import SceneSelection from "@/components/scene/SceneSelection";
import OptionSelect from "@/components/studio/OptionSelect";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { assetForEditor, uploadAsset } from "@/lib/assets";
import { checkBeforeSend } from "@/lib/checkBeforeSend";
import { fluidMask, headMask, imageSize, protectHeadMask } from "@/lib/editorUtils";
import { AMOUNTS, BLOCKS, CAMERAS, DETAIL_CAMERAS, ENVIRONMENTS, IDENTITY_MARKER, LIGHTS, SOURCES, TOYS, himFrame, penContactOf, withSlug } from "@/lib/sceneCatalog";
import { markPending } from "@/lib/pendingPrompt";
import { physicsCheck } from "@/lib/physicsRules";
import { cameraPool, computeAvailability, referencePlan, repeatedFindings, resolveSelection, sceneAssertions } from "@/lib/rules";
import { loadSceneState, saveSceneState } from "@/lib/sceneState";
import { loadRecentRefs, rememberRef } from "@/lib/sceneRefs";
import {
  analyzeImageAsset, checkAnatomy, checkBackgroundMode, checkBody, checkFace, editImage, getBalance,
  prepareBackground, prepareScene, runBackground, runScene, writeEditPrompt,
} from "@/lib/server-fns";
import {
  MODE_TITLES, countFail, cutOutMask, errorText, readBaseId, readFails, retryable, sleep, thrownError, writeBaseId,
} from "@/lib/scenePageUtils";
import { DEFAULT_EDIT_MODEL, RESOLUTION_TIERS, VENICE_EDIT_MODEL_OPTIONS } from "@/lib/tools";

// Eigener Prompt: true = der Text geht unveraendert raus, ohne Pruefung und ohne Zusaetze.
const RAW_PROMPT = true;

// Das Format haengt am Winkel, ist aber ueberstimmbar. Es steht als Textzeile
// vorn im Prompt und als echter Wert am Lauf.
const FORMATS = [
  ["", "wie der Winkel"],
  ["9:16", "9:16 hoch"],
  ["3:4", "3:4 hoch"],
  ["4:3", "4:3 nah"],
  ["1:1", "1:1 quadratisch"],
  ["16:9", "16:9 breit"],
];

const FORMAT_TEXT = {
  "9:16": "vertical 9:16 phone frame",
  "3:4": "3:4 portrait frame",
  "4:3": "4:3 close frame",
  "1:1": "square 1:1 frame",
  "16:9": "16:9 wide frame",
};

const FORMAT_NEG = {
  "9:16": ["no square frame", "no landscape frame"],
  "3:4": ["no square frame", "no landscape frame"],
  "4:3": ["no square frame", "no tall crop"],
  "1:1": ["no landscape frame"],
  "16:9": ["no square frame", "no tall crop"],
};

// Die Formatzeile gehoert hinter die neun festen Fehlerbilder, nicht ans Ende.
function mitFormatNeg(neg, zusatz) {
  if (!zusatz || !zusatz.length) return neg;
  const teile = String(neg ?? "").split(", ").filter(Boolean);
  const frisch = zusatz.filter((eintrag) => !teile.includes(eintrag));
  if (!frisch.length) return neg;
  return [...teile.slice(0, 9), ...frisch, ...teile.slice(9)].join(", ");
}

// Referenzfotos einer Person. Ist noch keins markiert, gilt der Ordner.
const refIdsOf = (set) => {
  const refs = (set?.ref_ids ?? []).filter(Boolean);
  return refs.length ? refs : (set?.asset_ids ?? []).filter(Boolean);
};

export const Route = createFileRoute("/_authed/szene")({
  head: () => ({ meta: [{ title: "Bildgenerierung - Bildstudio" }] }),
  component: ScenePage,
});

// W1: jeder Abschnitt der Navigation setzt seinen Modus ueber die Route.
function ScenePage() {
  return <SceneStudio mode="mode_scene" />;
}

const RESOLVED_KEYS = ["sceneId", "source", "cameraId", "envId", "lightId", "toyId", "holderId", "penState", "toyState", "amount", "outfit", "hisHeadMode", "hisPose", "himPose", "feet", "squirt"];
// Bei 0 anfangen: nichts ist voreingestellt, nur die Referenzbilder kommen mit.
const DEFAULTS = {
  sceneId: "", source: "", cameraId: "", envId: "", lightId: "", toyId: "", holderId: "",
  penState: "", toyState: "", amount: "", squirt: "off", resolution: "1K", extras: "",
  outfit: "", outfitColor: "black", sourceClothed: false, hisHeadMode: "", hisPose: "", himPose: "", feet: "", compact: false,
  faceProtect: true, mode: "mode_scene",
};

// Masken, Speicher und Fehlertexte liegen in scenePageUtils.

export function SceneStudio({ mode = "mode_scene" }) {
  const [state, setState] = useState(() => ({ ...DEFAULTS, ...loadSceneState(), mode }));
  const [base, setBase] = useState([]);
  const [envAsset, setEnvAsset] = useState([]);
  const [toyAsset, setToyAsset] = useState([]);
  const [poseAsset, setPoseAsset] = useState([]);
  const [herRefs, setHerRefs] = useState([]);
  const [himRef, setHimRef] = useState(null);
  // Optionales Nahbild deines Gesichts, zusaetzlich zur Ganzkoerper-Referenz.
  const [himFaceRef, setHimFaceRef] = useState(null);
  const [fails, setFails] = useState({});
  const [bgFails, setBgFails] = useState(0);
  const [baseInfo, setBaseInfo] = useState(null);
  const [recentIds, setRecentIds] = useState(() => loadRecentRefs());
  const [refsChanged, setRefsChanged] = useState(false);
  // Das beste Modell ist vorausgewaehlt und steht oben in der Liste.
  const [model, setModel] = useState(DEFAULT_EDIT_MODEL);
  const [promptEn, setPromptEn] = useState("");
  const [promptDe, setPromptDe] = useState("");
  // Negativ-Prompt: steht getrennt und wird beim Senden angehaengt.
  const [negative, setNegative] = useState("");
  const [aspect, setAspect] = useState("9:16");
  // Leer heisst: das Format folgt dem Winkel.
  const [format, setFormat] = useState("");
  const [cost, setCost] = useState(null);
  const [credits, setCredits] = useState(null);
  const [creditsAttempts, setCreditsAttempts] = useState(null);
  const [limit, setLimit] = useState(1500);
  const [builtWarnings, setBuiltWarnings] = useState([]);
  const [dropped, setDropped] = useState([]);
  const [trimmed, setTrimmed] = useState([]);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [runs, setRuns] = useState(0);
  const [spent, setSpent] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [picking, setPicking] = useState(null);
  // Selbst generieren oder aus einem gespeicherten Prompt erstellen.
  const [flow, setFlow] = useState("self");
  // Bilder, die nicht mitgehen sollen: alles andere reist mit.
  const [excluded, setExcluded] = useState([]);
  const [repeatHint, setRepeatHint] = useState([]);
  const lock = useRef(false);
  const previousFindings = useRef([]);
  const queryClient = useQueryClient();

  const { data: sceneData } = useQuery({ queryKey: ["scenes"], queryFn: () => base44.entities.Scene.list({ sort: "sort", limit: 100 }) });
  const scenes = useMemo(() => withSlug(sceneData?.items), [sceneData]);
  const scene = scenes.find((entry) => entry.id === state.sceneId) ?? null;
  // N1: zwei Modi, Standard ist die Szene.
  const background = state.mode === "mode_background";

  const { data: identityData } = useQuery({ queryKey: ["identity-sets"], queryFn: () => base44.entities.IdentitySet.list({ limit: 20 }) });
  const herSets = (identityData?.items ?? []).filter((set) => (set.kind ?? "her") !== "him");
  const defaultSet = herSets.find((set) => set.is_default) ?? herSets[0] ?? null;
  // Ein neu erstellter Satz gilt, sobald er als Standard markiert ist.
  const himSets = (identityData?.items ?? []).filter((set) => set.kind === "him");
  const himSet = himSets.find((set) => set.is_default) ?? himSets[0] ?? null;
  // Ein Gesichtsbild allein genuegt, um dich erkennbar zu machen.
  const hasHimSet = Boolean(himRef || himFaceRef);
  // Namen der gespeicherten Sets: darueber werden die Referenzen eingesetzt.
  const herNames = herSets.map((set) => set.name).filter(Boolean);
  const himNames = himSets.map((set) => set.name).filter(Boolean);
  const [herName, setHerName] = useState("");
  const [himName, setHimName] = useState("");

  const { data: presetData } = useQuery({ queryKey: ["scene-presets"], queryFn: () => base44.entities.ScenePreset.list({ sort: "-created_date", limit: 30 }) });
  const presets = presetData?.items ?? [];
  const { data: balance } = useQuery({ queryKey: ["balance"], queryFn: () => getBalance() });

  // Zuletzt verwendete Referenzen, neueste zuerst.
  const { data: recentData } = useQuery({
    queryKey: ["scene-recent", recentIds.join(",")],
    enabled: recentIds.length > 0,
    queryFn: async () => {
      const list = await Promise.all(recentIds.map((id) => base44.entities.ImageAsset.get(id).catch(() => null)));
      return list.filter(Boolean);
    },
  });
  const recent = recentData ?? [];

  useEffect(() => { saveSceneState(state); }, [state]);

  // Basisbild zurueckholen, damit es nicht bei jedem Neuladen fehlt.
  useEffect(() => {
    const id = readBaseId();
    if (!id) return;
    let active = true;
    base44.entities.ImageAsset.get(id)
      .then((asset) => assetForEditor(asset))
      .then((source) => { if (active) setBase([source]); })
      .catch(() => writeBaseId(""));
    return () => { active = false; };
  }, []);

  const baseSeen = useRef(false);
  useEffect(() => {
    if (!baseSeen.current) { baseSeen.current = true; return; }
    writeBaseId(base[0]?.id ?? "");
  }, [base]);

  // W2: der Modus kommt ausschliesslich aus der Route.
  useEffect(() => {
    setState((current) => (current.mode === mode ? current : { ...current, mode }));
  }, [mode]);

  // Beim Moduswechsel gehoeren Prompt und Ergebnis zum alten Modus.
  useEffect(() => {
    setPromptEn("");
    setPromptDe("");
    setResult(null);
    setError(null);
    setBuiltWarnings([]);
    setDropped([]);
    setTrimmed([]);
    setBgFails(0);
  }, [state.mode]);

  useEffect(() => { setFails(readFails()); }, []);

  // Die verankerten Referenzfotos werden einmal beim Oeffnen geladen. Danach
  // gehoert die Auswahl dem Nutzer: wer etwas entfernt, bekommt es nicht zurueck.
  const refsLoaded = useRef(false);
  useEffect(() => {
    if (refsLoaded.current) return;
    const herIds = refIdsOf(defaultSet).slice(0, 3);
    const himIds = refIdsOf(himSet).slice(0, 2);
    if (!herIds.length && !himIds.some(Boolean)) return;
    refsLoaded.current = true;
    let active = true;
    Promise.all([
      Promise.all(herIds.map((id) => base44.entities.ImageAsset.get(id).catch(() => null))),
      ...himIds.map((id) => (id ? base44.entities.ImageAsset.get(id).catch(() => null) : null)),
    ]).then(([her, first, face]) => {
      if (!active) return;
      if (her?.length) setHerRefs(her.filter(Boolean));
      if (first) setHimRef(first);
      if (face) setHimFaceRef(face);
    });
    return () => { active = false; };
  }, [defaultSet?.id, himSet?.id]);

  // Der Name des aktiven Sets steht im Feld, sobald es geladen ist.
  useEffect(() => {
    if (defaultSet?.name) setHerName((current) => current || defaultSet.name);
  }, [defaultSet?.id, defaultSet?.name]);
  useEffect(() => {
    if (himSet?.name) setHimName((current) => current || himSet.name);
  }, [himSet?.id, himSet?.name]);

  // Ihre Auswahl bleibt verankert: zwei Bilder sind Pflicht, sie sollen nicht neu gewaehlt werden.
  const herAnchored = useRef("");
  useEffect(() => {
    if (!herRefs.length) return;
    const signature = herRefs.map((asset) => asset.id).join(",");
    if (herAnchored.current === signature) return;
    herAnchored.current = signature;
    anchorHerRefs(herRefs);
  }, [herRefs, defaultSet?.id]);

  const availability = useMemo(
    () => computeAvailability({ ...state, hasHimSet, refCount: herRefs.length, scene, scenes }),
    [state, hasHimSet, herRefs.length, scene, scenes],
  );

  // R69: der Gesichtsschutz hebt 1K auf 2K an und sagt es.
  useEffect(() => {
    const next = availability.autoSet.resolution;
    if (!next || next === state.resolution) return;
    setState((current) => ({ ...current, resolution: next }));
    toast("Aufloesung auf " + next + " angehoben: ihr Gesicht ist im Bild.");
  }, [availability.autoSet.resolution, state.resolution]);

  // R68: der Gesichtsschutz reist als Maske mit, alles ausser dem Kopf darf sich aendern.
  const faceMaskOn = Boolean(state.faceProtect) && scene?.her_face_in_frame !== false;

  // Greyed selections fall back to the first valid option, and say why.
  useEffect(() => {
    if (!scene) return;
    const { selection: resolved, changes } = resolveSelection({ scene, scenes, selection: state, hasHimSet });
    // Scene-fixed values land here too, not only the ones that had to be replaced.
    if (!RESOLVED_KEYS.some((key) => (resolved[key] ?? "") !== (state[key] ?? ""))) return;
    setState((current) => ({ ...current, ...resolved }));
    changes.forEach((change) => toast(change.reason));
  }, [scene, scenes, state]);

  const features = (herRefs[0]?.feature_list ?? []).filter((entry) => entry?.visible && entry.label).slice(0, 3).map((entry) => ({ label: entry.label, visible: true }));
  const ids = {
    baseAssetId: base[0]?.id ?? "",
    // Was abgewaehlt ist, reist nicht mit und kostet nichts.
    identityAssetIds: herRefs.filter((asset) => !excluded.includes(asset.id)).map((asset) => asset.id),
    envAssetId: excluded.includes("env") ? null : envAsset[0]?.id ?? null,
    toyAssetId: excluded.includes("toy") ? null : toyAsset[0]?.id ?? null,
    poseAssetId: excluded.includes("pose") ? null : poseAsset[0]?.id ?? null,
  };
  const selection = {
    sceneId: state.sceneId, source: state.source, cameraId: state.cameraId, envId: state.envId, lightId: state.lightId,
    toyId: state.toyId || null, holderId: state.holderId || null, penState: state.penState || null,
    toyState: state.toyState || null, amount: state.amount || null, squirt: state.squirt || "off",
    outfit: state.outfit, outfitColor: state.outfitColor, sourceClothed: state.sourceClothed,
    // Block 3: du im Bild. Ohne Wahl gilt: Paarszene nur Koerper, Soloszene nicht im Bild.
    hisHeadMode: state.hisHeadMode || (scene?.with_man ? "anonymous" : "off"),
    hisPose: state.hisPose || null, himPose: state.himPose || null, feet: state.feet || "none",
    himAssetId: himRef && !excluded.includes(himRef.id) ? himRef.id : null,
    himFaceAssetId: himFaceRef && !excluded.includes(himFaceRef.id) ? himFaceRef.id : null,
    faceProtect: state.faceProtect !== false,
  };

  // Block 1: die Quelle wechselt nur die Szene, wenn diese Quelle dort nicht aufnehmbar ist.
  const pickSource = (source) => {
    setState((current) => {
      const next = { ...current, source };
      if (scene && !availability.hidden.source[source]) return next;
      const fallback = scenes.find((entry) => !computeAvailability({ ...current, source, scene: entry, scenes, hasHimSet }).hidden.scene[entry.id]);
      return fallback ? { ...next, sceneId: fallback.id } : next;
    });
  };

  // Der Akt ist die erste Wahl: Umfeld und Haltungen bleiben leer, bis sie gewaehlt sind.
  const pickScene = (id) => {
    const next = scenes.find((entry) => entry.id === id);
    const suggestion = computeAvailability({ ...state, hasHimSet, scene: next, scenes }).suggestedResolution;
    setState((current) => ({ ...current, sceneId: id, resolution: suggestion }));
  };

  const roll = () => {
    const pool = scenes.filter((entry) => !availability.hidden.scene[entry.id]);
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const seed = { ...state, sceneId: pick.id, envId: pick.default_env ?? "env_bed", toyId: "", holderId: "she", penState: "inside", toyState: "toy_inserted" };
    const { selection: resolved } = resolveSelection({ scene: pick, scenes, selection: seed, hasHimSet });
    const rules = computeAvailability({ ...resolved, scene: pick, scenes, hasHimSet });
    const random = (list, key) => {
      const valid = list.filter((option) => !rules.hidden[key][option.id]);
      return valid.length ? valid[Math.floor(Math.random() * valid.length)].id : resolved[key];
    };
    // Block 1: die Quelle wird mitgewuerfelt, die Kamera folgt ihr.
    const sourcePool = SOURCES.filter((entry) => !rules.hidden.source[entry.id]).map((entry) => entry.id);
    const pickedSource = sourcePool.length ? sourcePool[Math.floor(Math.random() * sourcePool.length)] : resolved.source;
    const pickedCamera = cameraPool(pick, pickedSource).find((id) => !rules.hidden.camera[id]) ?? resolved.cameraId;
    setState({
      ...resolved,
      source: pickedSource,
      cameraId: pickedCamera,
      envId: random(ENVIRONMENTS, "env"),
      lightId: random(LIGHTS, "light"),
      toyId: resolved.toyId ? resolved.toyId : random(TOYS, "toy"),
      amount: rules.show.amount ? random(AMOUNTS, "amount") : resolved.amount,
      resolution: rules.suggestedResolution,
    });
  };

  // ---- Modus "Nur Hintergrund" ----
  const buildBackground = async () => {
    if (!base[0]) return toast.error("Bitte erst ein Basisbild waehlen.");
    if (!envAsset[0]) return toast.error("Bitte erst ein Umfeldbild waehlen.");
    if (!model) return toast.error("Bitte erst ein Modell waehlen.");
    setBusy(true);
    setError(null);
    try {
      const built = await prepareBackground({
        data: {
          model, resolution: state.resolution, baseAssetId: base[0].id, envAssetId: envAsset[0].id,
          lightId: state.lightId || null, extras: state.extras,
        },
      });
      if (built.limit) setLimit(built.limit);
      if (built.error) return setError(built);
      setPromptEn(built.prompt_en);
      setPromptDe(built.prompt_de);
      setAspect(built.aspect_ratio ?? "auto");
      setCost(built.cost_estimate);
      setCredits(built.credits_estimate);
      setCreditsAttempts(null);
      setBuiltWarnings(built.warnings ?? []);
      setTrimmed([]);
      if (built.resolution && built.resolution !== state.resolution) {
        setState((current) => ({ ...current, resolution: built.resolution }));
      }
    } catch {
      setError({ status: 0, error: "Prompt bauen hat nicht geklappt." });
    } finally {
      setBusy(false);
    }
  };

  const runBackgroundOnce = async (promptText) => {
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      // Vor dem Absenden pruefen: der gebaute Prompt wird notfalls verbessert.
      const checked = await checkBeforeSend({ model, prompt: promptText, maxChars: hardChars });
      if (checked.problems.length) toast(checked.problems[0]);
      const finalPrompt = checked.prompt;
      // N6: Maske invertiert, alles ausser der Person.
      const mask = await cutOutMask(base[0]).catch(() => null);
      const payload = {
        model, prompt: finalPrompt, negative, resolution: state.resolution,
        baseAssetId: base[0].id, envAssetId: envAsset[0].id, ...(mask ? { mask } : {}),
      };
      let response = await runBackground({ data: payload });
      setRuns((value) => value + 1);
      setSpent((value) => value + (response.credits_estimate ?? credits ?? 0));
      if (retryable(response)) {
        await sleep(5000);
        response = await runBackground({ data: payload });
      }
      if (response.error) return setError(response);

      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({
        dataUrl: response.image, width, height, kind: "result",
        extra: { prompt: finalPrompt, model, resolution: state.resolution },
      });
      const run = await base44.entities.Run.create({
        scene_id: "mode_background", mode: "mode_background", prompt_en: finalPrompt, model,
        resolution: state.resolution, asset_id: asset.id, parent_asset_id: base[0].id,
        env_asset_id: envAsset[0].id, credits_estimate: response.credits_estimate ?? null,
        created_at: new Date().toISOString(),
      });
      setResult({
        image: response.image, assetId: asset.id, width, height,
        credits: response.credits_estimate ?? null, mode: "mode_background", masked: Boolean(mask),
      });
      queryClient.invalidateQueries({ queryKey: ["assets"] });

      // N12: nur zwei Assertions, verglichen mit dem Basisbild.
      const check = await checkBackgroundMode({
        data: { resultAssetId: asset.id, baseAssetId: base[0].id, envAssetId: envAsset[0].id },
      }).catch(() => null);
      if (check && !check.error) {
        const changed = (check.findings ?? []).find((finding) => finding.assertion === "background_changed");
        const subject = (check.findings ?? []).find((finding) => finding.assertion === "subject_unchanged");
        const verdictBackground = changed ? (changed.result === "ok" ? "ok" : "fail") : "none";
        const verdictSubject = subject ? (subject.result === "ok" ? "ok" : "fail") : "none";
        await base44.entities.Run.update(run.id, { verdict_background: verdictBackground, findings: check.findings }).catch(() => {});
        setResult((current) => (current ? { ...current, verdictBackground, verdictSubject, findings: check.findings } : current));
        if (verdictSubject === "fail") setBgFails((value) => value + 1);
      }
    } catch (thrown) {
      setError(thrownError(thrown, "Der Lauf hat nicht geklappt"));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  const sendBackground = async () => {
    if (lock.current) return;
    if (!base[0] || !envAsset[0]) return toast.error("Basisbild und Umfeldbild sind Pflicht.");
    if (!model) return toast.error("Bitte erst ein Modell waehlen.");
    if (!promptEn.trim()) return toast.error("Bitte erst den Prompt bauen.");
    if (runs >= 5 && !confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    await runBackgroundOnce(promptEn.trim());
  };

  // N14: "erneut, kuerzer" baut den Prompt ohne Extras neu.
  const retryShorter = async () => {
    if (busy || !base[0] || !envAsset[0]) return;
    const built = await prepareBackground({
      data: {
        model, resolution: state.resolution, baseAssetId: base[0].id, envAssetId: envAsset[0].id,
        lightId: state.lightId || null, extras: "",
      },
    }).catch(() => null);
    if (!built || built.error) return setError(built ?? { status: 0, error: "Kuerzen hat nicht geklappt." });
    setState((current) => ({ ...current, extras: "" }));
    setPromptEn(built.prompt_en);
    setPromptDe(built.prompt_de);
    await runBackgroundOnce(built.prompt_en);
  };

  // Q10: Verwertbarkeit des Basisbildes schaetzen.
  const checkBase = async () => {
    if (!base[0]) return toast.error("Bitte erst ein Basisbild waehlen.");
    setBusy(true);
    try {
      const seen = await analyzeImageAsset({ data: { assetId: base[0].id } });
      if (seen.error) return toast.error(seen.error);
      setBaseInfo({ frontal: seen.frontal, usable: seen.sharp, reason: seen.reason });
    } catch {
      toast.error("Die Pruefung hat nicht geantwortet.");
    } finally {
      setBusy(false);
    }
  };

  // Q8: Abdeckung der Referenzen schaetzen und am Bild speichern.
  const checkCoverage = async () => {
    if (!herRefs.length) return toast.error("Bitte erst eine Referenz waehlen.");
    setBusy(true);
    try {
      const updated = [];
      for (const asset of herRefs) {
        const seen = await analyzeImageAsset({ data: { assetId: asset.id } });
        if (seen.error) continue;
        updated.push({ ...asset, coverage: seen.coverage });
        await base44.entities.ImageAsset.update(asset.id, { coverage: seen.coverage }).catch(() => {});
      }
      if (updated.length) setHerRefs(updated);
      toast(updated.length ? "Abdeckung geschaetzt." : "Die Schaetzung hat nicht geantwortet.");
    } finally {
      setBusy(false);
    }
  };

  const build = async (compactOverride = state.compact) => {
    if (background) return buildBackground();
    if (!scene) return toast.error("Bitte erst eine Szene waehlen.");
    if (missing.length) return toast.error("Es fehlt noch: " + missing.join(", ") + ".");
    if (!model) return toast.error("Bitte erst ein Modell waehlen.");
    setBusy(true);
    setError(null);
    try {
      const built = await prepareScene({ data: { model, resolution: state.resolution, extras: state.extras, compact: compactOverride, sourceIsResult: base[0]?.kind === "result", faceMask: faceMaskOn, ...selection, ...ids, features } });
      if (built.limit) setLimit(built.limit);
      if (built.resolution && built.resolution !== state.resolution) {
        setState((current) => ({ ...current, resolution: built.resolution }));
      }
      if (built.error) return setError(built);
      setPromptEn(built.prompt_en);
      setPromptDe(built.prompt_de);
      // Das eigene Format schlaegt das des Winkels.
      setAspect(format || built.aspect_ratio);
      setCost(built.cost_estimate);
      setCredits(built.credits_estimate);
      setCreditsAttempts(built.credits_attempts ?? null);
      setBuiltWarnings(built.warnings ?? []);
      setTrimmed(built.dropped_roles ?? []);
      // W4: ein ungesendeter Prompt wird beim Wechsel abgefragt.
      markPending(true);
    } catch {
      setError({ status: 0, error: "Prompt bauen hat nicht geklappt." });
    } finally {
      setBusy(false);
    }
  };

  // Section 7: the 409 offers this button, and the assembly restarts in short mode.
  const autoTrim = () => {
    setState((current) => ({ ...current, compact: true }));
    build(true);
  };

  // Ein zweiter Anlauf darf ein anderes Modell nehmen, ohne auf die Auswahl zu warten.
  const send = async (modelOverride) => {
    if (background) return sendBackground();
    if (lock.current) return;
    const usedModel = modelOverride ?? model;
    if (!scene) return toast.error("Bitte erst eine Szene waehlen.");
    if (missing.length) return toast.error("Es fehlt noch: " + missing.join(", ") + ".");
    if (!base[0]) return toast.error("Bitte erst ein Basisbild waehlen.");
    if (!usedModel) return toast.error("Bitte erst ein Modell waehlen.");
    if (!promptEn.trim()) return toast.error("Bitte erst den Prompt bauen.");
    if (promptEn.length > hardChars) return toast.error("Der Prompt ist zu lang (" + promptEn.length + " Zeichen, erlaubt " + hardChars + ").");
    // Block 10: fehlt der Identitaetsblock, wird er vorangestellt.
    let prompt = promptEn.trim();
    // Das Format steht vorn im Text, damit das Modell die Flaeche richtig fuellt.
    const formatText = FORMAT_TEXT[aspect] ?? "";
    if (formatText && !prompt.startsWith(formatText)) prompt = formatText + ". " + prompt;
    if (RAW_PROMPT) {
      // Eigener Text: nichts einsetzen, nichts pruefen.
    } else if (!new RegExp(IDENTITY_MARKER, "i").test(prompt)) {
      prompt = BLOCKS.identityCompact.en + " " + prompt;
      setPromptEn(prompt);
      toast("Der Identitaetsblock fehlte und wurde eingesetzt.");
    }
    // Physik: Koerperteile und Handlungen muessen zur gewaehlten Position passen.
    // Was kollidiert, wird sofort blockiert, bevor eine Anfrage rausgeht.
    const physics = RAW_PROMPT ? { blocked: false, problems: [] } : physicsCheck({ selection, scene, prompt });
    if (physics.blocked) {
      setError({ status: 0, error: physics.problems.join(" "), problems: physics.problems });
      return;
    }
    if (runs >= 5 && !confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    lock.current = true;
    setBusy(true);
    setError(null);
    // Vor dem Absenden pruefen: der gebaute Prompt wird notfalls verbessert.
    // Die gewaehlte Einfuehrung ist ein Fakt und darf nicht umgeschrieben werden.
    const contact = selection.penState ? penContactOf(selection.penState, { anal: scene?.group === "anal" }) : null;
    const checked = RAW_PROMPT ? { prompt, problems: [] } : await checkBeforeSend({
      model: usedModel, prompt, aspect, maxChars: hardChars,
      facts: contact ? [contact.en] : [],
    });
    if (checked.problems.length) toast(checked.problems[0]);
    if (checked.prompt !== prompt) {
      prompt = checked.prompt;
      setPromptEn(prompt);
    }
    // Das Format steht als Verbot hinter den neun festen Fehlerbildern.
    const negFinal = mitFormatNeg(negative, FORMAT_NEG[aspect] ?? []);
    // Block 5: Detailaufnahmen brauchen eine groessere Kopfmaske.
    const mask = faceMaskOn && base[0]?.width
      ? protectHeadMask(base[0].width, base[0].height, { detail: DETAIL_CAMERAS.includes(state.cameraId) })
      : null;
    const payload = {
      model: usedModel, prompt, negative: negFinal, aspect, resolution: state.resolution, faceMask: Boolean(mask),
      ...(mask ? { mask } : {}), ...selection, ...ids,
    };
    try {
      let response = await runScene({ data: payload });
      setRuns((value) => value + 1);
      setSpent((value) => value + (response.credits_estimate ?? credits ?? 0));
      if (retryable(response)) {
        await sleep(5000);
        response = await runScene({ data: payload });
      }
      if (response.error) return setError(response);
      setDropped(response.dropped_roles ?? []);

      const { width, height } = await imageSize(response.image);
      // Ein bezahltes Bild darf nicht verloren gehen: scheitert das Speichern,
      // bleibt das Bild sichtbar und der Grund steht daneben.
      let asset = null;
      let run = null;
      try {
        asset = await uploadAsset({
          dataUrl: response.image, width, height, kind: "result",
          extra: { prompt: payload.prompt, model: usedModel, resolution: state.resolution, scene_id: scene.id, reference_ids: [base[0]?.id, ...herRefs.map((eintrag) => eintrag.id), himRef?.id].filter(Boolean) },
        });
        run = await base44.entities.Run.create({
          scene_id: scene.id, prompt_en: payload.prompt, model: usedModel, resolution: state.resolution,
          asset_id: asset.id, parent_asset_id: base[0]?.id ?? "",
          source: state.source,
          identity_asset_id: herRefs[0]?.id ?? "", identity_asset_id_him: himRef?.id ?? "",
          env_asset_id: envAsset[0]?.id ?? "",
          credits_estimate: response.credits_estimate ?? null, created_at: new Date().toISOString(),
        });
      } catch (thrown) {
        setResult({ image: response.image, width, height, credits: response.credits_estimate ?? null });
        setError(thrownError(thrown, "Das Bild ist da, aber nicht in der Bibliothek gespeichert"));
        return;
      }
      setResult({ image: response.image, assetId: asset.id, width, height, credits: response.credits_estimate ?? null });
      setRefsChanged(false);
      markPending(false);
      queryClient.invalidateQueries({ queryKey: ["assets"] });

      // Gesichts-, Koerper- und Anatomiepruefung laufen zusammen.
      const identityRef = herRefs[0]?.id;
      const envRef = envAsset[0]?.id ?? null;
      const wantFace = availability.faceCheck && Boolean(identityRef);
      const wantBody = availability.bodyCheck && Boolean(identityRef);
      const wantHim = availability.faceCheck && state.hisHeadMode === "visible" && Boolean(himRef?.id);
      // Block 3/5: die Anatomiepruefung liest dieselbe Auswahl wie der Prompt.
      const frame = himFrame(scene, selection.hisHeadMode);
      const wantAnatomy = sceneAssertions(scene, state.cameraId, { envRef: Boolean(envRef), squirt: state.squirt, toyId: state.toyId, penState: state.penState, himInFrame: frame.present, feet: state.feet }).length > 0;
      const anatomyArgs = { resultAssetId: asset.id, sceneId: scene.id, cameraId: state.cameraId, envAssetId: envRef, squirt: state.squirt, toyId: state.toyId, penState: state.penState, hisHeadMode: selection.hisHeadMode, feet: state.feet };
      const [face, body, him, anatomy] = await Promise.all([
        wantFace ? checkFace({ data: { resultAssetId: asset.id, identityAssetId: identityRef } }).catch(() => null) : null,
        wantBody ? checkBody({ data: { resultAssetId: asset.id, identityAssetId: identityRef } }).catch(() => null) : null,
        wantHim ? checkFace({ data: { resultAssetId: asset.id, identityAssetId: himRef.id } }).catch(() => null) : null,
        wantAnatomy ? checkAnatomy({ data: anatomyArgs }).catch(() => null) : null,
      ]);
      const identity = face && !face.error ? face : body && !body.error ? body : null;

      if (identity) {
        await base44.entities.ImageAsset.update(asset.id, { verdict: identity.verdict }).catch(() => {});
        await base44.entities.Run.update(run.id, { verdict: identity.verdict }).catch(() => {});
        setResult((current) => (current ? { ...current, verdict: identity.verdict, score: identity.score, verdictKind: face ? "Gesicht" : "Koerper" } : current));
      }
      if (him && !him.error) {
        const verdictKindHim = state.hisHeadMode === "visible" ? "Gesicht" : "Koerper";
        await base44.entities.Run.update(run.id, { verdict_him: him.verdict, verdictKindHim }).catch(() => {});
        // Block 1: das Badge nennt die Art der Pruefung.
        setResult((current) => (current ? { ...current, verdictHim: him.verdict, verdictKindHim } : current));
      }
      if (anatomy && !anatomy.error) {
        const repeated = repeatedFindings(previousFindings.current, anatomy.findings ?? []);
        previousFindings.current = anatomy.findings ?? [];
        // R88: der Hintergrund steckt als eigener Fakt in derselben Pruefung.
        const backgroundFinding = (anatomy.findings ?? []).find((finding) => finding.assertion === "background_matches_env_ref");
        const verdictBackground = backgroundFinding ? (backgroundFinding.result === "ok" ? "ok" : "fail") : "none";
        await base44.entities.Run.update(run.id, {
          verdict_anatomy: anatomy.verdict_anatomy, findings: anatomy.findings, verdict_background: verdictBackground,
        }).catch(() => {});
        setResult((current) => (current ? { ...current, verdictAnatomy: anatomy.verdict_anatomy, findings: anatomy.findings, verdictBackground } : current));
        setRepeatHint(repeated);
        // R120: zwei Fehlschlaege machen die Szene dauerhaft risikoreich.
        if (anatomy.verdict_anatomy === "fail") setFails((current) => ({ ...current, [scene.id]: countFail(scene.id) }));
      }
    } catch (thrown) {
      setError(thrownError(thrown, "Der Lauf hat nicht geklappt"));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  const fluidPass = async () => {
    if (!result || busy) return;
    setBusy(true);
    setError(null);
    try {
      const prompt = scene?.fluid === "semen"
        ? "a small amount of semen, thin, slightly milky and translucent, irregular strands and small clumps, slowly running, partly absorbed, thin, natural"
        : "out of her urethra between the labia, thin and water-like, moderate amount, while she comes, thin, natural";
      const response = await editImage({
        data: { model: model || DEFAULT_EDIT_MODEL, prompt, base: result.image, mask: fluidMask(result.width, result.height), references: [], aspect: "auto", resolution: "2K" },
      });
      if (response.error) return setError(response);
      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({ dataUrl: response.image, width, height, kind: "result", extra: { prompt, model: model || DEFAULT_EDIT_MODEL, resolution: "2K", scene_id: scene?.id } });
      await base44.entities.Run.create({
        scene_id: scene?.id ?? "", prompt_en: prompt, model: model || DEFAULT_EDIT_MODEL, resolution: "2K",
        asset_id: asset.id, parent_asset_id: result.assetId ?? "", created_at: new Date().toISOString(),
      });
      setResult({ image: response.image, assetId: asset.id, width, height });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
    } catch {
      setError({ status: 0, error: "Fluessigkeit nachsetzen hat nicht geklappt." });
    } finally {
      setBusy(false);
    }
  };

  const faceRedraw = async () => {
    const identityRef = herRefs[0];
    if (!result || busy || !identityRef) return;
    setBusy(true);
    setError(null);
    try {
      const reference = await assetForEditor(identityRef);
      const response = await editImage({
        data: {
          model: "firered-image-edit",
          prompt: "face identical to reference, keep the photo look, do not change hair",
          base: result.image, mask: headMask(result.width, result.height), references: [reference.dataUrl],
          aspect: "auto", resolution: "1K",
        },
      });
      if (response.error) return setError(response);
      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({ dataUrl: response.image, width, height, kind: "result", extra: { prompt: "face redraw", model: "firered-image-edit", resolution: "1K", scene_id: scene?.id } });
      setResult({ image: response.image, assetId: asset.id, width, height });
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      const verdict = await checkFace({ data: { resultAssetId: asset.id, identityAssetId: identityRef.id } }).catch(() => null);
      if (verdict && !verdict.error) {
        await base44.entities.ImageAsset.update(asset.id, { verdict: verdict.verdict }).catch(() => {});
        setResult((current) => (current ? { ...current, verdict: verdict.verdict, score: verdict.score } : current));
      }
    } catch {
      setError({ status: 0, error: "Gesicht nachziehen hat nicht geklappt." });
    } finally {
      setBusy(false);
    }
  };

  // R86: mask on the spot, correction only, everything else untouched.
  const fixPass = async () => {
    if (!result || busy) return;
    const failed = (result.findings ?? []).filter((finding) => finding.result === "fail");
    if (!failed.length) return;
    setBusy(true);
    setError(null);
    try {
      const prompt = "fix only this: " + failed.map((finding) => finding.assertion.replaceAll("_", " ")).join(", ") + "; keep everything else unchanged";
      const usedModel = model || DEFAULT_EDIT_MODEL;
      // R71: der Fix-Pass uebergibt die Identitaetsreferenz als echtes Eingabebild.
      const reference = herRefs[0] ? await assetForEditor(herRefs[0]) : null;
      // Die Maske deckt nur die Fluessigkeit ab: betrifft der Fehler etwas anderes,
      // darf sie nicht im Weg stehen.
      const fluidIssue = failed.some((finding) => /fluid|semen|squirt|urethra|vulva/i.test(finding.assertion));
      const response = await editImage({
        data: {
          model: usedModel, prompt, base: result.image,
          ...(fluidIssue ? { mask: fluidMask(result.width, result.height) } : {}),
          references: reference ? [reference.dataUrl] : [], aspect: "auto", resolution: "2K",
        },
      });
      if (response.error) return setError(response);
      const { width, height } = await imageSize(response.image);
      const asset = await uploadAsset({ dataUrl: response.image, width, height, kind: "result", extra: { prompt, model: usedModel, resolution: "2K", scene_id: scene?.id } });
      const run = await base44.entities.Run.create({
        scene_id: scene?.id ?? "", prompt_en: prompt, model: usedModel, resolution: "2K",
        asset_id: asset.id, parent_asset_id: result.assetId ?? "", created_at: new Date().toISOString(),
      });
      setResult({ image: response.image, assetId: asset.id, width, height });
      queryClient.invalidateQueries({ queryKey: ["assets"] });

      const anatomy = await checkAnatomy({ data: { resultAssetId: asset.id, sceneId: scene.id, cameraId: state.cameraId, envAssetId: envAsset[0]?.id ?? null, squirt: state.squirt, toyId: state.toyId, penState: state.penState, hisHeadMode: selection.hisHeadMode, feet: state.feet } }).catch(() => null);
      if (anatomy && !anatomy.error) {
        const repeated = repeatedFindings(previousFindings.current, anatomy.findings ?? []);
        previousFindings.current = anatomy.findings ?? [];
        await base44.entities.Run.update(run.id, { verdict_anatomy: anatomy.verdict_anatomy, findings: anatomy.findings }).catch(() => {});
        setResult((current) => (current ? { ...current, verdictAnatomy: anatomy.verdict_anatomy, findings: anatomy.findings } : current));
        setRepeatHint(repeated);
      }
    } catch {
      setError({ status: 0, error: "Nachbessern hat nicht geklappt." });
    } finally {
      setBusy(false);
    }
  };

  const useAsBase = async () => {
    if (!result?.assetId) return;
    if (result.verdictAnatomy === "fail" && !window.confirm("Die Anatomiepruefung ist fehlgeschlagen. Trotzdem als Referenz verwenden?")) return;
    const asset = await base44.entities.ImageAsset.get(result.assetId).catch(() => null);
    if (!asset) return;
    setBase([await assetForEditor(asset)]);
    toast.success("Ergebnis ist jetzt das Basisbild.");
  };

  const savePreset = async () => {
    if (!scene) return toast.error("Bitte erst eine Szene waehlen.");
    const camera = CAMERAS.find((entry) => entry.id === state.cameraId);
    try {
      await base44.entities.ScenePreset.create({
        name: scene.label_de + (camera ? " - " + camera.label : ""),
        scene_id: scene.id, pen_state: state.penState || "", toy_id: state.toyId || "", toy_state: state.toyState || "",
        toy_holder: state.holderId || "", env_id: state.envId, env_asset_id: envAsset[0]?.id ?? "",
        outfit_id: state.outfit, outfit_color: state.outfitColor,
        mode: state.mode, his_head_mode: state.hisHeadMode || (scene.with_man ? "anonymous" : "off"),
        source: state.source, squirt: state.squirt || "off",
        camera_id: state.cameraId, light_id: state.lightId || "", fluid_amount: state.amount || "",
        model: model || "", resolution: state.resolution, extras: state.extras, usage_count: 0,
      });
      queryClient.invalidateQueries({ queryKey: ["scene-presets"] });
      toast.success("Preset gespeichert.");
    } catch {
      toast.error("Preset speichern hat nicht geklappt.");
    }
  };

  const loadPreset = async (preset) => {
    const next = {
      ...state,
      sceneId: preset.scene_id ?? state.sceneId,
      cameraId: preset.camera_id ?? state.cameraId,
      envId: preset.env_id ?? state.envId,
      lightId: preset.light_id || state.lightId,
      toyId: preset.toy_id ?? "",
      toyState: preset.toy_state || state.toyState,
      holderId: preset.toy_holder || "she",
      penState: preset.pen_state || state.penState,
      amount: preset.fluid_amount || state.amount,
      outfit: preset.outfit_id || state.outfit,
      outfitColor: preset.outfit_color || state.outfitColor,
      // Block 3: alte Presets wandern auf "Du im Bild", ohne Wahl entscheidet die Szene.
      hisHeadMode: preset.his_head_mode === "visible" || preset.him_visible
        ? "visible"
        : preset.his_head_mode === "anonymous" ? "anonymous" : "",
      source: preset.source ?? state.source,
      squirt: preset.squirt ?? "off",
      resolution: preset.resolution || "1K",
      extras: preset.extras ?? "",
    };
    // Jede Aenderung, die die Regeln erzwingen, wird gemeldet.
    const presetScene = scenes.find((entry) => entry.id === next.sceneId) ?? null;
    const { selection: resolved, changes } = resolveSelection({ scene: presetScene, scenes, selection: next, hasHimSet });
    setState((current) => ({ ...current, ...resolved }));
    changes.forEach((change) => toast(change.reason));
    if (preset.model) setModel(preset.model);
    if (preset.env_asset_id) {
      const asset = await base44.entities.ImageAsset.get(preset.env_asset_id).catch(() => null);
      if (asset) setEnvAsset([await assetForEditor(asset)]);
      else toast("Das Umfeldbild des Presets gibt es nicht mehr.");
    } else {
      toast("Preset ohne Umfeldbild: das Textumfeld tritt an seine Stelle.");
    }
    await base44.entities.ScenePreset.update(preset.id, { usage_count: (preset.usage_count ?? 0) + 1 }).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ["scene-presets"] });
    toast.success("Preset geladen.");
  };

  const writeExtras = async () => {
    if (!base[0]) return toast.error("Bitte erst ein Basisbild waehlen.");
    setBusy(true);
    try {
      const suggestion = await writeEditPrompt({
        data: { targetModel: model || DEFAULT_EDIT_MODEL, text: state.extras, assetId: base[0].id, mode: "extras" },
      });
      if (suggestion.error) return toast.error(suggestion.error);
      setState((current) => ({ ...current, extras: suggestion.text }));
      toast.success("Vorschlag im Extras-Feld.");
    } catch {
      toast.error("Der Prompt-Schreiber hat nicht geantwortet.");
    } finally {
      setBusy(false);
    }
  };

  // Ihre Referenzfotos bleiben verankert: jede Aenderung wandert in die
  // Referenzliste und wird beim naechsten Oeffnen wieder gesetzt. Der Ordner
  // bleibt, wie er ist.
  async function anchorHerRefs(refs) {
    const assetIds = refs.map((asset) => asset.id);
    try {
      if (defaultSet) await base44.entities.IdentitySet.update(defaultSet.id, { ref_ids: assetIds, is_default: true });
      else if (assetIds.length) await base44.entities.IdentitySet.create({ name: "Sie", kind: "her", asset_ids: assetIds, ref_ids: assetIds, is_default: true });
      queryClient.invalidateQueries({ queryKey: ["identity-sets"] });
    } catch {
      toast.error("Die Referenzen konnten nicht verankert werden.");
    }
  }

  // Die Du-Referenz bleibt verankert: Ganzkoerper und Gesicht landen in der
  // Referenzliste und werden beim naechsten Oeffnen wieder gesetzt.
  const anchorHimRef = async (asset, face) => {
    // Zwei feste Plaetze: Ganzkoerper bleibt Ganzkoerper, Gesicht bleibt Gesicht.
    const assetIds = [asset?.id ?? "", face?.id ?? ""];
    try {
      if (himSet) await base44.entities.IdentitySet.update(himSet.id, { ref_ids: assetIds, is_default: true });
      else if (assetIds.some(Boolean)) await base44.entities.IdentitySet.create({ name: "Du", kind: "him", asset_ids: assetIds.filter(Boolean), ref_ids: assetIds, is_default: true });
      queryClient.invalidateQueries({ queryKey: ["identity-sets"] });
    } catch {
      toast.error("Die Du-Referenz konnte nicht gespeichert werden.");
    }
  };

  // Ein Name setzt die Referenzfotos seines Sets ein und macht es zum Standard.
  const applyIdentityName = async (kind, name) => {
    const wanted = String(name ?? "").trim().toLowerCase();
    const pool = kind === "her" ? herSets : himSets;
    const set = pool.find((row) => String(row.name ?? "").trim().toLowerCase() === wanted);
    if (!set) {
      return toast.error('Kein Referenz-Set mit dem Namen "' + String(name).trim() + '". Erst unter Referenzen anlegen.');
    }
    const assets = (await Promise.all(refIdsOf(set).map((id) => base44.entities.ImageAsset.get(id).catch(() => null))))
      .filter(Boolean);
    if (!assets.length) return toast.error('Im Set "' + set.name + '" ist kein Referenzfoto markiert.');
    if (kind === "her") setHerRefs(assets.slice(0, 3));
    else {
      setHimRef(assets[0] ?? null);
      setHimFaceRef(assets[1] ?? null);
    }
    // Das Basisbild ist das Ganzkoerperfoto derselben Person.
    const full = assets.find((asset) => (asset.coverage ?? []).includes("full")) ?? assets[0];
    const source = full ? await assetForEditor(full).catch(() => null) : null;
    if (source) setBase([source]);
    try {
      await Promise.all(pool
        .filter((row) => row.id !== set.id && row.is_default)
        .map((row) => base44.entities.IdentitySet.update(row.id, { is_default: false })));
      await base44.entities.IdentitySet.update(set.id, { is_default: true });
      queryClient.invalidateQueries({ queryKey: ["identity-sets"] });
    } catch {
      // Die Auswahl gilt auch ohne Verankerung.
    }
    toast.success("Referenzen von " + set.name + " eingesetzt" + (source ? ", Basisbild gesetzt" : "") + ".");
  };

  const swapRef = (row, asset) => {
    if (busy) return toast("Ein Lauf ist gesperrt. Bitte warten.");
    if (!["upload", "result"].includes(asset.kind)) return toast.error("Umfeld- und Spielzeugbilder sind nicht als Referenz waehlbar.");
    if (base[0]?.hash && asset.hash && base[0].hash === asset.hash) toast("Das ist dasselbe Bild wie das Basisbild.");
    if (asset.kind === "upload" && Math.min(asset.width ?? 0, asset.height ?? 0) < 700) toast("Die Referenz ist klein, das Gesicht wird unscharf.");
    if (asset.kind === "result") toast("Ergebnisbild als Referenz: Drift moeglich, besser das Original nehmen.");
    if (row === "her") {
      setHerRefs((current) => (current.some((entry) => entry.id === asset.id) ? current : [...current, asset].slice(0, 3)));
    } else if (row === "himFace") {
      setHimFaceRef(asset);
      anchorHimRef(himRef, asset);
    } else {
      setHimRef(asset);
      anchorHimRef(asset, himFaceRef);
    }
    setRecentIds(rememberRef(asset.id));
    if (result) setRefsChanged(true);
  };

  const removeRef = (id) => {
    if (busy) return toast("Ein Lauf ist gesperrt. Bitte warten.");
    if (id === "him") {
      setHimRef(null);
      anchorHimRef(null, himFaceRef);
    } else if (id === "himFace") {
      setHimFaceRef(null);
      anchorHimRef(himRef, null);
    } else {
      // Bewusst entfernt: auch die Verankerung wird leer, sonst kaeme das Bild zurueck.
      const next = herRefs.filter((entry) => entry.id !== id);
      setHerRefs(next);
      if (!next.length) anchorHerRefs([]);
    }
    if (result) setRefsChanged(true);
  };

  // Der Ausschnitt haengt an Quelle, Szene und Kopfmodus: was wegfaellt, wird benannt.
  const cameraEntry = CAMERAS.find((entry) => entry.id === state.cameraId) ?? null;
  const cameraHidden = CAMERAS.filter((entry) => availability.hidden.camera[entry.id]);
  const cameraHint = [
    cameraEntry ? "Gewaehlt: " + cameraEntry.de + "." : "Bitte eine Perspektive waehlen.",
    cameraHidden.length
      ? "Faellt weg: " + cameraHidden.map((entry) => entry.label).join(", ") + ". Quelle, Szene oder Kopfmodus lassen sie nicht zu."
      : "",
  ].filter(Boolean).join(" ");

  // Q9-Q12: Ampel, Bedarf und Sperre aus der Abdeckung der Referenzen.
  const plan = referencePlan({
    scene, mode: state.mode, himIdentified: hasHimSet && state.hisHeadMode === "visible",
    baseUsable: baseInfo?.usable !== false, baseFrontal: baseInfo?.frontal !== false, refs: herRefs,
  });

  // Ohne Spielzeug keine Unterauswahl: "Kein Spielzeug" ist der Ausstieg.
  const toyOptions = [{ id: "", label: "Kein Spielzeug" }, ...TOYS];
  const toyForcedHere = Boolean(scene?.toy_forced_id || scene?.toy_forced);
  const toyHidden = { ...availability.hidden.toy, ...(toyForcedHere ? { "": "Diese Szene braucht das Spielzeug." } : {}) };

  // Bei 0 anfangen: gesendet wird erst, wenn die Entscheidungen stehen.
  const missing = background
    ? [...(base[0] ? [] : ["Basisbild"]), ...(envAsset[0] ? [] : ["Umfeldbild"])]
    : [
      ...(base[0] ? [] : ["Basisbild"]),
      ...(scene ? [] : ["Szene"]),
      ...(!scene || state.source ? [] : ["Quelle"]),
      ...(!scene || state.cameraId ? [] : ["Ausschnitt"]),
      ...(!scene || state.envId || envAsset[0] ? [] : ["Umfeld"]),
      ...(!scene || state.lightId ? [] : ["Licht"]),
      ...(!scene || state.outfit ? [] : ["Aussehen"]),
      ...(!scene || !availability.show.pen || state.penState ? [] : ["Einfuehrung"]),
      ...(!scene || !availability.show.toyState || !state.toyId || state.toyState ? [] : ["Einfuehrung Spielzeug"]),
      ...(!scene || !availability.show.amount || state.amount ? [] : ["Menge"]),
    ];

  // Dieselbe Bildliste wie bei den Prompts: was abgewaehlt ist, reist nicht mit.
  const thumb = (asset) => (asset.thumbnail_url || asset.file_url ? { file_uri: asset.thumbnail_url || asset.file_url } : undefined);
  const sceneImages = [
    base[0] ? { key: base[0].id ?? "base", label: "Basisbild", required: true, locked: true, src: base[0].preview ?? base[0].dataUrl } : null,
    ...herRefs.map((asset, index) => ({ key: asset.id, label: "Sie " + (index + 1), required: index < Math.max(1, plan.need), image: thumb(asset) })),
    himRef ? { key: himRef.id, label: "Du", required: true, image: thumb(himRef) } : null,
    himFaceRef ? { key: himFaceRef.id, label: "Du Gesicht", required: state.hisHeadMode === "visible", image: thumb(himFaceRef) } : null,
    envAsset[0] ? { key: "env", label: "Umfeld", required: true, locked: background, src: envAsset[0].preview ?? envAsset[0].dataUrl } : null,
    toyAsset[0] && state.toyId ? { key: "toy", label: "Spielzeug", required: true, src: toyAsset[0].preview ?? toyAsset[0].dataUrl } : null,
    poseAsset[0] ? { key: "pose", label: "Pose", required: true, src: poseAsset[0].preview ?? poseAsset[0].dataUrl } : null,
  ].filter(Boolean);
  const imageHint = !background && herRefs.length < plan.need
    ? plan.need + " Referenzen sind fuer diese Szene Pflicht."
    : "";
  const toggleImage = (key) => setExcluded((current) => (current.includes(key) ? current.filter((entry) => entry !== key) : [...current, key]));

  // Was nicht Pflicht ist, ist zu Beginn nicht aktiv: jedes weitere Bild kostet zusaetzlich.
  const knownImages = useRef(new Map());
  const imageSignature = sceneImages.map((item) => item.key + ":" + (item.required ? 1 : 0)).join(",");
  useEffect(() => {
    const add = [];
    const drop = [];
    sceneImages.forEach((item) => {
      const before = knownImages.current.get(item.key);
      // Neu im Lauf: nur Pflicht ist aktiv.
      if (before === undefined && !item.required) add.push(item.key);
      // Wird ein Bild Pflicht, ist es wieder aktiv.
      if (before === false && item.required) drop.push(item.key);
      knownImages.current.set(item.key, item.required);
    });
    if (!add.length && !drop.length) return;
    setExcluded((current) => [...new Set([...current.filter((key) => !drop.includes(key)), ...add])]);
  }, [imageSignature]);

  const takeAsset = async (record) => {
    const row = picking;
    setPicking(null);
    if (row === "her" || row === "him" || row === "himFace") return swapRef(row, record);
    const source = await assetForEditor(record);
    if (row === "base") setBase([source]);
    if (row === "env") setEnvAsset([source]);
    if (row === "toy") setToyAsset([source]);
    if (row === "pose") setPoseAsset([source]);
  };

  const hashClash = herRefs.some((asset) => Boolean(base[0]?.hash) && asset.hash === base[0].hash);
  const hardChars = Math.floor(limit * 0.9);
  const hardFail = (result?.findings ?? []).some((finding) => finding.result === "fail" && finding.severity === "hart");
  const baseArea = (base[0]?.width ?? 0) * (base[0]?.height ?? 0);
  const baseRatio = base[0]?.width && base[0]?.height ? base[0].width / base[0].height : 0;
  const cameraRatio = (() => { const [w, h] = String(aspect ?? "").split(":").map(Number); return w && h ? w / h : 0; })();
  // N16: ein Umfeldbild, das dem Basisbild gleicht, aendert nichts.
  const envSame = Boolean(envAsset[0]?.hash && base[0]?.hash && envAsset[0].hash === base[0].hash);
  const backgroundWarnings = [...new Set([
    ...(envAsset[0] ? [] : ["Umfeldbild fehlt: im Hintergrundmodus sind Basisbild und Umfeldbild Pflicht."]),
    ...(envSame ? ["Das Umfeldbild ist das Basisbild: kaum Unterschied, anderes Bild waehlen."] : []),
    ...builtWarnings,
  ])];
  // Section 10: jede Warnung genau einmal.
  const sceneWarnings = [...new Set([
    ...(hashClash ? ["Basisbild und Referenz sind dasselbe Bild. Die Referenz braucht ein eigenes Foto."] : []),
    ...(scene?.with_man && !hasHimSet
      ? ['Ohne Referenz bei Du bleibt dein Gesicht aussen vor. Fuer "Gesicht sichtbar" zuerst dort ein Bild verankern.']
      : []),
    ...(plan.warn ? [plan.warn] : []),
    ...(plan.blocked ? ["Basisbild unbrauchbar: eine Gesichtsreferenz ist Pflicht, sonst bleibt das Gesicht zufaellig."] : []),
    ...(baseArea && baseArea < 16384 ? ["Das Basisbild ist zu klein: mindestens 16.384 Pixel Flaeche."] : []),
    ...(state.resolution === "4K" && baseArea && baseArea < 2000000
      ? ["Basisbild ist unter 2 Megapixel. Fuer 4K bitte erst hochskalieren."] : []),
    ...(baseRatio && cameraRatio && Math.abs(Math.log(baseRatio / cameraRatio)) > 0.2
      ? ["Das Basisbild hat ein anderes Seitenverhaeltnis als die Perspektive: es wird beschnitten."] : []),
    ...((fails[state.sceneId] ?? 0) >= 2 ? ["Diese Szene ist dauerhaft risikoreich: zwei Anatomiepruefungen sind gescheitert."] : []),
    ...(spent >= 200 ? ["In dieser Sitzung sind schon etwa " + spent + " Credits verbraucht."] : []),
    ...availability.warnings,
    ...builtWarnings,
  ])];
  const warnings = background ? backgroundWarnings : sceneWarnings;
  // N2: im Hintergrundmodus sind Fluessigkeits-Pass und Fix-Pass gesperrt.
  const canFluid = Boolean(result && availability.show.fluidPass) && !background;

  return (
    <div className="flex flex-col md:h-full md:overflow-y-auto lg:overflow-hidden">
      <div className="flex h-16 shrink-0 items-center gap-3 px-4 md:px-5">
        <h1 className="text-xl md:text-2xl">{MODE_TITLES[mode] ?? "Bildgenerierung"}</h1>
        {/* Zwei Wege: selbst zusammenstellen oder einen fertigen Prompt nehmen. */}
        {mode === "mode_scene" && (
          <div className="flex items-center gap-1 rounded-lg border p-0.5">
            <Button type="button" size="sm" variant={flow === "self" ? "secondary" : "ghost"} onClick={() => setFlow("self")}>
              Selbst generieren
            </Button>
            <Button type="button" size="sm" variant={flow === "prompt" ? "secondary" : "ghost"} onClick={() => setFlow("prompt")}>
              Aus Prompt
            </Button>
          </div>
        )}
        <span className="rounded-full bg-primary/10 px-3 py-1 text-[13px] text-primary">{mode}</span>
        {balance?.available && balance.credits < 200 && (
          <span className="rounded-full bg-destructive/10 px-3 py-1 text-[13px] text-destructive">Nur noch {balance.credits} Credits</span>
        )}
      </div>

      {/* Aus Prompt: nur Prompt und Personen, der ganze Szenenaufbau bleibt weg. */}
      {flow === "prompt" && <PromptStudio />}
      <div className={flow === "prompt" ? "hidden" : "grid min-h-0 flex-1 lg:grid-cols-[minmax(340px,2fr)_3fr] lg:divide-x"}>
        <section className="flex min-h-0 flex-col px-4 md:px-5 lg:overflow-y-auto">
          <div className="flex-1 space-y-4 pb-4">
            {/* N1: zwei Modi, Standard ist die Szene. */}
            <div className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2">
              <div>
                <p className="text-[13px]">Nur Hintergrund</p>
                <p className="text-[12px] text-muted-foreground">Person bleibt, nur der Raum wird getauscht</p>
              </div>
              <Switch
                aria-label="Nur Hintergrund"
                checked={background}
                onCheckedChange={(on) => {
                  // N7: im Hintergrundmodus steht Firered fest, es aendert nur die angewiesene Flaeche.
                  if (on) setModel("firered-image-edit");
                  setState((current) => ({ ...current, mode: on ? "mode_background" : "mode_scene" }));
                }}
              />
            </div>

            <AssetSlot label="Basisbild (Pflicht)" value={base} onChange={setBase} onPick={() => setPicking("base")} />

            {!background && (
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" size="sm" variant="ghost" disabled={busy || !base[0]} onClick={checkBase}>Basisbild pruefen</Button>
                <Button type="button" size="sm" variant="ghost" disabled={busy || !herRefs.length} onClick={checkCoverage}>Abdeckung schaetzen</Button>
                {baseInfo && (
                  <span className="text-[12px] text-muted-foreground">
                    {baseInfo.frontal ? "frontal" : "seitlich"}, {baseInfo.usable ? "scharf" : "unscharf"}
                  </span>
                )}
                {/* Q9: drei Ampeln aus der Abdeckung der Referenzen. */}
                {[["face", "Gesicht"], ["torso", "Oberkoerper"], ["lower", "Unterkoerper"]].map(([key, label]) => (
                  <span
                    key={key}
                    className={"rounded-full px-2 py-0.5 text-[11px] " + (plan.lights[key] ? "bg-green-600 text-white" : "bg-amber-500/20 text-amber-700")}
                  >
                    {label}
                  </span>
                ))}
              </div>
            )}

            {/* N4/N6: im Hintergrundmodus reisen keine Referenzen mit, der Schutz deckt die Maske ab. */}
            {!background && (
              <>
                <IdentityNameField
                  herName={herName}
                  himName={himName}
                  onHerName={setHerName}
                  onHimName={setHimName}
                  herOptions={herNames}
                  himOptions={himNames}
                  onApply={applyIdentityName}
                  disabled={busy}
                />
                <ReferenceRows
                  her={herRefs}
                  him={himRef}
                  himFace={himFaceRef}
                  recent={recent}
                  showHim
                  disabled={busy}
                  minRefs={plan.need}
                  onPick={(row) => setPicking(row)}
                  onRecent={(row, asset) => swapRef(row, asset)}
                  onRemove={removeRef}
                />
                <IdentityFeatures asset={herRefs[0]} onChanged={() => queryClient.invalidateQueries({ queryKey: ["scene-recent"] })} />

                {/* R68: Gesichtsschutz ist Standard, sobald ihr Gesicht im Bild ist. */}
                {availability.show.faceProtect && (
                  <div className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2">
                    <div>
                      <p className="text-[13px]">Gesicht schuetzen</p>
                      <p className="text-[12px] text-muted-foreground">Kopf bleibt unveraendert, mindestens 2K</p>
                    </div>
                    <Switch
                      aria-label="Gesicht schuetzen"
                      checked={state.faceProtect !== false}
                      onCheckedChange={(checked) => setState((current) => ({ ...current, faceProtect: checked }))}
                    />
                  </div>
                )}
              </>
            )}

            {/* Block 4: erst der Akt, dann alles, was daran haengt. */}
            {!background && (
              <ScenePicker
                scenes={scenes}
                value={state.sceneId}
                onChange={pickScene}
                hidden={availability.hidden.scene}
                source={state.source}
              />
            )}

            {!background && !scene && (
              <p className="text-[13px] text-muted-foreground">
                Bitte zuerst eine Szene waehlen. Danach erscheinen Quelle, Ausschnitt, Haltungen und der Rest.
              </p>
            )}

            {/* Block 1 bis 5: Quelle, Ausschnitt, du im Bild, Haltung, Fuesse. */}
            {!background && (
              <SceneSelection
                state={state}
                availability={availability}
                cameraHint={cameraHint}
                scene={scene}
                hasPoseRef={Boolean(poseAsset[0])}
                onChange={(key, value) => setState((current) => ({ ...current, [key]: value }))}
                onSource={pickSource}
              />
            )}

            {/* Format: folgt dem Winkel, ist aber ueberstimmbar. */}
            {!background && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[13px] text-muted-foreground">Format</span>
                {FORMATS.map(([wert, label]) => (
                  <Button
                    key={wert || "auto"}
                    type="button"
                    size="sm"
                    variant={format === wert ? "secondary" : "outline"}
                    onClick={() => {
                      setFormat(wert);
                      setAspect(wert || (CAMERAS.find((entry) => entry.id === state.cameraId)?.aspect ?? "9:16"));
                    }}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            )}

            {!background && hasHimSet && Boolean(himRef) && (
              <IdentityFeatures asset={himRef} onChanged={() => queryClient.invalidateQueries({ queryKey: ["scene-recent"] })} />
            )}

            {/* Aussehen, Spielzeug, Einfuehrung, Menge, Umfeld und Licht. */}
            <ActDetails
              state={state}
              onChange={(key, value) => setState((current) => ({ ...current, [key]: value }))}
              availability={availability}
              background={background}
              scene={scene}
              toyOptions={toyOptions}
              toyHidden={toyHidden}
              envAsset={envAsset}
              onEnvAsset={setEnvAsset}
              toyAsset={toyAsset}
              onToyAsset={setToyAsset}
              onPick={setPicking}
            />

            {!background && <AssetSlot label="Posereferenz (optional)" value={poseAsset} onChange={setPoseAsset} onPick={() => setPicking("pose")} />}

            {/* Dieselbe Logik wie bei den Prompts: erst die Bilder, dann Modell und Senden. */}
            <PromptImages items={sceneImages} excluded={excluded} onToggle={toggleImage} hint={imageHint} />

            <div className="grid grid-cols-2 gap-2 md:gap-3">
              <OptionSelect label="Modell (Pflicht)" value={model} onChange={setModel} options={VENICE_EDIT_MODEL_OPTIONS} placeholder="Bitte waehlen" />
              <OptionSelect label="Aufloesung" value={state.resolution} onChange={(resolution) => setState((current) => ({ ...current, resolution }))} options={RESOLUTION_TIERS} />
            </div>
            {background && (
              <p className="text-[12px] text-muted-foreground">
                Firered aendert nur die angewiesene Flaeche. Flux und Nano Banana koennen sie veraendern.
              </p>
            )}

            <ExtrasPanel
              background={background}
              value={state.extras}
              onChange={(extras) => setState((current) => ({ ...current, extras }))}
              onSuggest={writeExtras}
              busy={busy}
              noBase={!base[0]}
              onBuild={() => build()}
              onRoll={roll}
              onSavePreset={savePreset}
            />

            <ScenePromptFields
              promptEn={promptEn}
              promptDe={promptDe}
              onChangeEn={setPromptEn}
              limit={limit}
              compact={state.compact}
              onCompact={(compact) => setState((current) => ({ ...current, compact }))}
              locked={!background && !scene}
              negative={negative}
              onChangeNegative={setNegative}
            />

            {(cost != null || credits != null || trimmed.length > 0 || dropped.length > 0) && (
              <p className="text-[13px] text-muted-foreground">
                {credits != null && "Geschaetzt: etwa " + credits + " Credits"}
                {cost != null && " (" + cost.toFixed(2) + " $)"}
                {creditsAttempts != null && " - Risikoszene, 3 Anlaeufe etwa " + creditsAttempts + " Credits"}
                {trimmed.length > 0 && " - Gestrichen: " + trimmed.join(", ")}
                {dropped.length > 0 && " - Verdraengte Bildrollen: " + dropped.join(", ")}
              </p>
            )}
            <p className="text-[13px] text-muted-foreground">
              {"Laeufe in dieser Sitzung: " + runs + (spent ? " - etwa " + spent + " Credits" : "") + (balance?.available ? " - Guthaben " + balance.credits : "")}
            </p>

            {warnings.length > 0 && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-3 text-[13px]">
                {warnings.map((warning) => <p key={warning}>{warning}</p>)}
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm">
                <p className="font-medium">{errorText(error)}</p>
                {error.status && !error.error ? <p className="mt-1 text-[13px] text-muted-foreground">Status {error.status}</p> : null}
                {error.creditsRefunded === false && <p className="mt-1 text-[13px]">Hinweis: Dieser Lauf wurde trotz Fehler berechnet.</p>}
                {error.autoTrim && <Button type="button" size="sm" variant="outline" className="mt-2 mr-2" disabled={busy} onClick={autoTrim}>Automatisch kuerzen</Button>}
                {/* Bricht die Anfrage ab, hilft ein schnelleres Modell weiter. */}
                {error.interrupted && !background && model !== "seedream-v5-5-edit" && (
                  <Button
                    type="button" size="sm" variant="outline" className="mt-2 mr-2" disabled={busy}
                    onClick={() => { setModel("seedream-v5-5-edit"); send("seedream-v5-5-edit"); }}
                  >
                    Mit Seedream 5.5 senden
                  </Button>
                )}
                {retryable(error) && <Button type="button" size="sm" variant="outline" className="mt-2" disabled={busy} onClick={() => send()}>Wiederholen</Button>}
              </div>
            )}

            {!background && presets.length > 0 && (
              <div>
                <p className="mb-1.5 text-[13px] text-muted-foreground">Presets</p>
                <div className="flex flex-wrap gap-1.5">
                  {presets.map((preset) => (
                    <button key={preset.id} type="button" onClick={() => loadPreset(preset)} className="rounded-full border px-3 py-1.5 text-[13px] hover:border-primary">
                      {preset.name} - {preset.usage_count ?? 0}x
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="sticky bottom-0 border-t bg-background py-3">
            {missing.length > 0 && (
              <p className="mb-2 text-[12px] text-muted-foreground">Es fehlt noch: {missing.join(", ")}.</p>
            )}
            <Button type="button" className="h-12 w-full gap-2 text-base md:h-11 md:text-[15px]" disabled={busy || missing.length > 0 || promptEn.length > hardChars || plan.blocked || (balance?.available && credits != null && balance.credits < credits)} onClick={() => send()}>
              {busy ? <Loader2 className="animate-spin" /> : <Send />}
              {busy ? "Laeuft ..." : missing.length ? "Bitte auswaehlen" : confirming ? "Wirklich noch einen Lauf senden?" : promptEn.length > hardChars ? "Prompt zu lang" : "Senden"}
            </Button>
          </div>
        </section>

        <section className="min-h-0 px-4 pb-8 pt-4 md:px-5 lg:overflow-y-auto lg:pt-6">
          {background ? (
            <BackgroundResult result={result} busy={busy} fails={bgFails} onRetryShorter={retryShorter} onUseAsBase={useAsBase} />
          ) : (
            <SceneResult result={result} busy={busy} onFace={faceRedraw} onFluid={fluidPass} canFluid={canFluid} onUseAsBase={useAsBase} onFix={fixPass} locked={hardFail} staleRefs={refsChanged} />
          )}
          {!background && repeatHint.length > 0 && (
            <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-[13px]">
              {repeatHint.join(", ")} ist zweimal hintereinander gescheitert. Prompt oder Modell passt fuer diese Szene nicht.
            </p>
          )}
        </section>
      </div>

      {picking && (
        <AssetPickDialog
          title={picking === "her" ? "Referenz Sie" : picking === "him" ? "Referenz Du" : picking === "himFace" ? "Referenz Du (Gesicht)" : "Aus Bibliothek"}
          only={["her", "him", "himFace"].includes(picking) ? ["upload", "result"] : undefined}
          kind={picking === "env" ? "environment" : picking === "toy" ? "toy" : undefined}
          onClose={() => setPicking(null)}
          onPick={takeAsset}
        />
      )}
    </div>
  );
}