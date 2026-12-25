export interface Env {
  width: number;
  height: number;
  webgl: boolean;
  reducedMotion: boolean;
}

export const roomAllowed = (e: Env): boolean =>
  e.webgl && !e.reducedMotion && e.width >= 768 && e.width / e.height >= 1.2;

export const prefersReducedMotion = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let webgl: boolean | undefined;

function hasWebGL(): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

export function readEnv(): Env {
  webgl ??= hasWebGL();
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    webgl,
    reducedMotion: prefersReducedMotion(),
  };
}
