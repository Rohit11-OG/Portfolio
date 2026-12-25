import { useCallback, useEffect, useRef, useState } from "react";
import { FILM_FPS } from "./manifest";
import type { RoomPhase } from "./phase";

const SETTLE_MS = 150; // lets the camera drift return to the path before the film starts
const GIVE_UP_MS = 4000;
const WAITING_MS = 500;

/**
 * Plays the zoom film for the current phase and reports where the camera is along its path.
 * `onDone` fires once per zoom: when the film ends, fails, or has not finished after GIVE_UP_MS.
 */
export function useFilm(phase: RoomPhase, frames: number, onDone: () => void) {
  const inRef = useRef<HTMLVideoElement>(null);
  const outRef = useRef<HTMLVideoElement>(null);
  const visible = useRef(false);
  const [waiting, setWaiting] = useState(false); // the film is late, so the visitor needs a sign that the click worked
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    visible.current = false;
    setWaiting(false);
    if (phase !== "zooming-in" && phase !== "zooming-out") return;
    const video = (phase === "zooming-in" ? inRef : outRef).current!;
    // The other film rewinds only now. Until here its last frame is what shows behind RohitOS as it fades.
    const other = (phase === "zooming-in" ? outRef : inRef).current!;
    if (other.readyState > 0) other.currentTime = 0;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      onDone();
    };
    const show = () => {
      if (video.currentTime === 0) return;
      visible.current = true;
      setWaiting(false);
    };
    const start = setTimeout(() => {
      if (video.error) return finish();
      video.play().catch(finish);
    }, SETTLE_MS);
    const late = setTimeout(() => setWaiting(video.currentTime === 0), WAITING_MS);
    const giveUp = setTimeout(finish, GIVE_UP_MS);
    video.addEventListener("timeupdate", show);
    video.addEventListener("playing", show);
    video.addEventListener("ended", finish);
    video.addEventListener("error", finish);
    return () => {
      finished = true;
      clearTimeout(start);
      clearTimeout(late);
      clearTimeout(giveUp);
      video.removeEventListener("timeupdate", show);
      video.removeEventListener("playing", show);
      video.removeEventListener("ended", finish);
      video.removeEventListener("error", finish);
      video.pause();
    };
  }, [phase, onDone]);

  const filmFrame = useCallback((): number | null => {
    const last = frames - 1;
    const played = (v: HTMLVideoElement | null) => Math.min(last, (v?.currentTime ?? 0) * FILM_FPS);
    switch (phaseRef.current) {
      case "idle":
        return null;
      case "os":
        return last;
      case "zooming-in":
        return played(inRef.current);
      case "zooming-out":
        return last - played(outRef.current);
    }
  }, [frames]);

  const filmVisible = useCallback(() => {
    const v = (phaseRef.current === "zooming-out" ? outRef : inRef).current;
    return visible.current || (phaseRef.current.startsWith("zooming") && !!v && v.currentTime > 0);
  }, []);

  return { inRef, outRef, filmFrame, filmVisible, waiting };
}
