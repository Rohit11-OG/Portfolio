import type { OpenRequest } from "@/os/types";

export type RoomPhase = "idle" | "zooming-in" | "os" | "zooming-out";

export interface PhaseState {
  phase: RoomPhase;
  /** What RohitOS should open when the zoom ends. */
  pending: OpenRequest | null;
}

export type PhaseEvent =
  | { type: "enter"; open: OpenRequest | null }
  | { type: "filmDone" }
  | { type: "back" };

export function phaseReducer(s: PhaseState, e: PhaseEvent): PhaseState {
  if (e.type === "enter" && s.phase === "idle") return { phase: "zooming-in", pending: e.open };
  if (e.type === "back" && s.phase === "os") return { phase: "zooming-out", pending: null };
  if (e.type === "filmDone" && s.phase === "zooming-in") return { ...s, phase: "os" };
  if (e.type === "filmDone" && s.phase === "zooming-out") return { phase: "idle", pending: null };
  return s;
}
