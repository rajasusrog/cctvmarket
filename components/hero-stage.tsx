"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { sceneById, scenes, type SceneId } from "@/lib/tools";
import type { StageApi } from "@/components/camera-stage";

const CameraStage = dynamic(() => import("@/components/camera-stage"), {
  ssr: false,
});

const HOTSPOTS = {
  lens: {
    title: "Lens",
    body: "The dark glass stands in for a lens. Focal length and angle of view have to come from a manufacturer card. None is verified for this illustration, and the model is not a product you can buy.",
  },
  seal: {
    title: "Weather seal",
    body: "The green ring marks the joint between lens and housing on this drawing. An outdoor rating needs a published code and a test. This picture does not prove one.",
  },
  mount: {
    title: "Mount",
    body: "The bracket is how a camera is fixed to a wall or soffit. Whether the wall can take it is an installation question. This site does not confirm installation.",
  },
} as const;

class StageBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Poster({ scene }: { scene: SceneId }) {
  return (
    <div className="stage-frame" role="img" aria-label="Still illustration of a CCTV camera in a dark studio. Not a photograph and not a listed product.">
      <svg viewBox="0 0 800 900" aria-hidden="true">
        <defs>
          <radialGradient id="glow" cx="50%" cy="42%" r="48%">
            <stop offset="0%" stopColor="#2a2926" />
            <stop offset="55%" stopColor="#161513" />
            <stop offset="100%" stopColor="#0e0d0c" />
          </radialGradient>
          <linearGradient id="body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6a6e6c" />
            <stop offset="35%" stopColor="#2c2f2e" />
            <stop offset="100%" stopColor="#121413" />
          </linearGradient>
          <linearGradient id="hood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3a3d3c" />
            <stop offset="100%" stopColor="#0c0d0c" />
          </linearGradient>
          <radialGradient id="glass" cx="38%" cy="36%" r="62%">
            <stop offset="0%" stopColor="#e7fff3" />
            <stop offset="18%" stopColor="#1c4a36" />
            <stop offset="55%" stopColor="#07110d" />
            <stop offset="100%" stopColor="#020403" />
          </radialGradient>
        </defs>
        <rect width="800" height="900" fill="url(#glow)" />
        {scene === "shop-entrance" && (
          <g opacity="0.9">
            <rect x="70" y="120" width="250" height="460" fill="#141413" />
            <rect x="132" y="250" width="120" height="250" fill="#6a3b1c" opacity="0.55" />
            <rect x="90" y="150" width="210" height="10" fill="#143d28" />
          </g>
        )}
        {scene === "parking" && (
          <g opacity="0.7">
            <rect x="60" y="180" width="280" height="160" fill="#171716" />
            <path d="M80 620 H320 M80 680 H320" stroke="#8d8878" strokeWidth="4" />
          </g>
        )}
        {scene === "home-gate" && (
          <g opacity="0.85">
            <rect x="70" y="210" width="18" height="280" fill="#3a322b" />
            <rect x="292" y="210" width="18" height="280" fill="#3a322b" />
            <rect x="70" y="210" width="240" height="12" fill="#241f1b" />
            <rect x="150" y="280" width="70" height="120" fill="#6a3b1c" opacity="0.4" />
          </g>
        )}
        <ellipse cx="520" cy="700" rx="180" ry="22" fill="#000" opacity="0.45" />
        <g transform="translate(390 210) scale(1.15)">
          <rect x="-70" y="210" width="36" height="150" rx="3" fill="url(#body)" />
          <rect x="-78" y="330" width="70" height="120" rx="4" fill="#3a3d3c" />
          <circle cx="-58" cy="360" r="4" fill="#111" />
          <circle cx="-28" cy="360" r="4" fill="#111" />
          <circle cx="-58" cy="420" r="4" fill="#111" />
          <circle cx="-28" cy="420" r="4" fill="#111" />
          <path d="M-52 210 h20 v-40 h70 v18 h-70 z" fill="url(#body)" />
          <ellipse cx="70" cy="150" rx="78" ry="70" fill="url(#body)" />
          <rect x="-10" y="78" width="150" height="14" rx="3" fill="url(#hood)" />
          <rect x="120" y="118" width="70" height="64" rx="18" fill="#161817" />
          <circle cx="188" cy="150" r="28" fill="url(#glass)" />
          <circle cx="178" cy="140" r="6" fill="#f4fff8" opacity="0.8" />
          <circle cx="150" cy="150" r="3" fill="#143d28" />
        </g>
      </svg>
    </div>
  );
}

export function HeroStage() {
  const reduce = useReducedMotion();
  const [scene, setScene] = useState<SceneId>("shop-entrance");
  const [mode, setMode] = useState<"poster" | "3d">("poster");
  const [webgl, setWebgl] = useState(true);
  const [hotspot, setHotspot] = useState<keyof typeof HOTSPOTS>("lens");
  const apiRef = useRef<StageApi | null>(null);
  const panelId = useId();
  const current = sceneById(scene) ?? scenes[0];

  useEffect(() => {
    let gl = false;
    try {
      const canvas = document.createElement("canvas");
      gl = Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
    } catch {
      gl = false;
    }
    setWebgl(gl);
    const saved = sessionStorage.getItem("cctvmarket-3d");
    const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    const motionOff = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!gl || saved === "off" || ((motionOff || saveData) && saved !== "on")) return;
    const start = () => setMode("3d");
    const idleId = window.requestIdleCallback?.(start);
    if (idleId !== undefined) return () => window.cancelIdleCallback(idleId);
    const timer = window.setTimeout(start, 400);
    return () => window.clearTimeout(timer);
  }, []);

  function chooseMode(next: "poster" | "3d") {
    if (next === "3d" && !webgl) return;
    sessionStorage.setItem("cctvmarket-3d", next === "3d" ? "on" : "off");
    setMode(next);
  }

  return (
    <div className="hero-stage">
      <div className="stage-stack">
        <Poster scene={scene} />
        {mode === "3d" && webgl && (
          <div className="stage-live">
            <StageBoundary fallback={null}>
              <CameraStage scene={scene} apiRef={apiRef} playIntro={!reduce} />
            </StageBoundary>
          </div>
        )}
      </div>
      <div className="stage-tools dock">
        <p className="caption">{current.caption} The camera drawing is not a listed product.</p>
        <div className="seg" role="group" aria-label="Illustrated view">
          {scenes.map((item) => (
            <button key={item.id} type="button" aria-pressed={item.id === scene} onClick={() => setScene(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <div className="chip-row">
          <button type="button" className="chip" onClick={() => apiRef.current?.nudge(-0.28)} disabled={mode !== "3d"}>
            Rotate left
          </button>
          <button type="button" className="chip" onClick={() => apiRef.current?.nudge(0.28)} disabled={mode !== "3d"}>
            Rotate right
          </button>
          <button type="button" className="chip" onClick={() => chooseMode(mode === "3d" ? "poster" : "3d")} disabled={!webgl && mode !== "3d"}>
            {mode === "3d" ? "Use still image" : "Show 3D camera"}
          </button>
        </div>
        {!webgl && <p className="caption">WebGL is not available, so the still image stays on. You can still shop.</p>}
        {mode !== "3d" && <p className="caption">Rotation is available when the 3D view is on. Drag on the camera, or use the rotate buttons.</p>}
        <div className="chip-row" role="group" aria-label="Camera features">
          {(Object.keys(HOTSPOTS) as (keyof typeof HOTSPOTS)[]).map((key) => (
            <button key={key} type="button" className="chip" aria-pressed={hotspot === key} aria-controls={panelId} onClick={() => setHotspot(key)}>
              {HOTSPOTS[key].title}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={hotspot}
            id={panelId}
            className="hotspot-copy"
            role="region"
            aria-live="polite"
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.16 }}
          >
            <h2>{HOTSPOTS[hotspot].title}</h2>
            <p>{HOTSPOTS[hotspot].body}</p>
          </motion.div>
        </AnimatePresence>
        <a className="btn primary" href={`/kit?scene=${scene}`}>
          Shop this illustrated setup
        </a>
      </div>
    </div>
  );
}
