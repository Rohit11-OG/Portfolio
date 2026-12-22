import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { RoomManifest } from "../manifest";

const SHOW = 2; // seconds per object
const LABEL_H = 0.024;
const PX = 1200; // texture pixels per metre

type Item = RoomManifest["detections"][number];

function boxTexture({ label, w, h, color }: Item) {
  const canvas = document.createElement("canvas");
  const pad = 6;
  const labelPx = LABEL_H * PX;
  canvas.width = Math.ceil(w * PX) + pad * 2;
  canvas.height = Math.ceil(h * PX + labelPx) + pad * 2;
  const g = canvas.getContext("2d")!;
  const [x0, y0, x1, y1] = [pad, pad + labelPx, canvas.width - pad, canvas.height - pad];
  g.font = "600 19px 'JetBrains Mono', Consolas, monospace";
  g.fillStyle = color;
  g.fillRect(x0 - 2, y0 - labelPx, Math.min(g.measureText(label).width + 14, canvas.width), labelPx);
  g.fillStyle = "#04101a";
  g.fillText(label, x0 + 5, y0 - 8);
  const c = Math.min(34, (x1 - x0) / 3, (y1 - y0) / 3);
  g.strokeStyle = color;
  g.lineWidth = 4;
  for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
    g.beginPath();
    g.moveTo(x + sx * c, y);
    g.lineTo(x, y);
    g.lineTo(x, y + sy * c);
    g.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.encoding = THREE.sRGBEncoding;
  return { texture, width: canvas.width / PX, height: canvas.height / PX };
}

/** Scripted detection boxes around objects on the desk, one after another. */
export default function Detections({ items, on }: { items: Item[]; on: boolean }) {
  // a little air around each object, and room for the label on narrow ones
  const boxes = useMemo(
    () => items.map((d) => boxTexture({ ...d, w: Math.max(d.w + 0.03, d.label.length * 0.0105), h: d.h + 0.03 })),
    [items],
  );
  useEffect(() => () => boxes.forEach((b) => b.texture.dispose()), [boxes]);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ camera, clock }) => {
    const t = (clock.elapsedTime / SHOW) % items.length;
    meshes.current.forEach((m, i) => {
      if (!m) return;
      const age = (t - i + items.length) % items.length; // 0..1 while it is this object's turn
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = on && age < 1 ? Math.min(1, age * 8, (1 - age) * 8) : 0;
      m.visible = mat.opacity > 0;
      m.quaternion.copy(camera.quaternion);
      m.scale.setScalar(1 + 0.25 * Math.max(0, 1 - age * 7));
    });
  });

  return (
    <>
      {items.map((d, i) => (
        <mesh
          key={d.label}
          ref={(m) => (meshes.current[i] = m)}
          position={[d.center[0], d.center[1] + LABEL_H / 2, d.center[2]]}
          renderOrder={5}
        >
          <planeGeometry args={[boxes[i].width, boxes[i].height]} />
          <meshBasicMaterial map={boxes[i].texture} transparent depthTest={false} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}
