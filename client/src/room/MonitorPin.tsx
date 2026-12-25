import { useMemo, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { RoomManifest } from "./manifest";
import type { RoomPhase } from "./phase";
import { pinToQuad, type Point } from "./pin";

const { smoothstep } = THREE.MathUtils;

interface Props {
  manifest: RoomManifest;
  phase: RoomPhase;
  filmFrame: () => number | null;
  desktop: RefObject<HTMLDivElement>;
}

/** Holds the real RohitOS on the monitor while the camera flies, so there is nothing to swap when it arrives. */
export default function MonitorPin({ manifest, phase, filmFrame, desktop }: Props) {
  const corners = useMemo(() => {
    const { pos, quat, w, h } = manifest.screens.os;
    const q = new THREE.Quaternion().fromArray(quat);
    return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) =>
      new THREE.Vector3((x * w) / 2, (y * h) / 2, 0).applyQuaternion(q).add(new THREE.Vector3(...pos)),
    );
  }, [manifest]);
  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, size }) => {
    const el = desktop.current;
    const frame = filmFrame();
    if (!el || frame === null || !phase.startsWith("zooming")) return;
    const near = frame / (manifest.path.length - 1); // 0 at the chair, 1 at the monitor
    const fill = smoothstep(near, 0.7, 1); // the last part of the way it grows past the bezel to the whole page
    const glass = el.firstElementChild as HTMLElement;
    const [x, y, w, h] = [glass.offsetLeft, glass.offsetTop, glass.offsetWidth, glass.offsetHeight];
    const own: Point[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    const quad = corners.map((c, i): Point => {
      v.copy(c).project(camera);
      const at = [((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height];
      return [at[0] + (own[i][0] - at[0]) * fill, at[1] + (own[i][1] - at[1]) * fill];
    });
    el.style.transform = `matrix3d(${pinToQuad([x, y, w, h], quad).join()})`;
    el.style.opacity = String(smoothstep(near, 0.02, 0.14));
  });

  return null;
}
