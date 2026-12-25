import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import IntroSplash from "@/components/IntroSplash";
import { readEnv, roomAllowed } from "@/lib/canRunRoom";
import FastPath from "@/room/FastPath";
import RoomBoundary from "@/room/RoomBoundary";
import type { RoomPhase } from "@/room/phase";
import Classic from "./Classic";

const POSTER_FADE_MS = 500;

const Room = lazy(() => import("@/room/Room"));

/** The 3D room, or the classic page when the room cannot run here. */
export default function Workspace() {
  const [allowed] = useState(() => roomAllowed(readEnv()));
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [hurried, setHurried] = useState(false);
  const [introOver, setIntroOver] = useState(false);
  const [lit, setLit] = useState(false);
  const [phase, setPhase] = useState<RoomPhase>("idle");
  // a moment of the dark room, also so the poster is gone before the camera starts to move
  useEffect(() => {
    if (!ready || !introOver) return;
    const timer = setTimeout(() => setLit(true), POSTER_FADE_MS);
    return () => clearTimeout(timer);
  }, [ready, introOver]);
  const onReady = useCallback(() => setReady(true), []);
  const onIntroOver = useCallback(() => setIntroOver(true), []);
  const onFail = useCallback(() => setFailed(true), []);

  if (!allowed || failed) return <Classic />;

  return (
    <main className="fixed inset-0 isolate overflow-hidden bg-[#0a0c12] text-white">
      <h1 className="sr-only">Rohit Mandwade, AI Engineer</h1>
      <IntroSplash dismissed={hurried} onExit={onIntroOver} />
      <RoomBoundary onFail={onFail}>
        <Suspense fallback={null}>
          <Room lit={lit} onReady={onReady} onFail={onFail} onPhase={setPhase} />
        </Suspense>
      </RoomBoundary>
      <img
        src="/room/poster.webp"
        alt=""
        // the live view starts 7% closer too: CLOSER in CameraRig.tsx
        className={`pointer-events-none absolute inset-0 h-full scale-[1.07] w-full object-cover transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}
      />
      {phase === "idle" && (
        <>
          <p className="pointer-events-none absolute inset-x-0 bottom-9 text-center text-base text-white/90 [text-shadow:0_1px_8px_#000]">
            {lit ? "Click the monitor to power on" : "Turning on the lights…"}
          </p>
          <FastPath onUse={() => setHurried(true)} />
        </>
      )}
    </main>
  );
}
