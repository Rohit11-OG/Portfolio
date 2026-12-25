import { forwardRef, useEffect, useState, type Dispatch } from "react";
import { Armchair, Sparkles } from "lucide-react";
import { APPS } from "./apps";
import type { AppId, OpenRequest } from "./types";
import type { Win, WMAction } from "./wm";

interface Props {
  wins: Win[];
  topId?: AppId;
  dispatch: Dispatch<WMAction>;
  open(request: OpenRequest): void;
  onBack?(): void;
}

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <time className="px-3 text-sm tabular-nums" title={now.toLocaleDateString(undefined, { dateStyle: "full" })}>
      {now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
    </time>
  );
}

export default forwardRef<HTMLElement, Props>(function Taskbar({ wins, topId, dispatch, open, onBack }, ref) {
  return (
    <nav ref={ref} aria-label="Taskbar" className="os-taskbar">
      <button type="button" className="os-start" onClick={() => open({ app: "welcome" })}>
        <Sparkles aria-hidden="true" /> <span>RohitOS</span>
      </button>
      <div className="flex min-w-0 flex-1 gap-1">
        {wins.map(({ id }) => {
          const { title, icon: Icon, color } = APPS[id];
          const top = id === topId;
          return (
            <button
              key={id}
              type="button"
              className="os-task"
              data-task={id}
              aria-pressed={top}
              aria-label={title}
              title={title}
              style={{ "--tile": color } as React.CSSProperties}
              onClick={() => dispatch({ type: top ? "minimize" : "focus", id })}
            >
              <Icon aria-hidden="true" />
              <span className="truncate">{title}</span>
            </button>
          );
        })}
      </div>
      {onBack && (
        <button type="button" className="os-back" onClick={onBack}>
          <Armchair aria-hidden="true" /> Back to room
        </button>
      )}
      <Clock />
    </nav>
  );
});
