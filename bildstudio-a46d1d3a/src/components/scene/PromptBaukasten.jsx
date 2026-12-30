// src/components/scene/PromptBaukasten.jsx
import { Component, useEffect, useMemo, useState } from "react";
import { ChevronDown, ClipboardCopy, RotateCcw, Wand2 } from "lucide-react";

import {
  ART, BLOECKE, QUELLEN,
  aktionenFuer, anschnittFuer, aufnahmeFuer, bereinige, bildFuer, buildNegative,
  buildPrompt, fesselnFuer, fluessigFuer, formatFuer, gesichtFuer, gesichtSichtbar,
  haendeFuer, kamerasFuer, lageFuer, quellenFuer, toysFuer, vorschauText,
  kleidungFuer, leereWahl, lookFuer, orteFuer, posesFuer, tiefeFuer,
  uebersicht, werkzeugeFuer, winkelFuer,
} from "@/lib/promptBaukasten";
import PersonenWahl from "@/components/scene/PersonenWahl";

const SPEICHER = "baukasten_wahl_v40";

const FELDER = [
  "art", "werkzeug", "toy", "ort", "stellung", "fesseln", "haende", "quelle", "winkel",
  "kamera", "tiefe", "bild", "anschnitt", "aufnahme", "gesicht", "kleidung",
  "fluessigkeit", "licht", "zusatz",
];

const KAMERA_TEXT = {
  pov: { kurz: "aus der Hand, nach vorn", so: "Du hältst vor deinem Gesicht und siehst gerade auf sie zu. Ihr Gesicht groß, dein Körper nur unten am Rand, dein Kopf bleibt draußen." },
  pov_bauch: {
    kurz: "aus der Hand, von oben herab",
    so: "Du hältst über ihr und siehst von oben auf sie herab. Ihr Gesicht oben im Bild, nach oben gekippt, Blick zu dir. Was gerade passiert, direkt darunter. Dein Körper dunkel am unteren Rand.",
    hintenKurz: "aus der Hand, über ihren Rücken",
    hinten: "Du hältst über deiner eigenen Hüfte und siehst ihr über den Rücken nach. Ihr Rücken läuft nach oben, der Kontakt darunter, ihr Gesicht dreht sich über die Schulter zu dir.",
    schulter: "Du hältst über deiner Hüfte und siehst ihr über den Rücken nach. Sie dreht den Kopf über die Schulter zu dir, ihr Gesicht liegt oben im Bild, der Kontakt darunter.",
  },
  pov_tief: { kurz: "aus der Hand, tief nach oben", so: "Du hältst tief neben deiner Hüfte und siehst nach oben an ihr entlang. Der Kontakt unten, ihr Bauch und ihre Brüste darüber, ihr Gesicht an der oberen Kante." },
  pov_hinten: {
    kurz: "aus der Hand, von hinten",
    so: "Du hältst neben deiner Hüfte und siehst ihr auf den Rücken. Ihr Rücken und Hinterkopf laufen ins Bild, der Kontakt direkt davor.",
    schulterKurz: "aus der Hand, von hinten, sie schaut zurück",
    schulter: "Du hältst neben deiner Hüfte und siehst ihr auf den Rücken. Sie dreht den Kopf über die Schulter zur Linse, ihr Gesicht ist im Bild, der Kontakt direkt davor.",
  },
  pov_zurueck: { kurz: "aus der Hand, rückwärts über deine Hüfte", so: "Du hältst neben deiner Hüfte und filmst rückwärts an dir vorbei. Deine Hüfte und dein Oberschenkel dunkel im Vordergrund, Kontakt und ihr Gesicht direkt dahinter." },
  pov_nah: { kurz: "aus der Hand, ganz dicht", so: "Du hältst eine Handbreit vom Kontakt. Nur die Stelle und Haut drumherum, keine Gesichter." },
  macro: { kurz: "ganz nah, nur die Stelle", so: "Nur die Stelle und eine Handbreit Haut drumherum. Keine Gesichter, keine Körper." },
  cam_third: {
    kurz: "jemand filmt, seitlich versetzt",
    so: "Von der Seite auf Augenhöhe, leicht schief, wie schnell mitgefilmt. Beide im Bild, nichts gestellt.",
    hintenKurz: "jemand filmt, hinter ihr",
    hinten: "Jemand steht hinter ihr, das Handy etwas über ihrer Hüfte und sieht ihr über den Rücken nach. Kontakt und Rücken im Bild.",
    schulterKurz: "jemand filmt, hinter ihr, sie schaut zurück",
    schulter: "Jemand steht hinter ihr und sieht ihr über den Rücken nach. Sie dreht den Kopf über die Schulter zur Linse, ihr Gesicht ist im Bild, der Kontakt davor.",
  },
  cam_third_tief: {
    kurz: "jemand filmt tief, auf Kontakt und Gesicht",
    so: "Jemand hält tief unten und filmt leicht nach oben, Kontakt und ihr Gesicht gleichzeitig im Bild.",
    hintenKurz: "jemand filmt tief von hinten",
    hinten: "Jemand hält tief hinter ihr und filmt nach oben auf den Kontakt. Ihre Wangen darüber, ihr Gesicht dreht sich über die Schulter ins Bild.",
    schulter: "Jemand hält tief hinter ihr und filmt nach oben auf den Kontakt, ihr Gesicht dreht sich über die Schulter ins Bild.",
  },
  cam_third_hoch: {
    kurz: "jemand filmt von oben herab",
    so: "Jemand steht über euch und filmt von oben auf den Kontakt herab.",
    hintenKurz: "jemand filmt von oben über ihren Rücken",
    hinten: "Jemand steht über ihr und filmt ihren Rücken hinab auf den Kontakt. Ihr Rücken läuft nach oben.",
    schulter: "Jemand steht über ihr und filmt ihren Rücken hinab, sie dreht den Kopf über die Schulter ins Bild.",
  },
  cam_rueck: {
    kurz: "jemand filmt über deinen Rücken",
    so: "Jemand steht hinter dir und filmt über deinen Rücken auf sie. Dein Rücken dunkel im Vordergrund, Kontakt und ihr Gesicht dahinter.",
    hintenKurz: "jemand filmt über deinen Rücken, sie schaut zurück",
    hinten: "Jemand steht hinter dir und filmt über deinen Rücken hinab. Sie dreht den Kopf über die Schulter ins Bild.",
    schulter: "Jemand steht hinter dir und filmt über deinen Rücken hinab, sie dreht den Kopf über die Schulter ins Bild.",
    rimKurz: "jemand filmt über ihre Schulter",
    rim: "Jemand steht hinter ihr und filmt ihr über die Schulter. Ihr Kopf unten, ihre Hände und was sie tun im Bild, seine Hüfte dahinter.",
  },
  fern: { kurz: "Handy steht, frontal versetzt", so: "Handy steht irgendwo angelehnt, niemand hält es. Ganze Szene, beide vollständig im Bild." },
  fern_seitlich: { kurz: "Handy steht, seitlich", so: "Handy steht seitlich angelehnt, niemand hält es. Ganze Szene von der Seite, beide vollständig im Bild." },
};

const KAMERA_REIHE = [
  "pov", "pov_bauch", "pov_tief", "pov_hinten", "pov_zurueck", "pov_nah", "macro",
  "cam_third", "cam_third_tief", "cam_third_hoch", "cam_rueck", "fern", "fern_seitlich",
];

const MOTIV_FEST = {
  trocken: "schaft", vag: "schaft", reiten: "schaft", doggy: "schaft", anal: "schaft",
  stehen_bett: "schaft", tragen: "schaft", hand: "schaft", fuss: "schaft",
  brueste: "schaft", schenkel: "schaft", doppelt: "schaft", oral: "mund",
  sechzig_neun: "mund", lecken: "zunge", fingern: "finger", show: "finger",
  dildo: "toy", solo: "toy", zwei_maenner: "schaft",
};

const GRAU = "#a3a3a3";
const DUNKEL = "#525252";
const TINTE = "#171717";
const BLASS = "#e0e0e0";

class Schutz extends Component {
  constructor(props) {
    super(props);
    this.state = { fehler: false };
  }

  static getDerivedStateFromError() {
    return { fehler: true };
  }

  render() {
    if (this.state.fehler) return <div className="h-24 w-full" />;
    return this.props.children;
  }
}

function Leinwand({ children, gross }) {
  return (
    <svg viewBox="0 0 100 140" className={gross ? "h-full w-full" : "h-24 w-full"}>
      <rect x="4" y="4" width="92" height="132" rx="3" fill="#f5f5f5" stroke="#d4d4d4" />
      {children}
    </svg>
  );
}

function Motiv({ motiv }) {
  if (motiv === "schaft") {
    return (
      <>
        <line x1="4" y1="74" x2="44" y2="66" stroke={DUNKEL} strokeWidth="4" />
        <circle cx="43" cy="66" r="5" fill="none" stroke={DUNKEL} strokeWidth="2" />
      </>
    );
  }
  if (motiv === "zunge") {
    return (
      <>
        <circle cx="50" cy="78" r="7" fill={DUNKEL} />
        <line x1="50" y1="72" x2="50" y2="66" stroke={GRAU} strokeWidth="3" />
      </>
    );
  }
  if (motiv === "finger") {
    return (
      <>
        <line x1="42" y1="88" x2="49" y2="68" stroke={DUNKEL} strokeWidth="3" />
        <line x1="47" y1="88" x2="51" y2="68" stroke={DUNKEL} strokeWidth="3" />
      </>
    );
  }
  if (motiv === "toy") {
    return (
      <>
        <line x1="50" y1="96" x2="50" y2="72" stroke={DUNKEL} strokeWidth="5" />
        <circle cx="50" cy="70" r="4" fill={DUNKEL} />
      </>
    );
  }
  if (motiv === "mund") {
    return (
      <>
        <ellipse cx="50" cy="72" rx="9" ry="5" fill={DUNKEL} />
        <line x1="50" y1="96" x2="50" y2="76" stroke={DUNKEL} strokeWidth="5" />
      </>
    );
  }
  return null;
}

function RimBild({ motiv, gross }) {
  return (
    <Leinwand gross={gross}>
      <rect x="4" y="20" width="10" height="15" rx="2" fill={TINTE} />
      <line x1="16" y1="28" x2="40" y2="48" stroke={TINTE} strokeWidth="1.5" strokeDasharray="4 3" />
      <path d="M45 52 l-9 1 l4 -8 z" fill={TINTE} />
      <rect x="34" y="4" width="46" height="44" rx="18" fill={DUNKEL} />
      <ellipse cx="58" cy="40" rx="9" ry="7" fill={TINTE} />
      <ellipse cx="40" cy="106" rx="16" ry="18" fill={GRAU} />
      <ellipse cx="46" cy="102" rx="2.4" ry="1.6" fill={DUNKEL} />
      <ellipse cx="46" cy="110" rx="3" ry="2" fill={DUNKEL} />
      <line x1="40" y1="86" x2="52" y2="58" stroke={GRAU} strokeWidth="5" />
      <line x1="58" y1="88" x2="62" y2="56" stroke={GRAU} strokeWidth="5" />
      <Motiv motiv={motiv} />
    </Leinwand>
  );
}

function HintenBild({ id, motiv, gross }) {
  const hand = id === "pov_bauch";
  return (
    <Leinwand gross={gross}>
      {hand ? (
        <>
          <rect x="40" y="0" width="20" height="10" rx="2" fill={TINTE} />
          <rect x="44" y="8" width="12" height="16" rx="4" fill={DUNKEL} />
        </>
      ) : (
        <>
          <rect x="1" y="0" width="10" height="16" rx="2" fill={TINTE} />
          <line x1="13" y1="9" x2="34" y2="22" stroke={TINTE} strokeWidth="1.5" strokeDasharray="4 3" />
          <path d="M39 24 l-9 1 l4 -8 z" fill={TINTE} />
        </>
      )}
      <path d="M36 118 q14 -22 14 -52 q0 -18 -10 -26 q10 -6 20 0 q10 8 10 26 q0 30 14 52 z" fill={GRAU} />
      <ellipse cx="50" cy="42" rx="11" ry="12" fill={GRAU} transform="rotate(18 50 42)" />
      <ellipse cx="54" cy="40" rx="2" ry="1.4" fill={DUNKEL} />
      <ellipse cx="54" cy="46" rx="2.5" ry="1.6" fill={DUNKEL} />
      <ellipse cx="50" cy="82" rx="7" ry="6" fill={DUNKEL} />
      <Motiv motiv={motiv} />
      <rect x="42" y="118" width="9" height="22" rx="4" fill={DUNKEL} transform="rotate(-12 46 128)" />
    </Leinwand>
  );
}

function ZurueckBild({ motiv, gross }) {
  return (
    <Leinwand gross={gross}>
      <rect x="2" y="30" width="10" height="16" rx="2" fill={TINTE} />
      <line x1="14" y1="40" x2="40" y2="72" stroke={TINTE} strokeWidth="1.5" strokeDasharray="4 3" />
      <path d="M45 78 l-9 -2 l5 -7 z" fill={TINTE} />
      <path d="M4 140 q10 -54 34 -54 q22 0 26 30 l-4 24 z" fill={DUNKEL} />
      <ellipse cx="62" cy="44" rx="13" ry="15" fill={GRAU} />
      <ellipse cx="58" cy="42" rx="2.2" ry="1.6" fill={DUNKEL} />
      <ellipse cx="66" cy="42" rx="2.2" ry="1.6" fill={DUNKEL} />
      <ellipse cx="62" cy="52" rx="3" ry="2" fill={DUNKEL} />
      <rect x="52" y="58" width="24" height="34" rx="11" fill={GRAU} />
      <ellipse cx="64" cy="94" rx="9" ry="7" fill={DUNKEL} />
      <Motiv motiv={motiv} />
    </Leinwand>
  );
}

function KameraBild({ id, motiv, lage, gross }) {
  if (lage === "rim") return <RimBild motiv={motiv} gross={gross} />;
  if (lage === "hinten" || lage === "schulter") return <HintenBild id={id} motiv={motiv} gross={gross} />;
  if (id === "pov_hinten") return <HintenBild id="pov_hinten" motiv={motiv} gross={gross} />;
  if (id === "pov_zurueck") return <ZurueckBild motiv={motiv} gross={gross} />;

  if (id === "pov") {
    return (
      <Leinwand gross={gross}>
        <ellipse cx="50" cy="58" rx="16" ry="19" fill={GRAU} />
        <rect x="26" y="78" width="48" height="42" rx="14" fill={GRAU} />
        <rect x="4" y="122" width="92" height="14" fill={DUNKEL} />
        <rect x="44" y="112" width="12" height="20" rx="2" fill={TINTE} />
        <line x1="50" y1="110" x2="50" y2="46" stroke={TINTE} strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M50 40 l4 8 h-8 z" fill={TINTE} />
      </Leinwand>
    );
  }

  if (id === "pov_bauch") {
    return (
      <Leinwand gross={gross}>
        <rect x="44" y="0" width="12" height="12" rx="2" fill={TINTE} />
        <line x1="50" y1="14" x2="50" y2="44" stroke={TINTE} strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M50 50 l4 -8 h-8 z" fill={TINTE} />
        <ellipse cx="50" cy="26" rx="15" ry="17" fill={GRAU} transform="rotate(-14 50 26)" />
        <rect x="33" y="44" width="34" height="46" rx="12" fill={GRAU} />
        <rect x="30" y="118" width="40" height="18" rx="9" fill={DUNKEL} />
        <circle cx="50" cy="66" r="5" fill={DUNKEL} />
        <Motiv motiv={motiv} />
      </Leinwand>
    );
  }

  if (id === "macro") {
    return (
      <Leinwand gross={gross}>
        <rect x="44" y="0" width="12" height="12" rx="2" fill={TINTE} />
        <circle cx="50" cy="74" r="32" fill="#e8e8e8" stroke={GRAU} />
        <circle cx="50" cy="74" r="13" fill="none" stroke={DUNKEL} strokeWidth="2" />
        <line x1="18" y1="58" x2="40" y2="68" stroke={DUNKEL} strokeWidth="4" />
        <line x1="82" y1="90" x2="60" y2="80" stroke={DUNKEL} strokeWidth="4" />
      </Leinwand>
    );
  }

  if (id === "cam_third") {
    return (
      <Leinwand gross={gross}>
        <rect x="1" y="56" width="9" height="17" rx="2" fill={TINTE} />
        <line x1="12" y1="64" x2="28" y2="64" stroke={TINTE} strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M33 64 l-8 4 v-8 z" fill={TINTE} />
        <ellipse cx="44" cy="54" rx="14" ry="17" fill={GRAU} />
        <rect x="30" y="72" width="28" height="48" rx="12" fill={GRAU} />
        <ellipse cx="70" cy="52" rx="13" ry="16" fill={DUNKEL} />
        <rect x="57" y="70" width="26" height="48" rx="12" fill={DUNKEL} />
      </Leinwand>
    );
  }

  return (
    <Leinwand gross={gross}>
      <rect x="4" y="52" width="9" height="15" rx="2" fill={TINTE} />
      <line x1="6" y1="67" x2="12" y2="82" stroke={TINTE} strokeWidth="1.5" />
      <line x1="11" y1="67" x2="6" y2="82" stroke={TINTE} strokeWidth="1.5" />
      <line x1="14" y1="59" x2="40" y2="32" stroke={TINTE} strokeWidth="1" strokeDasharray="4 3" />
      <line x1="14" y1="61" x2="40" y2="106" stroke={TINTE} strokeWidth="1" strokeDasharray="4 3" />
      <line x1="4" y1="122" x2="92" y2="122" stroke="#d4d4d4" />
      <ellipse cx="56" cy="64" rx="8" ry="10" fill={GRAU} />
      <rect x="49" y="76" width="14" height="34" rx="7" fill={GRAU} />
      <ellipse cx="74" cy="62" rx="7" ry="9" fill={DUNKEL} />
      <rect x="67" y="73" width="13" height="34" rx="6" fill={DUNKEL} />
    </Leinwand>
  );
}

const RAHMEN = {
  auto: [6, 6, 88, 128],
  ganz: [8, 6, 84, 128],
  oberkoerper: [8, 8, 84, 74],
  gesicht: [22, 8, 56, 50],
  kontakt: [24, 52, 52, 40],
};

function Figur({ farbe, punkt }) {
  return (
    <>
      <ellipse cx="50" cy="34" rx="15" ry="18" fill={farbe} />
      <rect x="32" y="54" width="36" height="40" rx="12" fill={farbe} />
      <rect x="36" y="94" width="12" height="38" rx="6" fill={farbe} />
      <rect x="52" y="94" width="12" height="38" rx="6" fill={farbe} />
      <circle cx="50" cy="72" r="6" fill={punkt} />
    </>
  );
}

function SchnittBild({ id }) {
  const schluessel = RAHMEN[id] ? id : "auto";
  const [x, y, w, h] = RAHMEN[schluessel];
  const clip = `schnitt-${schluessel}`;

  return (
    <svg viewBox="0 0 100 140" className="h-20 w-full">
      <defs>
        <clipPath id={clip}>
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
      </defs>
      <rect x="4" y="4" width="92" height="132" rx="3" fill="#f7f7f7" stroke="#e5e5e5" />
      <Figur farbe={BLASS} punkt={BLASS} />
      <g clipPath={`url(#${clip})`}>
        <Figur farbe={GRAU} punkt={DUNKEL} />
      </g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="none"
        stroke={TINTE}
        strokeWidth="2"
        strokeDasharray={schluessel === "auto" ? "5 4" : undefined}
      />
    </svg>
  );
}

// Großes Vorschaubild: Winkel, Ausschnittrahmen, Motiv. Das siehst du, bevor
// du sendest.
function Vorschau({ wahl, motiv, lage, schnitt, gesicht }) {
  const [x, y, w, h] = RAHMEN[RAHMEN[schnitt] ? schnitt : "auto"];
  const seiten = wahl?.kamera === "fern" || wahl?.kamera === "fern_seitlich" ? "16 / 9" : wahl?.kamera === "macro" || wahl?.kamera === "pov_nah" ? "4 / 3" : "9 / 16";
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">Vorschau</span>
        <span className="text-[11px] text-neutral-500">{seiten.replace(" / ", ":")}</span>
      </div>
      <div className="relative mx-auto w-full max-w-[240px] overflow-hidden rounded-xl border border-neutral-300 bg-white" style={{ aspectRatio: seiten }}>
        <Schutz>
          <KameraBild id={wahl?.kamera ?? "pov_bauch"} motiv={motiv} lage={lage} gross />
        </Schutz>
        <svg viewBox="0 0 100 140" className="pointer-events-none absolute inset-0 h-full w-full">
          <rect x={x} y={y} width={w} height={h} fill="none" stroke={TINTE} strokeWidth="1.4" strokeDasharray={RAHMEN[schnitt] ? undefined : "4 3"} />
        </svg>
        {!gesicht && (
          <span className="absolute left-1 top-1 rounded bg-white/85 px-1 text-[10px] text-neutral-600">ohne Gesicht</span>
        )}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-[11px]">
        {vorschauText(wahl).map((z) => (
          <div key={z.label} className="col-span-2 flex gap-2">
            <dt className="shrink-0 text-neutral-400">{z.label}</dt>
            <dd className="text-neutral-700">{z.wert}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Feld({ k, hinweis, children }) {
  const block = BLOECKE.find((b) => b.key === k);
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium uppercase tracking-wide text-neutral-500">
        {block?.nr}. {block?.label}
      </label>
      {children}
      {hinweis && <p className="text-xs text-neutral-400">{hinweis}</p>}
    </div>
  );
}

function Chips({ optionen, wert, bei, eng }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {optionen.map((o) => {
        const aktiv = String(o.wert) === String(wert ?? "");
        return (
          <button
            key={o.wert}
            type="button"
            onClick={() => bei(o.wert)}
            className={[
              "rounded-full border px-3 transition",
              eng ? "py-1 text-xs" : "py-1.5 text-sm",
              aktiv
                ? "border-neutral-900 bg-neutral-900 text-white"
                : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500",
            ].join(" ")}
          >
            {o.text}
          </button>
        );
      })}
    </div>
  );
}

function Karte({ aktiv, bei, children }) {
  return (
    <button
      type="button"
      onClick={bei}
      className={[
        "flex flex-col overflow-hidden rounded-lg border text-left transition",
        aktiv
          ? "border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900"
          : "border-neutral-200 hover:border-neutral-400",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function leer() {
  let roh = null;
  try {
    roh = localStorage.getItem(SPEICHER);
  } catch {
    return leereWahl();
  }
  if (!roh) return leereWahl();
  try {
    return bereinige({ ...leereWahl(), ...JSON.parse(roh) });
  } catch {
    return leereWahl();
  }
}

export default function PromptBaukasten({ onTake, onClose, onMissing, personIds = [], onPersons }) {
  const [wahl, setWahl] = useState(leer);
  const [offen, setOffen] = useState(true);
  const [kopiert, setKopiert] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(SPEICHER, JSON.stringify(wahl));
    } catch {
      /* Speicher voll oder gesperrt */
    }
  }, [wahl]);

  const waehle = (feld, wert) =>
    setWahl((alt) => {
      const roh = { ...alt, [feld]: wert };
      const sauber = bereinige(roh);
      const neu = { ...roh };
      const ab = FELDER.indexOf(feld);
      for (const k of FELDER.slice(ab + 1)) neu[k] = sauber[k];
      return neu;
    });

  const aktionen = useMemo(() => aktionenFuer(), []);
  const werkzeuge = useMemo(() => werkzeugeFuer(wahl), [wahl]);
  const toys = useMemo(() => toysFuer(wahl), [wahl]);
  const posen = useMemo(() => posesFuer(wahl), [wahl]);
  const orte = useMemo(() => orteFuer(wahl), [wahl]);
  const fesseln = useMemo(() => fesselnFuer(wahl), [wahl]);
  const haende = useMemo(() => haendeFuer(wahl), [wahl]);
  const quellen = useMemo(() => quellenFuer(wahl), [wahl]);
  const winkel = useMemo(() => winkelFuer(), []);
  const kameras = useMemo(() => {
    const roh = kamerasFuer(wahl);
    return [...new Set(roh)].sort((a, b) => KAMERA_REIHE.indexOf(a) - KAMERA_REIHE.indexOf(b));
  }, [wahl]);
  const lage = useMemo(() => lageFuer(wahl), [wahl]);
  const sicht = useMemo(() => gesichtSichtbar(wahl), [wahl]);
  const tiefen = useMemo(() => {
    const roh = tiefeFuer(wahl);
    const offenT = roh.filter((t) => !t.gesperrt);
    const akt = roh.find((t) => t.index === wahl.tiefe);
    return akt && akt.gesperrt ? [akt, ...offenT] : offenT;
  }, [wahl]);
  const bilder = useMemo(() => bildFuer(wahl), [wahl]);
  const schnitte = useMemo(() => anschnittFuer(wahl), [wahl]);
  const aufnahmen = useMemo(() => aufnahmeFuer(wahl), [wahl]);
  const gesichter = useMemo(() => gesichtFuer(wahl), [wahl]);
  const kleidung = useMemo(() => kleidungFuer(), []);
  const fluessig = useMemo(() => fluessigFuer(wahl), [wahl]);
  const lichter = useMemo(() => lookFuer(wahl), [wahl]);
  const schnittListe = useMemo(
    () => [{ id: "", label: "wie das Bild" }].concat(schnitte ?? []),
    [schnitte]
  );

  const motiv = useMemo(() => {
    if (wahl.art !== "anal_ihm") return MOTIV_FEST[wahl.art] ?? null;
    if (wahl.werkzeug === "zunge") return "zunge";
    if (wahl.werkzeug === "finger") return "finger";
    if (wahl.werkzeug === "toy" || wahl.werkzeug === "strap") return "toy";
    return null;
  }, [wahl.art, wahl.werkzeug]);

  const prompt = useMemo(() => buildPrompt(wahl), [wahl]);
  const negativ = useMemo(() => buildNegative(wahl), [wahl]);
  const format = useMemo(() => formatFuer(wahl), [wahl]);

  const fehlt = useMemo(() => {
    const l = [];
    if (!wahl.art) l.push("Handlung");
    if (wahl.art && !wahl.ort) l.push("Ort");
    if (wahl.art && !wahl.stellung) l.push("Haltung");
    if (wahl.art && !wahl.kamera) l.push("Kamerawinkel");
    if (wahl.art && !wahl.bild) l.push("Bild");
    return l;
  }, [wahl.art, wahl.ort, wahl.stellung, wahl.kamera, wahl.bild]);

  const fertig = fehlt.length === 0;

  useEffect(() => {
    onMissing?.(fehlt);
  }, [fehlt, onMissing]);

  async function kopiere(text, was) {
    try {
      await navigator.clipboard.writeText(text);
      setKopiert(was);
      setTimeout(() => setKopiert(""), 1500);
    } catch {
      setKopiert("");
    }
  }

  const kameraText = (id) => {
    const eintrag = KAMERA_TEXT[id];
    if (!eintrag) return { kurz: id, so: "Wähle, wo das Handy ist." };
    const lageId = id === wahl.kamera ? lage : "";
    return {
      kurz: (lageId && eintrag[`${lageId}Kurz`]) ?? eintrag.kurz,
      so: (lageId && eintrag[lageId]) ?? eintrag.so,
    };
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4">
      <button type="button" onClick={() => setOffen((o) => !o)} className="flex items-center justify-between text-left">
        <span className="text-sm font-semibold">Baukasten</span>
        <ChevronDown className={`h-4 w-4 transition ${offen ? "rotate-180" : ""}`} />
      </button>

      {offen && (
        <div className="flex flex-col gap-4">
          <PersonenWahl personIds={personIds} bei={(id, istEr) => onPersons?.(id, istEr)} />

          <Feld k="art">
            <Chips
              wert={wahl.art}
              optionen={aktionen.map((id) => ({ wert: id, text: ART[id]?.label ?? id }))}
              bei={(v) => waehle("art", v)}
            />
          </Feld>

          {werkzeuge && werkzeuge.length > 0 && (
            <Feld k="werkzeug">
              <Chips
                eng
                wert={wahl.werkzeug}
                optionen={werkzeuge.map((w) => ({ wert: w, text: ART[wahl.art]?.[w]?.label ?? w }))}
                bei={(v) => waehle("werkzeug", v)}
              />
            </Feld>
          )}

          {toys.length > 0 && (
            <Feld k="toy">
              <Chips
                eng
                wert={wahl.toy}
                optionen={toys.map((t) => ({ wert: t.id, text: t.label }))}
                bei={(v) => waehle("toy", v)}
              />
            </Feld>
          )}

          {orte && orte.length > 0 && (
            <Feld k="ort">
              <Chips eng wert={wahl.ort} optionen={orte.map((o) => ({ wert: o, text: o }))} bei={(v) => waehle("ort", v)} />
            </Feld>
          )}

          {posen && posen.length > 0 && (
            <Feld k="stellung">
              <Chips
                wert={wahl.stellung}
                optionen={posen.map((p) => ({ wert: p.id, text: p.label }))}
                bei={(v) => waehle("stellung", v)}
              />
            </Feld>
          )}

          {fesseln && fesseln.length > 1 && (
            <Feld k="fesseln">
              <Chips
                eng
                wert={wahl.fesseln ?? "keine"}
                optionen={fesseln.map((f) => ({ wert: f, text: f }))}
                bei={(v) => waehle("fesseln", v === "keine" ? null : v)}
              />
            </Feld>
          )}

          {haende && haende.length > 0 && (
            <Feld k="haende">
              <Chips eng wert={wahl.haende} optionen={haende.map((h) => ({ wert: h, text: h }))} bei={(v) => waehle("haende", v)} />
            </Feld>
          )}

          {quellen && quellen.length > 1 && (
            <Feld k="quelle">
              <Chips
                eng
                wert={wahl.quelle}
                optionen={quellen.map((q) => ({ wert: q, text: QUELLEN[q] ?? q }))}
                bei={(v) => waehle("quelle", v)}
              />
            </Feld>
          )}

          {winkel && winkel.length > 1 && (
            <Feld k="winkel" hinweis="Passend lässt nur Winkel zu, aus denen man den Kontakt wirklich sieht.">
              <Chips
                eng
                wert={wahl.winkel ?? "passend"}
                optionen={winkel.map((w) => ({ wert: w.id, text: w.label }))}
                bei={(v) => waehle("winkel", v)}
              />
            </Feld>
          )}

          <Feld
            k="kamera"
            hinweis={
              kameras.length
                ? `${kameraText(wahl.kamera).so} Format ${format.aspect}.`
                : "Für diese Kombination gibt es keinen Winkel. Wechsle Haltung, Hände oder Quelle."
            }
          >
            {kameras.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {kameras.map((id) => (
                  <Karte key={id} aktiv={wahl.kamera === id} bei={() => waehle("kamera", id)}>
                    <Schutz>
                      <KameraBild id={id} motiv={motiv} lage={id === wahl.kamera ? lage : ""} />
                    </Schutz>
                    <span className="px-1.5 pb-1 text-[11px] leading-tight text-neutral-700">{kameraText(id).kurz}</span>
                  </Karte>
                ))}
              </div>
            )}
          </Feld>

          {wahl.art && (
            <Vorschau wahl={wahl} motiv={motiv} lage={lage} schnitt={wahl.anschnitt ?? "auto"} gesicht={sicht} />
          )}

          {tiefen.length > 0 && (
            <Feld k="tiefe">
              <Chips eng wert={wahl.tiefe} optionen={tiefen.map((t) => ({ wert: t.index, text: t.label }))} bei={(v) => waehle("tiefe", v)} />
            </Feld>
          )}

          {bilder.length > 0 && (
            <Feld k="bild">
              <Chips eng wert={wahl.bild} optionen={bilder.map((b) => ({ wert: b.id, text: b.label }))} bei={(v) => waehle("bild", v)} />
            </Feld>
          )}

          {schnitte.length > 1 && (
            <Feld k="anschnitt" hinweis="Gestrichelt heißt: so, wie das Bild es vorgibt.">
              <div className="grid grid-cols-3 gap-2">
                {schnittListe.map((a) => {
                  const wert = a.id ?? "";
                  return (
                    <Karte key={wert || "auto"} aktiv={(wahl.anschnitt ?? "") === wert} bei={() => waehle("anschnitt", wert || null)}>
                      <Schutz>
                        <SchnittBild id={wert || "auto"} />
                      </Schutz>
                      <span className="px-1.5 pb-1 text-[11px] leading-tight text-neutral-700">{a.label ?? wert}</span>
                    </Karte>
                  );
                })}
              </div>
            </Feld>
          )}

          {aufnahmen.length > 0 && (
            <Feld k="aufnahme">
              <Chips eng wert={wahl.aufnahme} optionen={aufnahmen.map((a) => ({ wert: a, text: a }))} bei={(v) => waehle("aufnahme", v)} />
            </Feld>
          )}

          {gesichter.length > 0 && (
            <Feld k="gesicht">
              <Chips eng wert={wahl.gesicht} optionen={gesichter.map((g) => ({ wert: g.id, text: g.label }))} bei={(v) => waehle("gesicht", v)} />
            </Feld>
          )}

          {kleidung.length > 0 && (
            <Feld k="kleidung">
              <Chips eng wert={wahl.kleidung} optionen={kleidung.map((k) => ({ wert: k, text: k }))} bei={(v) => waehle("kleidung", v)} />
            </Feld>
          )}

          {fluessig.length > 0 && (
            <Feld k="fluessigkeit">
              <Chips eng wert={wahl.fluessigkeit} optionen={fluessig.map((f) => ({ wert: f, text: f }))} bei={(v) => waehle("fluessigkeit", v)} />
            </Feld>
          )}

          {lichter.length > 0 && (
            <Feld k="licht">
              <Chips eng wert={wahl.licht} optionen={lichter.map((l) => ({ wert: l, text: l }))} bei={(v) => waehle("licht", v)} />
            </Feld>
          )}

          <Feld k="zusatz">
            <input
              value={wahl.zusatz ?? ""}
              onChange={(e) => waehle("zusatz", e.target.value)}
              placeholder="Freitext"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </Feld>

          <div className="rounded-lg bg-neutral-50 p-3 text-xs text-neutral-600">{uebersicht(wahl) || "Noch nichts gewählt."}</div>

          {fehlt.length > 0 && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs text-amber-800">
              Es fehlt noch: {fehlt.join(", ")}.
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!fertig}
              onClick={() => onTake?.({ prompt, negative: negativ, art: wahl.art, depth: wahl.tiefe, aspect: format.aspect })}
              className="rounded-lg bg-neutral-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-40"
            >
              <Wand2 className="mr-1 inline h-4 w-4" />
              Beides übernehmen
            </button>
            <button type="button" onClick={() => kopiere(prompt, "prompt")} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm">
              <ClipboardCopy className="mr-1 inline h-4 w-4" />
              {kopiert === "prompt" ? "kopiert" : "Prompt"}
            </button>
            <button type="button" onClick={() => kopiere(negativ, "negativ")} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm">
              <ClipboardCopy className="mr-1 inline h-4 w-4" />
              {kopiert === "negativ" ? "kopiert" : "Negativ"}
            </button>
            <button type="button" onClick={() => setWahl(leereWahl())} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm">
              <RotateCcw className="mr-1 inline h-4 w-4" />
              Zurücksetzen
            </button>
            {onClose && (
              <button
                type="button"
                onClick={() => {
                  setOffen(false);
                  onClose();
                }}
                className="ml-auto rounded-lg px-3 py-2 text-sm text-neutral-500"
              >
                schließen
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}