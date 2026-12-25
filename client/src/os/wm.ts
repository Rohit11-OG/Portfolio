import type { ProjectGroup } from "@/data/projects";
import type { AppId } from "./types";

export interface Win {
  id: AppId;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Place and size asked for. x, y, w and h are what fits the browser right now. */
  want: { x: number; y: number; w: number; h: number };
  z: number;
  min: boolean;
  max: boolean;
  /** Project group named by the latest request, if any. */
  group?: ProjectGroup;
  /** How often this app was asked for, so a repeated request is noticed. */
  asked: number;
}

/** vw and vh are the desktop area, without the taskbar. */
export interface WM {
  wins: Win[];
  vw: number;
  vh: number;
}

export type WMAction =
  | { type: "open"; id: AppId; w: number; h: number; group?: ProjectGroup }
  | { type: "close" | "focus" | "minimize" | "toggleMax"; id: AppId }
  | { type: "move"; id: AppId; x: number; y: number }
  | { type: "viewport"; vw: number; vh: number };

const GAP = 12;
const TITLE = 40;
const REACH = 160; // width that stays on screen: the title bar buttons plus something to grab
const CASCADE = 28;
// on a phone the welcome window leaves room for the icons: above it, or beside it when held sideways
const WELCOME_H = 290;
const ICONS_W = 330;

/** Too small for floating windows. */
const isTight = (s: WM) => s.vw < 640 || s.vh < 400;

/** Rounded, because text in a window between two pixels turns blurry. */
const clamp = (v: number, lo: number, hi: number) => Math.round(Math.max(lo, Math.min(v, hi)));

/** Lets a window hang off the sides and bottom, but never out of reach. */
const inReach = (x: number, y: number, w: number, vw: number, vh: number) => ({
  x: clamp(x, REACH - w, vw - REACH),
  y: clamp(y, 0, Math.max(0, vh - TITLE)),
});

const inView = (x: number, y: number, w: number, h: number, vw: number, vh: number) => ({
  x: clamp(x, 0, Math.max(0, vw - w)),
  y: clamp(y, 0, Math.max(0, vh - h)),
});

const patch = (s: WM, id: AppId, change: Partial<Win>): WM => ({
  ...s,
  wins: s.wins.map((w) => (w.id === id ? { ...w, ...change } : w)),
});

/** The window in front, ignoring minimized ones. */
export function topWindow(s: WM): Win | undefined {
  return s.wins.reduce<Win | undefined>((top, w) => (!w.min && (!top || w.z > top.z) ? w : top), undefined);
}

export function wmReducer(s: WM, a: WMAction): WM {
  if (a.type === "viewport") {
    const { vw, vh } = a;
    if (vw === s.vw && vh === s.vh) return s;
    const wins = s.wins.map((win) => {
      const { want } = win;
      const w = Math.min(want.w, vw - 2 * GAP);
      const h = Math.min(want.h, vh - 2 * GAP);
      const wasInView = win.x >= 0 && win.x + win.w <= s.vw && win.y + win.h <= s.vh;
      const at = wasInView ? inView(want.x, want.y, w, h, vw, vh) : inReach(want.x, want.y, w, vw, vh);
      return { ...win, ...at, w, h };
    });
    return { wins, vw, vh };
  }

  const win = s.wins.find((w) => w.id === a.id);
  const z = Math.max(0, ...s.wins.map((w) => w.z)) + 1;

  if (a.type === "open") {
    if (win) return patch(s, a.id, { z, min: false, group: a.group, asked: win.asked + 1 });
    const low = isTight(s) && a.id === "welcome";
    const w = Math.min(a.w, s.vw - (low && s.vw >= 640 ? ICONS_W : 2 * GAP));
    const h = Math.min(low ? WELCOME_H : a.h, s.vh - 2 * GAP);
    const step = (s.wins.length % 5) * CASCADE;
    const at = low
      ? { x: s.vw - w - GAP, y: s.vh - h - GAP }
      : inView((s.vw - w) / 2 + step, (s.vh - h) / 2 + step, w, h, s.vw, s.vh);
    const want = { ...at, ...(low ? { w, h } : { w: a.w, h: a.h }) };
    const max = isTight(s) && !low;
    return { ...s, wins: [...s.wins, { id: a.id, ...at, w, h, want, z, min: false, max, group: a.group, asked: 1 }] };
  }

  if (!win) return s;
  switch (a.type) {
    case "close":
      return { ...s, wins: s.wins.filter((w) => w.id !== a.id) };
    case "focus":
      return topWindow(s)?.id === a.id ? s : patch(s, a.id, { z, min: false });
    case "minimize":
      return patch(s, a.id, { min: true });
    case "toggleMax":
      return patch(s, a.id, { z, max: !win.max });
    case "move": {
      if (win.max) return s;
      const at = inReach(a.x, a.y, win.w, s.vw, s.vh);
      return patch(s, a.id, { ...at, want: { ...win.want, ...at } });
    }
  }
}
