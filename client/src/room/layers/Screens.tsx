import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { RoomManifest } from "../manifest";

const DRAW = 9; // seconds
const HOLD = 2;
const EPOCHS = 50;
const W = 896;
const H = 560;

function drawLoss(g: CanvasRenderingContext2D, progress: number) {
  g.fillStyle = "#090b14";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "#20263a";
  g.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) {
    g.beginPath();
    g.moveTo(76, 92 + i * 63);
    g.lineTo(W - 36, 92 + i * 63);
    g.stroke();
  }
  g.font = "28px 'JetBrains Mono', Consolas, monospace";
  g.fillStyle = "#becdf0";
  g.fillText("training loss", 76, 56);
  g.textAlign = "right";
  g.fillText(`epoch ${Math.max(1, Math.round(progress * EPOCHS))}/${EPOCHS}`, W - 36, 56);
  g.textAlign = "left";
  for (const [color, lift, noise, seed] of [["#28c8e1", 0, 9, 1], ["#f58c46", -30, 15, 7]] as const) {
    g.strokeStyle = color;
    g.lineWidth = 5;
    g.lineJoin = "round";
    g.beginPath();
    let x = 0;
    let y = 0;
    for (let k = 0; k <= progress * 120; k++) {
      x = 78 + k * 6.45;
      y = 118 + lift + 330 * (1 - Math.exp(-k / 27)) + noise * Math.sin(k * 2.3 + seed) * Math.sin(k * 0.9 + seed * 3);
      g.lineTo(x, y);
    }
    g.stroke();
    if (progress < 1) {
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(x, y, 6, 0, 7);
      g.fill();
    }
  }
}

/** The second screen draws a loss curve; the main one gets a slow moving sheen. Both are decoration. */
export default function Screens({ screens }: { screens: RoomManifest["screens"] }) {
  const { os, loss } = screens;
  const { ctx, texture } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = 8;
    return { ctx: canvas.getContext("2d")!, texture };
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  const time = useRef({ t: DRAW * 0.6, since: 1 });

  const sheen = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        premultipliedAlpha: true,
        uniforms: { uTime: { value: 0 } },
        vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            float at = fract(uTime * 0.11) * 2.4 - 0.7;
            float band = exp(-pow((vUv.x + vUv.y * 0.35 - at) * 5.0, 2.0));
            float breathe = 0.5 + 0.5 * sin(uTime * 1.3);
            gl_FragColor = vec4(vec3(0.42, 0.36, 1.0) * (band * 0.16 + breathe * 0.035), 0.0);
          }
        `,
      }),
    [],
  );

  useFrame((_, dt) => {
    sheen.uniforms.uTime.value += dt;
    const s = time.current;
    s.t = (s.t + dt) % (DRAW + HOLD);
    s.since += dt;
    if (s.since < 1 / 15) return;
    s.since = 0;
    drawLoss(ctx, Math.min(1, s.t / DRAW));
    texture.needsUpdate = true;
  });

  return (
    <>
      <group position={os.pos} quaternion={os.quat}>
        <mesh position-z={0.001} material={sheen}>
          <planeGeometry args={[os.w, os.h]} />
        </mesh>
      </group>
      <group position={loss.pos} quaternion={loss.quat}>
        <mesh position-z={0.0015}>
          <planeGeometry args={[loss.w, loss.h]} />
          <meshBasicMaterial map={texture} color="#d8d8e0" />
        </mesh>
      </group>
    </>
  );
}
