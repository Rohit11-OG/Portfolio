import { memo } from "react";

// The same wave as on the monitor in the rendered room (room-src/tex.py), one period longer than the
// screen, so sliding it by exactly one period loops without a seam.
const PERIOD = 2 * Math.PI * 260;
const WIDTH = 1920 + PERIOD;

const line = (i: number) => {
  let d = "";
  for (let x = 0; x < WIDTH + 20; x += 20) {
    d += `${x ? "L" : "M"}${x} ${(700 + i * 24 + Math.sin(x / 260 + i * 0.35) * 120).toFixed(1)}`;
  }
  return d;
};
const lines = Array.from({ length: 16 }, (_, i) => line(i));
const sheets = [lines.filter((_, i) => i % 2 === 0).join(""), lines.filter((_, i) => i % 2 === 1).join("")];

export default memo(function Wallpaper() {
  return (
    <div className="os-wallpaper" aria-hidden="true">
      <i className="os-aurora" />
      <i className="os-aurora" />
      <i className="os-aurora" />
      {sheets.map((d, i) => (
        <svg
          key={i}
          className="os-waves"
          viewBox={`0 0 ${WIDTH} 1080`}
          preserveAspectRatio="none"
          style={{ width: `${(WIDTH / 1920) * 100}%`, "--loop": `${(-PERIOD / WIDTH) * 100}%` } as React.CSSProperties}
        >
          <path d={d} />
        </svg>
      ))}
    </div>
  );
});
