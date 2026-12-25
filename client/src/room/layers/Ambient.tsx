import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { RoomManifest } from "../manifest";

const NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
`;

const STEAM = /* glsl */ `
  void main() {
    float up = vUv.y;
    float sway = (noise(vec2(up * 2.5 - uTime * 0.35, 3.0)) - 0.5) * 0.55 * up;
    float x = (vUv.x - 0.5 - sway) * 2.0;
    float wisp = noise(vec2(x * 3.0 + 7.0, up * 3.2 - uTime * 0.55)) * noise(vec2(x * 6.0, up * 5.0 - uTime * 0.9));
    float body = exp(-x * x * mix(26.0, 6.0, up)) * smoothstep(0.0, 0.12, up) * smoothstep(1.0, 0.35, up);
    gl_FragColor = vec4(vec3(1.0, 0.86, 0.72) * body * smoothstep(0.08, 0.5, wisp) * 0.42, 0.0);
  }
`;

// windows that switch on and off, and now and then a shooting star
const CITY = /* glsl */ `
  void main() {
    vec2 grid = vec2(64.0, 74.0);
    vec2 cell = floor(vUv * grid), at = fract(vUv * grid) - 0.5;
    float pick = step(0.965, hash(cell)) * smoothstep(0.62, 0.3, vUv.y);
    float beat = smoothstep(0.55, 0.9, sin(uTime * (0.25 + hash(cell + 4.0)) + hash(cell + 9.0) * 6.28));
    vec3 light = mix(vec3(1.0, 0.72, 0.38), vec3(0.6, 0.78, 1.0), step(0.7, hash(cell + 2.0)));
    vec3 color = light * pick * beat * smoothstep(0.55, 0.1, length(at)) * 0.75;
    float round = floor(uTime / 9.0), t = fract(uTime / 9.0) * 9.0;
    vec2 head = vec2(0.12 + 0.3 * hash(vec2(round, 1.0)) + t * 0.42, 0.84 + 0.1 * hash(vec2(round, 2.0)) - t * 0.13);
    vec2 dir = normalize(vec2(0.42, -0.13)), d = vUv - head;
    float along = dot(d, dir), off = abs(d.x * dir.y - d.y * dir.x);
    color += vec3(0.9, 0.92, 1.0) * smoothstep(-0.14, 0.0, along) * step(along, 0.0) * smoothstep(0.0035, 0.0, off) * smoothstep(0.9, 0.5, t);
    gl_FragColor = vec4(color, 0.0);
  }
`;

const KEYS = /* glsl */ `
  void main() {
    vec3 color = 0.5 + 0.5 * cos(6.2832 * (vUv.x * 0.7 - uTime * 0.12) + vec3(0.2, 2.6, 4.4));
    float edge = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
    gl_FragColor = vec4(color * edge * pow(vUv.y, 2.2) * 0.6, 0.0);
  }
`;

const glow = (body: string, uTime: { value: number }) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    // pure light, like the sprites: works over the picture and over the film
    blending: THREE.AdditiveBlending,
    premultipliedAlpha: true,
    uniforms: { uTime },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform float uTime; varying vec2 vUv; ${NOISE} ${body}`,
  });

/** Small signs of life: steam over the coffee, lights in the city, colour running under the keyboard. */
export default function Ambient({ detections }: { detections: RoomManifest["detections"] }) {
  const time = useMemo(() => ({ value: 0 }), []);
  const [steam, city, keys] = useMemo(() => [STEAM, CITY, KEYS].map((s) => glow(s, time)), [time]);
  const wisp = useRef<THREE.Mesh>(null);
  const mug = detections.find((d) => d.label.startsWith("coffee"))!;

  useFrame(({ camera }, dt) => {
    time.value += dt;
    wisp.current?.quaternion.copy(camera.quaternion);
  });

  // The city and keyboard sit where room-src/room.py puts them.
  return (
    <>
      <mesh ref={wisp} position={[mug.center[0] - 0.012, mug.center[1] + mug.h / 2 + 0.075, mug.center[2]]} material={steam}>
        <planeGeometry args={[0.1, 0.17]} />
      </mesh>
      <mesh position={[1.5, 1.72, -2.13]} material={city}>
        <planeGeometry args={[1.9, 2.2]} />
      </mesh>
      <mesh position={[-0.049, 0.7505, 0.146]} rotation={[-Math.PI / 2, 0, 0.02]} material={keys}>
        <planeGeometry args={[0.42, 0.05]} />
      </mesh>
    </>
  );
}
