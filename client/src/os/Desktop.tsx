import { memo, useCallback, useEffect, useLayoutEffect, useReducer, useRef } from "react";
import { APPS } from "./apps";
import Taskbar from "./Taskbar";
import Wallpaper from "./Wallpaper";
import Window from "./Window";
import type { AppId, AppProps, OpenRequest } from "./types";
import { topWindow, wmReducer } from "./wm";
import "./os.css";

const ICONS: AppId[] = ["projects", "resume", "experience", "skills", "assistant", "about", "education", "contact"];

interface Props {
  /** Off while the room shows. RohitOS stays mounted, so windows and the chat survive a trip back. */
  active: boolean;
  /** What to open each time RohitOS becomes active. */
  request: OpenRequest | null;
  onBack(): void;
}

// memo: dragging a window re-renders the desktop for every pointer move, but never the apps
const Content = memo(function Content({ id, ...props }: AppProps & { id: AppId }) {
  const { Component } = APPS[id];
  return <Component {...props} />;
});

export default function Desktop({ active, request, onBack }: Props) {
  const [wm, dispatch] = useReducer(wmReducer, { wins: [], vw: 1280, vh: 720 });
  const area = useRef<HTMLDivElement>(null);
  const icons = useRef<Partial<Record<AppId, HTMLButtonElement | null>>>({});
  const windows = useRef<Partial<Record<AppId, HTMLElement | null>>>({});
  const lastTop = useRef<AppId>("projects");
  const top = topWindow(wm);
  const topId = top?.id;

  const open = useCallback(({ app, group }: OpenRequest) => {
    const { w, h } = APPS[app];
    dispatch({ type: "open", id: app, w, h, group });
  }, []);

  const close = useCallback((id: AppId) => {
    const shrink = { opacity: [1, 0], transform: ["none", "scale(0.92)"] };
    const done = () => dispatch({ type: "close", id });
    windows.current[id]?.animate(shrink, { duration: 130, easing: "ease-in" }).finished.then(done, done);
  }, []);

  const focusWindow = (id: AppId) =>
    windows.current[id]?.querySelector<HTMLElement>(".os-body")?.focus({ preventScroll: true });

  useLayoutEffect(() => {
    const el = area.current!;
    const measure = () => dispatch({ type: "viewport", vw: el.clientWidth, vh: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Focus follows the front window. With none left it goes to the icon of the last one.
  const focusFront = () => {
    if (!topId) return (icons.current[lastTop.current] ?? icons.current.projects)?.focus({ preventScroll: true });
    lastTop.current = topId;
    if (!windows.current[topId]?.contains(document.activeElement)) focusWindow(topId);
  };

  // Focusing a window also raises it, so on arrival either open the request or restore focus, never both.
  useEffect(() => {
    if (!active) return;
    if (request) open(request);
    else focusFront();
  }, [active, request, open]);

  useEffect(() => {
    if (active) focusFront();
  }, [topId, top?.asked]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.repeat || e.defaultPrevented) return;
      if (!topId) onBack();
      // the first Escape only leaves the field, so a half-written message is not lost
      else if ((e.target as Element).matches?.("input, textarea")) focusWindow(topId);
      else close(topId);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, topId, close, onBack]);

  return (
    <div className="rohitos dark" data-active={active}>
      <div className="os-screen">
        <Wallpaper />
        <div ref={area} className="os-area">
          <nav aria-label="Apps" className="os-icons">
            {ICONS.map((id) => {
              const { title, icon: Icon, color } = APPS[id];
              return (
                <button
                  key={id}
                  ref={(el) => (icons.current[id] = el)}
                  type="button"
                  className="os-icon"
                  style={{ "--tile": color } as React.CSSProperties}
                  onClick={() => open({ app: id })}
                >
                  <span className="os-tile">
                    <Icon aria-hidden="true" />
                  </span>
                  {title}
                </button>
              );
            })}
          </nav>
          {wm.wins.map((win) => (
            <Window
              key={win.id}
              ref={(el) => (windows.current[win.id] = el)}
              win={win}
              top={win.id === topId}
              dispatch={dispatch}
              onClose={close}
            >
              <Content id={win.id} group={win.group} asked={win.asked} open={open} />
            </Window>
          ))}
        </div>
        <Taskbar wins={wm.wins} topId={topId} dispatch={dispatch} open={open} onBack={onBack} />
      </div>
    </div>
  );
}
