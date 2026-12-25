import { useMemo, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { HotspotId, RoomManifest } from "./manifest";

export const HOTSPOT_ORDER: HotspotId[] = [
  "monitor", "network", "loss", "webcam", "rig", "certs", "robot", "note", "lamp",
];
const ON_TOP: HotspotId[] = ["webcam", "note"]; // small ones that sit on the monitor
const MIN_PX = 32;

export type HotspotRefs = MutableRefObject<Partial<Record<HotspotId, HTMLButtonElement | null>>>;

/** Inside the canvas: keeps each HTML button over its object. */
export function HotspotTracker({ manifest, refs }: { manifest: RoomManifest; refs: HotspotRefs }) {
  const corners = useMemo(
    () =>
      HOTSPOT_ORDER.map((id) => {
        const { center: c, size: s } = manifest.hotspots[id];
        const list: THREE.Vector3[] = [];
        for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5])
          list.push(new THREE.Vector3(c[0] + x * s[0], c[1] + y * s[1], c[2] + z * s[2]));
        return { id, list };
      }),
    [manifest],
  );
  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, size }) => {
    for (const { id, list } of corners) {
      const el = refs.current[id];
      if (!el) continue;
      let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
      for (const p of list) {
        v.copy(p).project(camera);
        const x = ((v.x + 1) / 2) * size.width;
        const y = ((1 - v.y) / 2) * size.height;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      const w = Math.max(MIN_PX, x1 - x0);
      const h = Math.max(MIN_PX, y1 - y0);
      el.style.transform = `translate(${(x0 + x1 - w) / 2}px, ${(y0 + y1 - h) / 2}px)`;
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      // the name reads these to stay on screen when the object is partly outside
      el.style.setProperty("--cx", `${(x0 + x1) / 2}px`);
      el.style.setProperty("--y", `${(y0 + y1 - h) / 2}px`);
      const outside = x1 <= 0 || y1 <= 0 || x0 >= size.width || y0 >= size.height;
      el.style.visibility = outside ? "hidden" : "";
    }
  });
  return null;
}

interface Props {
  manifest: RoomManifest;
  refs: HotspotRefs;
  active: boolean;
  onPick(id: HotspotId): void;
}

export default function Hotspots({ manifest, refs, active, onPick }: Props) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ visibility: active ? "visible" : "hidden" }}>
      {HOTSPOT_ORDER.map((id) => (
        <button
          key={id}
          ref={(el) => (refs.current[id] = el)}
          type="button"
          className="room-hotspot group"
          style={{ zIndex: ON_TOP.includes(id) ? 2 : 1 }}
          onClick={() => onPick(id)}
          data-testid={`hotspot-${id}`}
        >
          <span className="room-hotspot-name">{manifest.hotspots[id].name}</span>
        </button>
      ))}
    </div>
  );
}
