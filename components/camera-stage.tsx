"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Canvas } from "@react-three/fiber";
import type { Group, Material, Mesh } from "three";
import type { SceneId } from "@/lib/tools";

export type StageApi = { nudge: (delta: number) => void };

function clamp(value: number) {
  return Math.min(1.05, Math.max(-1, value));
}

function Backdrop({ scene }: { scene: SceneId }) {
  return (
    <group position={[0, -0.02, -1.25]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.35]}>
        <circleGeometry args={[3.4, 48]} />
        <meshStandardMaterial color={scene === "parking" ? "#c9c3b8" : scene === "home-gate" ? "#ddd2c2" : "#e4dccf"} />
      </mesh>
      {scene === "shop-entrance" && (
        <group>
          <mesh position={[0, 0.78, 0]}>
            <boxGeometry args={[2.5, 1.5, 0.08]} />
            <meshStandardMaterial color="#3a3834" />
          </mesh>
          <mesh position={[0, 0.48, 0.06]}>
            <boxGeometry args={[0.72, 0.95, 0.02]} />
            <meshStandardMaterial color="#171614" />
          </mesh>
          <mesh position={[0, 1.32, 0.22]}>
            <boxGeometry args={[1.55, 0.045, 0.48]} />
            <meshStandardMaterial color="#0f5c32" />
          </mesh>
        </group>
      )}
      {scene === "parking" && (
        <group>
          {[-0.7, 0, 0.7].map((x) => (
            <mesh key={x} position={[x, 0.02, 0.55]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.08, 1.3]} />
              <meshStandardMaterial color="#8d887e" />
            </mesh>
          ))}
          <mesh position={[0, 0.45, -0.15]}>
            <boxGeometry args={[2.6, 0.7, 0.08]} />
            <meshStandardMaterial color="#4a4946" />
          </mesh>
        </group>
      )}
      {scene === "home-gate" && (
        <group>
          <mesh position={[-0.85, 0.55, 0]}>
            <boxGeometry args={[0.16, 1.1, 0.16]} />
            <meshStandardMaterial color="#6a5c4e" />
          </mesh>
          <mesh position={[0.85, 0.55, 0]}>
            <boxGeometry args={[0.16, 1.1, 0.16]} />
            <meshStandardMaterial color="#6a5c4e" />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <boxGeometry args={[1.7, 0.08, 0.08]} />
            <meshStandardMaterial color="#3f3832" />
          </mesh>
          {[-0.35, 0, 0.35].map((x) => (
            <mesh key={x} position={[x, 0.48, 0.02]}>
              <boxGeometry args={[0.04, 0.8, 0.04]} />
              <meshStandardMaterial color="#2c2926" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

function CameraModel({ apiRef, playIntro }: { apiRef: MutableRefObject<StageApi | null>; playIntro: boolean }) {
  const group = useRef<Group>(null);
  const target = useRef(0.35);
  const intro = useRef(playIntro ? 1 : 0);
  const yaw = useRef(playIntro ? -0.85 : 0.35);
  const dragging = useRef(false);
  const lastX = useRef(0);
  const { gl } = useThree();

  useEffect(() => {
    apiRef.current = {
      nudge(delta) {
        intro.current = 0;
        target.current = clamp(target.current + delta);
      },
    };
    const element = gl.domElement;
    const down = (event: PointerEvent) => {
      dragging.current = true;
      lastX.current = event.clientX;
      intro.current = 0;
    };
    const move = (event: PointerEvent) => {
      if (!dragging.current) return;
      const dx = event.clientX - lastX.current;
      lastX.current = event.clientX;
      target.current = clamp(target.current + dx * 0.006);
    };
    const up = () => {
      dragging.current = false;
    };
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      apiRef.current = null;
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [apiRef, gl]);

  useFrame((_, delta) => {
    if (intro.current > 0) {
      intro.current = Math.max(0, intro.current - delta / 1.35);
      const progress = 1 - intro.current;
      const eased = 1 - (1 - progress) ** 3;
      yaw.current = -0.85 + eased * 1.2;
      target.current = yaw.current;
    } else {
      yaw.current += (target.current - yaw.current) * Math.min(1, delta * 8);
    }
    if (group.current) group.current.rotation.y = yaw.current;
  });

  return (
    <group ref={group} position={[0, 0.08, 0.15]}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.95, 0.05, 0.36]} />
        <meshStandardMaterial color="#4a4c4a" metalness={0.55} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 0.42, 20]} />
        <meshStandardMaterial color="#2a2c2b" metalness={0.72} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.46, 0.04]}>
        <sphereGeometry args={[0.09, 24, 16]} />
        <meshStandardMaterial color="#232524" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.56, 0.2]} rotation={[0.18, 0, 0]} scale={[1.05, 0.82, 1.2]}>
        <sphereGeometry args={[0.32, 40, 28]} />
        <meshStandardMaterial color="#2c2e2d" metalness={0.74} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.8, 0.32]} rotation={[0.22, 0, 0]}>
        <boxGeometry args={[0.62, 0.035, 0.36]} />
        <meshStandardMaterial color="#1b1d1c" metalness={0.45} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.55, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.18, 0.22, 32]} />
        <meshStandardMaterial color="#191b1a" metalness={0.8} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.55, 0.38]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.175, 0.016, 12, 28]} />
        <meshStandardMaterial color="#0f5c32" metalness={0.25} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.55, 0.62]} scale={[1, 1, 0.55]}>
        <sphereGeometry args={[0.13, 32, 24]} />
        <meshPhysicalMaterial color="#071410" metalness={0.04} roughness={0.05} transmission={0.9} thickness={0.45} />
      </mesh>
      {[0, 60, 120, 180, 240, 300].map((deg) => {
        const angle = (deg * Math.PI) / 180;
        return (
          <mesh key={deg} position={[Math.cos(angle) * 0.2, 0.55 + Math.sin(angle) * 0.12, 0.5]}>
            <sphereGeometry args={[0.016, 10, 10]} />
            <meshStandardMaterial color="#4a1818" emissive="#3a1010" emissiveIntensity={0.35} />
          </mesh>
        );
      })}
      <mesh position={[0.02, 0.08, -0.28]} rotation={[0.7, 0, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.42, 8]} />
        <meshStandardMaterial color="#171717" />
      </mesh>
    </group>
  );
}

function DisposeResources() {
  const { gl, scene } = useThree();
  useEffect(() => {
    return () => {
      scene.traverse((object) => {
        const mesh = object as Mesh;
        mesh.geometry?.dispose();
        const material = mesh.material as Material | Material[] | undefined;
        if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
        else material?.dispose();
      });
      gl.dispose();
    };
  }, [gl, scene]);
  return null;
}

export default function CameraStage({
  scene,
  apiRef,
  playIntro,
}: {
  scene: SceneId;
  apiRef: React.MutableRefObject<StageApi | null>;
  playIntro: boolean;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frame} className="stage-frame">
      <Canvas
        dpr={[1, 1.35]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [2.15, 1.05, 2.55], fov: 34 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ camera }) => camera.lookAt(0, 0.45, 0)}
        aria-hidden="true"
      >
        <color attach="background" args={["#e7e0d4"]} />
        <ambientLight intensity={0.72} />
        <directionalLight position={[3.4, 4.4, 2.4]} intensity={2.5} color={"#fff1df"} />
        <directionalLight position={[-2.4, 1.4, -1]} intensity={0.5} color={"#d5ddf0"} />
        <Backdrop scene={scene} />
        <CameraModel apiRef={apiRef} playIntro={playIntro} />
        <DisposeResources />
      </Canvas>
    </div>
  );
}
