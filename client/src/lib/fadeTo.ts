import type { MouseEvent } from "react";
import { flushSync } from "react-dom";
import { prefersReducedMotion } from "./canRunRoom";

/** Click handler for links between the room and the classic page: blends one page into the other where the browser can. */
export const fadeTo = (navigate: (to: string) => void, to: string) => (e: MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !("startViewTransition" in document) || prefersReducedMotion()) return;
  e.preventDefault(); // wouter then leaves the click alone
  document.startViewTransition(() => flushSync(() => navigate(to)));
};
