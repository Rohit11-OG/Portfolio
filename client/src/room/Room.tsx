import { lazy, Suspense, useCallback, useEffect, useReducer, useRef, useState } from "react";
import type { OpenRequest } from "@/os/types";
import Hotspots, { HotspotTracker, type HotspotRefs } from "./Hotspots";
import RoomCanvas from "./RoomCanvas";
import Detections from "./layers/Detections";
import Fans from "./layers/Fans";
import Glow from "./layers/Glow";
import Network from "./layers/Network";
import Screens from "./layers/Screens";
import type { HotspotId, RoomManifest } from "./manifest";
import { phaseReducer, type RoomPhase } from "./phase";
import { useFilm } from "./useFilm";

const Desktop = lazy(() => import("@/os/Desktop"));

const OPENS: Partial<Record<HotspotId, OpenRequest>> = {
  loss: { app: "skills" },
  certs: { app: "education" },
  robot: { app: "projects", group: "cv" },
  note: { app: "contact" },
};

interface Props {
  onReady(): void;
  onFail(): void;
  onPhase(phase: RoomPhase): void;
}

export default function Room(props: Props) {
  const [manifest, setManifest] = useState<RoomManifest | null>(null);
  const { onFail } = props;
  useEffect(() => {
    let live = true;
    fetch("/room/room.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`room.json: ${r.status}`))))
      .then((m) => live && setManifest(m))
      .catch(() => live && onFail());
    return () => {
      live = false;
    };
  }, [onFail]);
  return manifest && <LoadedRoom manifest={manifest} {...props} />;
}

function LoadedRoom({ manifest, onReady, onFail, onPhase }: Props & { manifest: RoomManifest }) {
  const [{ phase, pending }, dispatch] = useReducer(phaseReducer, { phase: "idle", pending: null });
  const [ready, setReady] = useState(false);
  const [lampOn, setLampOn] = useState(true);
  const [boxesOn, setBoxesOn] = useState(true);
  const [burst, setBurst] = useState(0);
  const [boost, setBoost] = useState(0);
  const powered = useRef(false);
  const lastPicked = useRef<HotspotId>("monitor");
  const buttons: HotspotRefs = useRef({});

  const filmDone = useCallback(() => dispatch({ type: "filmDone" }), []);
  const film = useFilm(phase, manifest.path.length, filmDone);

  useEffect(() => onPhase(phase), [phase, onPhase]);

  // coming back from RohitOS, focus returns to the object that was used
  const previous = useRef(phase);
  useEffect(() => {
    if (previous.current === "zooming-out" && phase === "idle") buttons.current[lastPicked.current]?.focus({ preventScroll: true });
    previous.current = phase;
  }, [phase]);

  // RohitOS needs no WebGL, so losing it there only matters on the way back to the room
  const contextLost = useRef(false);
  const lost = useCallback(() => {
    if (previous.current === "os") contextLost.current = true;
    else onFail();
  }, [onFail]);
  const back = useCallback(() => (contextLost.current ? onFail() : dispatch({ type: "back" })), [onFail]);

  const pick = (id: HotspotId) => {
    if (id === "network") return setBurst((n) => n + 1);
    if (id === "webcam") return setBoxesOn((v) => !v);
    if (id === "rig") return setBoost((n) => n + 1);
    if (id === "lamp") return setLampOn((v) => !v);
    lastPicked.current = id;
    const open = OPENS[id] ?? (powered.current ? null : ({ app: "welcome" } as const));
    powered.current = true;
    dispatch({ type: "enter", open });
  };

  const markReady = useCallback(() => {
    setReady(true);
    onReady();
  }, [onReady]);

  const videoClass = "absolute inset-0 h-full w-full object-cover";
  return (
    <>
      {/* The canvas is opaque while resting, so the films can wait underneath it. */}
      <video ref={film.inRef} className={videoClass} src={ready ? "/room/zoom-in.mp4" : undefined} preload="auto" muted playsInline aria-hidden="true" />
      <video ref={film.outRef} className={videoClass} src={ready ? "/room/zoom-out.mp4" : undefined} preload="auto" muted playsInline aria-hidden="true"
        style={{ visibility: phase === "zooming-out" ? "visible" : "hidden" }} />
      <RoomCanvas
        manifest={manifest}
        phase={phase}
        filmFrame={film.filmFrame}
        filmVisible={film.filmVisible}
        lampOn={lampOn || phase !== "idle"}
        onReady={markReady}
        onLost={lost}
      >
        <Network net={manifest.net} burst={burst} />
        <Fans fans={manifest.fans} boost={boost} />
        <Screens screens={manifest.screens} />
        <Detections items={manifest.detections} on={boxesOn && phase === "idle"} />
        <Glow bulbs={manifest.bulbs} eyes={manifest.eyes} />
        <HotspotTracker manifest={manifest} refs={buttons} />
      </RoomCanvas>
      {phase === "zooming-in" && film.waiting && (
        <p role="status" className="pointer-events-none absolute inset-x-0 bottom-9 text-center text-base text-white/90 [text-shadow:0_1px_8px_#000]">
          Powering on…
        </p>
      )}
      <Hotspots manifest={manifest} refs={buttons} active={ready && phase === "idle"} onPick={pick} />
      {ready && (
        <Suspense fallback={null}>
          <Desktop active={phase === "os"} request={pending} onBack={back} />
        </Suspense>
      )}
    </>
  );
}
