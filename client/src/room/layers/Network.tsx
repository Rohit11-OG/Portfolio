import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Vec3 } from "../manifest";
import { useSprites } from "./sprites";

const PULSES = 14;
const TAIL = 4;
const BURST_SECONDS = 0.9;
const LAYER_COLORS = ["#ff9a3c", "#ff5a4a", "#d946ef", "#6d7dff", "#22d3ee"].map(
  (c) => new THREE.Color(c as THREE.ColorRepresentation),
);
const WHITE = new THREE.Color("#ffe9d0");

interface Pulse {
  from: THREE.Vector3;
  to: THREE.Vector3;
  layer: number;
  t: number;
  speed: number;
}

/** Signals run through the network on the wall. A new `burst` value sends one wave through every layer. */
export default function Network({ net, burst }: { net: Vec3[][]; burst: number }) {
  const layers = useMemo(() => net.map((l) => l.map((p) => new THREE.Vector3(...p))), [net]);
  const nodeCount = layers.reduce((n, l) => n + l.length, 0);
  const sprites = useSprites(nodeCount + PULSES * TAIL);
  const wave = useRef(Infinity);
  const heat = useMemo(() => layers.map((l) => l.map(() => 0)), [layers]);
  const scratch = useMemo(() => ({ v: new THREE.Vector3(), color: new THREE.Color() }), []);

  const launch = (p: Pulse) => {
    const pick = (l: THREE.Vector3[]) => l[Math.floor(Math.random() * l.length)];
    p.layer = Math.floor(Math.random() * (layers.length - 1));
    p.from = pick(layers[p.layer]);
    p.to = pick(layers[p.layer + 1]);
    p.t = -Math.random() * 0.8;
    p.speed = 1.1 + Math.random() * 0.9;
  };
  const pulses = useMemo(
    () =>
      Array.from({ length: PULSES }, () => {
        const p = {} as Pulse;
        launch(p);
        return p;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [layers],
  );

  useEffect(() => {
    if (burst > 0) wave.current = 0;
  }, [burst]);

  useFrame(({ camera, pointer, size }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const { v, color } = scratch;
    wave.current += dt / BURST_SECONDS;
    let i = 0;
    layers.forEach((layer, l) =>
      layer.forEach((p, n) => {
        v.copy(p).project(camera);
        const near = Math.hypot((v.x - pointer.x) * (size.width / size.height), v.y - pointer.y);
        const hover = Math.max(0, 1 - near / 0.22);
        const inWave = Math.max(0, 1 - Math.abs(wave.current * (layers.length + 1) - 1 - l) / 0.9);
        heat[l][n] = Math.max(heat[l][n] - dt * 2.2, 0);
        const power = 0.22 + hover * 0.8 + inWave * 1.6 + heat[l][n] * 0.7;
        sprites.set(i++, p.x, p.y, p.z, 0.045 + 0.03 * Math.min(power, 1.6), LAYER_COLORS[l], power);
      }),
    );
    for (const p of pulses) {
      p.t += dt * p.speed;
      if (p.t >= 1) {
        heat[p.layer + 1][layers[p.layer + 1].indexOf(p.to)] = 1;
        launch(p);
      }
      color.copy(LAYER_COLORS[p.layer]).lerp(WHITE, 0.45);
      for (let k = 0; k < TAIL; k++) {
        const t = p.t - k * 0.045;
        v.lerpVectors(p.from, p.to, THREE.MathUtils.clamp(t, 0, 1));
        sprites.set(i++, v.x, v.y, v.z, 0.024 - k * 0.003, color, t > 0 && p.t < 1 ? 1.1 - k * 0.27 : 0);
      }
    }
    sprites.commit();
  });

  return <primitive object={sprites.mesh} />;
}
