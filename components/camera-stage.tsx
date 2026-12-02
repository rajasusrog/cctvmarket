"use client";

import { useEffect, useLayoutEffect, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PMREMGenerator, type Group, type Material, type Mesh } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { SceneId } from "@/lib/tools";

export type StageApi = { nudge: (delta: number) => void };

function clamp(value: number) {
  return Math.min(1.05, Math.max(-1, value));
}

function Aim() {
  const camera = useThree((state) => state.camera);
  useLayoutEffect(() => {
    camera.lookAt(0, 0.02, 0.18);
  }, [camera]);
  return null;
}

function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const texture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = texture;
    return () => {
      texture.dispose();
      pmrem.dispose();
      scene.environment = null;
    };
  }, [gl, scene]);
  return null;
}

function Backdrop({ scene }: { scene: SceneId }) {
  return (
    <group position={[0, -0.58, -1.55]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.4]}>
        <circleGeometry args={[4.2, 64]} />
        <meshStandardMaterial color="#0c0c0b" roughness={0.92} metalness={0.08} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.55]}>
        <circleGeometry args={[0.42, 40]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.55} />
      </mesh>
      {scene === "shop-entrance" && (
        <group position={[0, 0.9, -0.2]}>
          <mesh>
            <boxGeometry args={[3.1, 1.8, 0.12]} />
            <meshStandardMaterial color="#1a1a18" roughness={0.8} metalness={0.15} />
          </mesh>
          <mesh position={[0.15, -0.15, 0.08]}>
            <boxGeometry args={[0.78, 1.15, 0.04]} />
            <meshStandardMaterial color="#3a2414" emissive="#c47a3a" emissiveIntensity={0.35} roughness={1} />
          </mesh>
          <mesh position={[0, 0.78, 0.28]}>
            <boxGeometry args={[1.7, 0.035, 0.55]} />
            <meshStandardMaterial color="#143d28" metalness={0.4} roughness={0.45} />
          </mesh>
        </group>
      )}
      {scene === "parking" && (
        <group>
          {[-0.85, -0.15, 0.55].map((x) => (
            <mesh key={x} position={[x, 0.012, 0.7]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.035, 1.6]} />
              <meshBasicMaterial color="#8d8878" />
            </mesh>
          ))}
          <mesh position={[0, 0.55, -0.35]}>
            <boxGeometry args={[3.2, 0.9, 0.1]} />
            <meshStandardMaterial color="#171716" roughness={0.9} />
          </mesh>
        </group>
      )}
      {scene === "home-gate" && (
        <group>
          {[-1.05, 1.05].map((x) => (
            <mesh key={x} position={[x, 0.62, 0]}>
              <boxGeometry args={[0.18, 1.25, 0.18]} />
              <meshStandardMaterial color="#3a322b" roughness={0.72} />
            </mesh>
          ))}
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[2.3, 0.08, 0.1]} />
            <meshStandardMaterial color="#241f1b" />
          </mesh>
          {[-0.35, 0.05, 0.45].map((x) => (
            <mesh key={x} position={[x, 0.55, 0.04]}>
              <boxGeometry args={[0.035, 0.95, 0.035]} />
              <meshStandardMaterial color="#141311" metalness={0.6} roughness={0.3} />
            </mesh>
          ))}
          <mesh position={[0, 0.35, -0.2]}>
            <boxGeometry args={[0.7, 0.9, 0.02]} />
            <meshStandardMaterial color="#3a2414" emissive="#e0a15a" emissiveIntensity={0.2} />
          </mesh>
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

  const shell = "#8d928f";
  return (
    <group ref={group} position={[0, -0.02, 0]}>
      <mesh position={[0, -0.28, -0.18]}>
        <boxGeometry args={[0.22, 0.34, 0.028]} />
        <meshStandardMaterial color="#3a3d3c" metalness={0.72} roughness={0.32} />
      </mesh>
      {[-0.07, 0.07].map((y) =>
        [-0.07, 0.07].map((x) => (
          <mesh key={`${x}-${y}`} position={[x, -0.28 + y, -0.16]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.012, 12]} />
            <meshStandardMaterial color="#1a1c1b" metalness={0.8} roughness={0.25} />
          </mesh>
        )),
      )}
      <mesh position={[0, -0.08, -0.05]}>
        <boxGeometry args={[0.045, 0.28, 0.07]} />
        <meshStandardMaterial color={shell} metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.06, 0.02]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.048, 0.048, 0.11, 24]} />
        <meshStandardMaterial color="#242726" metalness={0.84} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.08, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.105, 0.122, 0.4, 48]} />
        <meshStandardMaterial color={shell} metalness={0.8} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.08, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[0.122, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#262928" metalness={0.78} roughness={0.26} />
      </mesh>
      <mesh position={[0, 0.195, 0.32]} rotation={[0.08, 0, 0]}>
        <boxGeometry args={[0.24, 0.018, 0.28]} />
        <meshStandardMaterial color="#161817" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.08, 0.46]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.112, 0.01, 12, 48]} />
        <meshStandardMaterial color="#101614" roughness={0.55} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.08, 0.49]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.078, 0.096, 0.055, 40]} />
        <meshStandardMaterial color="#1c1e1d" metalness={0.86} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.08, 0.53]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.07, 0.035, 40]} />
        <meshStandardMaterial color="#121413" metalness={0.9} roughness={0.14} />
      </mesh>
      <mesh position={[0, 0.08, 0.555]}>
        <sphereGeometry args={[0.048, 40, 28]} />
        <meshPhysicalMaterial color="#07120e" metalness={0.05} roughness={0.03} transmission={0.92} thickness={0.4} clearcoat={1} clearcoatRoughness={0.05} />
      </mesh>
      <mesh position={[0, 0.095, 0.575]}>
        <sphereGeometry args={[0.012, 16, 12]} />
        <meshBasicMaterial color="#f4fff8" transparent opacity={0.85} />
      </mesh>
      {Array.from({ length: 14 }, (_, index) => {
        const angle = (index / 14) * Math.PI * 2;
        return (
          <mesh key={index} position={[Math.cos(angle) * 0.086, 0.08 + Math.sin(angle) * 0.086, 0.485]}>
            <sphereGeometry args={[0.008, 10, 10]} />
            <meshStandardMaterial color="#2a1214" emissive="#6b1d22" emissiveIntensity={0.7} />
          </mesh>
        );
      })}
      <mesh position={[0, -0.02, -0.02]} rotation={[0.9, 0.2, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.28, 10]} />
        <meshStandardMaterial color="#0e0e0e" roughness={0.7} />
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
        camera={{ position: [1.05, 0.32, 1.35], fov: 32 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        aria-hidden="true"
      >
        <color attach="background" args={["#161513"]} />
        <Aim />
        <Studio />
        <ambientLight intensity={0.55} />
        <directionalLight position={[2.4, 2.8, 1.8]} intensity={3.4} color={"#fff3e2"} />
        <directionalLight position={[-2.2, 0.8, 1.1]} intensity={1.15} color={"#b9c7ea"} />
        <spotLight position={[0.4, 1.5, 1.2]} angle={0.55} penumbra={0.85} intensity={12} color={"#fffaf3"} />
        <pointLight position={[-0.7, 0.15, 0.6]} intensity={1.2} color={"#1f8a4c"} distance={3} />
        <Backdrop scene={scene} />
        <CameraModel apiRef={apiRef} playIntro={playIntro} />
        <DisposeResources />
      </Canvas>
    </div>
  );
}
