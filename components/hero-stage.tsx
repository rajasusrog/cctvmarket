"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { sceneById, scenes, type SceneId } from "@/lib/tools";
import type { StageApi } from "@/components/camera-stage";

const CameraStage = dynamic(() => import("@/components/camera-stage"), {
  ssr: false,
  loading: () => <p className="caption">Loading the 3D illustration…</p>,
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
  const accent = scene === "parking" ? "#8a8478" : "#0f5c32";
  return (
    <div className="stage-frame" role="img" aria-label="Still illustration of a CCTV camera. Not a photograph and not a listed product.">
      <svg viewBox="0 0 640 440" aria-hidden="true">
        <rect width="640" height="440" fill="#e7e0d4" />
        {scene === "shop-entrance" && (
          <g>
            <rect x="36" y="78" width="230" height="250" fill="#3a3834" />
            <rect x="108" y="168" width="86" height="160" fill="#171614" />
            <rect x="70" y="78" width="170" height="16" fill={accent} />
          </g>
        )}
        {scene === "parking" && (
          <g>
            <rect x="30" y="250" width="250" height="8" fill="#8d887e" />
            <rect x="30" y="290" width="250" height="8" fill="#8d887e" />
            <rect x="30" y="120" width="250" height="70" fill="#4a4946" />
          </g>
        )}
        {scene === "home-gate" && (
          <g>
            <rect x="48" y="140" width="18" height="180" fill="#6a5c4e" />
            <rect x="230" y="140" width="18" height="180" fill="#6a5c4e" />
            <rect x="48" y="140" width="200" height="12" fill="#3f3832" />
            <rect x="110" y="152" width="6" height="140" fill="#2c2926" />
            <rect x="150" y="152" width="6" height="140" fill="#2c2926" />
            <rect x="190" y="152" width="6" height="140" fill="#2c2926" />
          </g>
        )}
        <ellipse cx="430" cy="360" rx="120" ry="16" fill="#d5ccbc" />
        <rect x="360" y="300" width="150" height="10" rx="2" fill="#4a4c4a" />
        <rect x="428" y="230" width="14" height="74" rx="4" fill="#2a2c2b" />
        <ellipse cx="435" cy="214" rx="58" ry="40" fill="#2c2e2d" />
        <rect x="392" y="176" width="86" height="8" rx="2" fill="#1b1d1c" />
        <rect x="470" y="196" width="46" height="34" rx="8" fill="#191b1a" />
        <circle cx="516" cy="213" r="14" fill="#0c241c" />
        <circle cx="512" cy="208" r="4" fill="#d7efe4" opacity="0.7" />
        <circle cx="488" cy="213" r="3" fill={accent} />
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

  const visual = mode === "3d" && webgl ? (
    <StageBoundary fallback={<Poster scene={scene} />}>
      <CameraStage scene={scene} apiRef={apiRef} playIntro={!reduce} />
    </StageBoundary>
  ) : (
    <Poster scene={scene} />
  );

  return (
    <div className="hero-stage">
      {visual}
      <div className="stage-tools">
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
