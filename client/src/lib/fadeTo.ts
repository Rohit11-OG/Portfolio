import type { MouseEvent } from "react";
import { flushSync } from "react-dom";
import { prefersReducedMotion } from "./canRunRoom";

type Navigate = (to: string) => void;

/** Goes to another page and blends it in where the browser can. */
export function fade(navigate: Navigate, to: string) {
  if (!("startViewTransition" in document) || prefersReducedMotion()) return navigate(to);
  document.startViewTransition(() => flushSync(() => navigate(to)));
}

/** The same as a click handler for a link. */
export const fadeTo = (navigate: Navigate, to: string) => (e: MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault(); // wouter then leaves the click alone
  fade(navigate, to);
};
