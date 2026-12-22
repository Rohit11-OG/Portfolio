import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Vec3 } from "../manifest";
import { useSprites } from "./sprites";

const DUST = 70;
const WARM = new THREE.Color("#ffb163");
const EYE = new THREE.Color("#4cc9ff");

/** Fairy-light flicker, blinking robot eyes, and dust in the lamplight. */
export default function Glow({ bulbs, eyes }: { bulbs: Vec3[]; eyes: Vec3[] }) {
  const sprites = useSprites(bulbs.length + eyes.length + DUST);
  const lids = useRef<THREE.Group>(null);
  const blink = useRef(3);
  const dust = useMemo(
    () => Array.from({ length: DUST }, () => ({
      x: -1.1 + Math.random() * 2.2, y: 0.8 + Math.random() * 1.1, z: -0.3 + Math.random() * 0.8, s: Math.random() * 9,
    })),
    [],
  );

  useFrame(({ clock, camera }, dt) => {
    const t = clock.elapsedTime;
    blink.current -= dt;
    if (blink.current < -0.13) blink.current = 3 + Math.random() * 3;
    const closed = blink.current < 0;
    let i = 0;
    bulbs.forEach((b, n) => {
      const flicker = 0.34 + 0.16 * Math.sin(t * 1.7 + n * 2.1) * Math.sin(t * 0.9 + n);
      sprites.set(i++, b[0], b[1], b[2], 0.06, WARM, flicker);
    });
    eyes.forEach((e) => sprites.set(i++, e[0], e[1], e[2], 0.045, EYE, closed ? 0 : 0.4));
    dust.forEach((d) =>
      sprites.set(
        i++,
        d.x + 0.05 * Math.sin(t * 0.13 + d.s), 0.8 + ((d.y - 0.8 + t * 0.006) % 1.1), d.z + 0.04 * Math.cos(t * 0.11 + d.s),
        0.006, WARM, 0.13 + 0.1 * Math.sin(t * 0.7 + d.s),
      ),
    );
    sprites.commit();
    if (lids.current) {
      lids.current.visible = closed;
      lids.current.children.forEach((l) => l.quaternion.copy(camera.quaternion));
    }
  });

  return (
    <>
      <primitive object={sprites.mesh} />
      <group ref={lids} visible={false}>
        {eyes.map((e, i) => (
          <mesh key={i} position={[e[0], e[1], e[2] + 0.008]}>
            <planeGeometry args={[0.024, 0.02]} />
            <meshBasicMaterial color="#07090d" />
          </mesh>
        ))}
      </group>
    </>
  );
}
