import { lazy, Suspense, useCallback, useState } from "react";
import IntroSplash from "@/components/IntroSplash";
import { readEnv, roomAllowed } from "@/lib/canRunRoom";
import FastPath from "@/room/FastPath";
import RoomBoundary from "@/room/RoomBoundary";
import type { RoomPhase } from "@/room/phase";
import Classic from "./Classic";

const Room = lazy(() => import("@/room/Room"));

/** The 3D room, or the classic page when the room cannot run here. */
export default function Workspace() {
  const [allowed] = useState(() => roomAllowed(readEnv()));
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [hurried, setHurried] = useState(false);
  const [phase, setPhase] = useState<RoomPhase>("idle");
  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setFailed(true), []);

  if (!allowed || failed) return <Classic />;

  return (
    <main className="fixed inset-0 isolate overflow-hidden bg-[#0a0c12] text-white">
      <h1 className="sr-only">Rohit Mandwade, AI Engineer</h1>
      <IntroSplash dismissed={hurried} />
      <RoomBoundary onFail={onFail}>
        <Suspense fallback={null}>
          <Room onReady={onReady} onFail={onFail} onPhase={setPhase} />
        </Suspense>
      </RoomBoundary>
      <img
        src="/room/poster.webp"
        alt=""
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}
      />
      {phase === "idle" && (
        <>
          <p className="pointer-events-none absolute inset-x-0 bottom-9 text-center text-base text-white/90 [text-shadow:0_1px_8px_#000]">
            {ready ? "Click the monitor to power on" : "Turning on the lights…"}
          </p>
          <FastPath onUse={() => setHurried(true)} />
        </>
      )}
    </main>
  );
}
