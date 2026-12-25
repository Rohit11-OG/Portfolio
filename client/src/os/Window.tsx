import { forwardRef, useLayoutEffect, useRef, useState, type Dispatch, type ReactNode } from "react";
import { Copy, Minus, Square, X } from "lucide-react";
import { APPS } from "./apps";
import type { AppId } from "./types";
import type { Win, WMAction } from "./wm";

interface Props {
  win: Win;
  top: boolean;
  /** Already on the monitor in the room, so it must not pop up again. */
  still: boolean;
  dispatch: Dispatch<WMAction>;
  onClose(id: AppId): void;
  iconAt(id: AppId): { x: number; y: number } | null;
  taskAt(id: AppId): { x: number; y: number } | null;
  children: ReactNode;
}

const onButton = (e: { target: EventTarget }) => !!(e.target as Element).closest("button");

/** A draggable window. The ref is the whole window; its body is what takes focus, so arrow keys scroll it. */
export default forwardRef<HTMLElement, Props>(function Window({ win, top, still, dispatch, onClose, iconAt, taskAt, children }, ref) {
  const { id, x, y, w, h, z, min, max } = win;
  const { title, icon: Icon } = APPS[id];
  // where inside the window the title bar was grabbed
  const [grab, setGrab] = useState<{ x: number; y: number } | null>(null);
  const [arrived] = useState(still);
  const frame = useRef<HTMLElement | null>(null);

  // a new window grows out of its icon; a minimized one shrinks into its taskbar button
  const aim = (name: string, at: { x: number; y: number } | null) => {
    if (!at) return;
    frame.current!.style.setProperty(`--${name}-x`, `${at.x - x - w / 2}px`);
    frame.current!.style.setProperty(`--${name}-y`, `${at.y - y - h / 2}px`);
  };
  useLayoutEffect(() => aim("from", iconAt(id)), []);
  useLayoutEffect(() => {
    if (min) aim("task", taskAt(id));
  }, [min]);

  const raise = () => dispatch({ type: "focus", id });

  return (
    <section
      ref={(el) => {
        frame.current = el;
        if (typeof ref === "function") ref(el);
      }}
      role="dialog"
      aria-labelledby={`os-title-${id}`}
      className="os-window"
      data-still={arrived}
      data-top={top}
      data-min={min}
      data-max={max}
      data-grabbed={!!grab}
      style={max ? { zIndex: z } : { zIndex: z, left: x, top: y, width: w, height: h }}
      onPointerDownCapture={raise}
      onFocusCapture={raise}
    >
      <header
        className="os-titlebar"
        onPointerDown={(e) => {
          if (e.button !== 0 || max || onButton(e)) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setGrab({ x: e.clientX - x, y: e.clientY - y });
        }}
        onPointerMove={(e) => grab && dispatch({ type: "move", id, x: e.clientX - grab.x, y: e.clientY - grab.y })}
        onLostPointerCapture={() => setGrab(null)}
        onDoubleClick={(e) => !onButton(e) && dispatch({ type: "toggleMax", id })}
      >
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <h2 id={`os-title-${id}`}>{title}</h2>
        <button type="button" aria-label={`Minimize ${title}`} onClick={() => dispatch({ type: "minimize", id })}>
          <Minus />
        </button>
        <button type="button" aria-label={`${max ? "Restore" : "Maximize"} ${title}`} onClick={() => dispatch({ type: "toggleMax", id })}>
          {max ? <Copy /> : <Square />}
        </button>
        <button type="button" aria-label={`Close ${title}`} className="os-close" onClick={() => onClose(id)}>
          <X />
        </button>
      </header>
      <div className="os-body" tabIndex={0}>
        {children}
      </div>
    </section>
  );
});
