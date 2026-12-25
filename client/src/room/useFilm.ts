import { useCallback, useEffect, useRef } from "react";
import { FILM_FPS } from "./manifest";
import type { RoomPhase } from "./phase";

const SETTLE_MS = 120; // lets the camera drift return to the path before the film starts
const LATE_MS = 600;
const GIVE_UP_MS = 4500;

/**
 * Plays the zoom film for the current phase and reports where the camera is along its path.
 * When the film is late or broken the camera flies the same path through the live room instead.
 * `onDone` fires once per zoom.
 */
export function useFilm(phase: RoomPhase, frames: number, onDone: () => void) {
  const inRef = useRef<HTMLVideoElement>(null);
  const outRef = useRef<HTMLVideoElement>(null);
  const pictureRef = useRef<HTMLCanvasElement>(null);
  const shown = useRef(0); // film frame on screen
  const flight = useRef<number | null>(null); // when the flight without a film began
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    shown.current = 0;
    flight.current = null;
    if (phase !== "zooming-in" && phase !== "zooming-out") return;
    const video = (phase === "zooming-in" ? inRef : outRef).current!;
    const other = (phase === "zooming-in" ? outRef : inRef).current!;
    if (other.readyState > 0) other.currentTime = 0;
    let finished = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const finish = () => {
      if (finished) return;
      finished = true;
      onDone();
    };
    const fly = () => {
      if (finished || flight.current !== null || shown.current > 0) return;
      video.pause();
      flight.current = performance.now();
      timers.push(setTimeout(finish, ((frames - 1) / FILM_FPS) * 1000));
    };
    // The browser shows a <video> on its own clock, a frame ahead of the page, and RohitOS would trail the monitor.
    // Painting the frame here puts both on screen together.
    const picture = pictureRef.current!;
    const paint = (time: number) => {
      if (flight.current !== null || video.readyState < 2) return;
      if (picture.width !== video.videoWidth) [picture.width, picture.height] = [video.videoWidth, video.videoHeight];
      picture.getContext("2d", { alpha: false })!.drawImage(video, 0, 0);
      shown.current = time * FILM_FPS;
    };
    let callback = 0;
    const exact: boolean = "requestVideoFrameCallback" in HTMLVideoElement.prototype;
    const next = () => {
      callback = exact
        ? video.requestVideoFrameCallback((_, { mediaTime }) => (paint(mediaTime), next()))
        : requestAnimationFrame(() => (paint(video.currentTime), next()));
    };
    next();
    video.addEventListener("ended", finish);
    video.addEventListener("error", fly);
    timers.push(
      setTimeout(() => (video.error ? fly() : video.play().catch(fly)), SETTLE_MS),
      setTimeout(fly, LATE_MS),
      setTimeout(finish, GIVE_UP_MS),
    );
    return () => {
      finished = true;
      timers.forEach(clearTimeout);
      if (exact) video.cancelVideoFrameCallback(callback);
      else cancelAnimationFrame(callback);
      video.removeEventListener("ended", finish);
      video.removeEventListener("error", fly);
      video.pause();
    };
  }, [phase, frames, onDone]);

  const filmFrame = useCallback((): number | null => {
    const last = frames - 1;
    if (phaseRef.current === "idle") return null;
    if (phaseRef.current === "os") return last;
    const at = flight.current === null ? shown.current : ((performance.now() - flight.current) / 1000) * FILM_FPS;
    const played = Math.min(last, at);
    return phaseRef.current === "zooming-in" ? played : last - played;
  }, [frames]);

  const filmVisible = useCallback(
    () => phaseRef.current.startsWith("zooming") && flight.current === null && shown.current > 0,
    [],
  );

  return { inRef, outRef, pictureRef, filmFrame, filmVisible };
}
