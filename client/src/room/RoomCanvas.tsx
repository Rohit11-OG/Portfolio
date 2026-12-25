import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import CameraRig from "./CameraRig";
import ProjectedRoom from "./ProjectedRoom";
import type { RoomManifest } from "./manifest";
import type { RoomPhase } from "./phase";

interface Props {
  manifest: RoomManifest;
  phase: RoomPhase;
  filmFrame: () => number | null;
  filmVisible: () => boolean;
  lampOn: boolean;
  lit: boolean;
  onReady(): void;
  onLost(): void;
  children?: ReactNode;
}

function FirstFrame({ onReady }: { onReady(): void }) {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === 2) onReady();
  });
  return null;
}

/** Drops to one pixel per pixel when the frame rate stays under 45 for two seconds. */
function KeepSmooth({ onSlow }: { onSlow(): void }) {
  const seen = useRef({ time: 0, frames: 0 });
  useFrame((_, dt) => {
    if (dt > 0.25) return; // tab switch or load hitch
    const s = seen.current;
    s.time += dt;
    s.frames++;
    if (s.time < 2) return;
    if (s.frames / s.time < 45) onSlow();
    s.time = s.frames = 0;
  });
  return null;
}

export default function RoomCanvas({
  manifest, phase, filmFrame, filmVisible, lampOn, lit, onReady, onLost, children,
}: Props) {
  const [hidden, setHidden] = useState(document.hidden);
  const [maxDpr, setMaxDpr] = useState(1.5);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return (
    <Canvas
      flat
      aria-hidden="true"
      dpr={[1, maxDpr]}
      frameloop={phase === "os" || hidden ? "never" : "always"}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      camera={{ near: 0.05, far: 50, fov: manifest.vfov, position: manifest.path[0].pos }}
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onLost)}
      eventSource={document.body}
      eventPrefix="client"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <Suspense fallback={null}>
        <CameraRig manifest={manifest} filmFrame={filmFrame} lit={lit} />
        <ProjectedRoom manifest={manifest} lampOn={lampOn} hurry={phase !== "idle"} depthOnly={filmVisible} />
        {children}
        <FirstFrame onReady={onReady} />
        <KeepSmooth onSlow={() => setMaxDpr(1)} />
      </Suspense>
    </Canvas>
  );
}
