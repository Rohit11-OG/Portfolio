import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { RoomManifest } from "../manifest";

const BLADES = 9;

function bladeGeometry(r: number) {
  const s = new THREE.Shape();
  s.moveTo(0.3 * r, -0.05 * r);
  s.quadraticCurveTo(0.65 * r, -0.2 * r, 0.9 * r, -0.02 * r);
  s.lineTo(0.88 * r, 0.24 * r);
  s.quadraticCurveTo(0.6 * r, 0.05 * r, 0.3 * r, 0.12 * r);
  return new THREE.ShapeGeometry(s, 6);
}

/** Spinning fan blades. A new `boost` value speeds them up for two seconds. */
export default function Fans({ fans, boost }: { fans: RoomManifest["fans"]; boost: number }) {
  const spinners = useRef<(THREE.Group | null)[]>([]);
  const state = useRef({ speed: 5, left: 0 });
  const blade = useMemo(() => bladeGeometry(fans[0].r), [fans]);
  const materials = useMemo(
    () =>
      fans.map(
        (f) =>
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(f.color as THREE.ColorRepresentation).multiplyScalar(0.4),
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
      ),
    [fans],
  );

  useEffect(() => {
    if (boost > 0) state.current.left = 2;
  }, [boost]);

  useFrame(({ clock }, dt) => {
    const s = state.current;
    s.left = Math.max(0, s.left - dt);
    s.speed += ((s.left > 0 ? 26 : 5) - s.speed) * Math.min(1, dt * 3);
    spinners.current.forEach((g, i) => {
      if (g) g.rotation.z -= s.speed * dt * (i % 2 ? 0.92 : 1);
      materials[i].opacity = 0.55 + 0.2 * Math.sin(clock.elapsedTime * 1.6 + i * 2) + (s.left > 0 ? 0.2 : 0);
    });
  });

  return (
    <>
      {fans.map((f, i) => (
        <group key={i} position={f.pos} quaternion={f.quat}>
          <group ref={(g) => (spinners.current[i] = g)}>
            {Array.from({ length: BLADES }, (_, b) => (
              <mesh key={b} geometry={blade} material={materials[i]} rotation-z={(b / BLADES) * Math.PI * 2} />
            ))}
          </group>
        </group>
      ))}
    </>
  );
}
