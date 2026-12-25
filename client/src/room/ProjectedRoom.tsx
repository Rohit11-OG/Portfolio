import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import type { RoomManifest } from "./manifest";

const vertexShader = /* glsl */ `
  uniform mat4 uProjector;
  varying vec4 vPicture;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPicture = uProjector * world;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

// The render is already graded and in sRGB, so it goes to the screen untouched.
const fragmentShader = /* glsl */ `
  uniform sampler2D uOn;
  uniform sampler2D uOff;
  uniform float uLamp;
  varying vec4 vPicture;
  void main() {
    vec2 uv = vPicture.xy / vPicture.w * 0.5 + 0.5;
    gl_FragColor = vec4(mix(texture2D(uOff, uv).rgb, texture2D(uOn, uv).rgb, uLamp), 1.0);
  }
`;

/** An old bulb: two short tries, then it glows up. `t` in seconds. */
function warmUp(t: number) {
  if (t < 0.06) return 0.55;
  if (t < 0.16) return 0.12;
  if (t < 0.22) return 0.75;
  if (t < 0.3) return 0.35;
  return 0.35 + 0.65 * THREE.MathUtils.smoothstep(t, 0.3, 0.9);
}

interface Props {
  manifest: RoomManifest;
  lampOn: boolean;
  /** True while flying: the film has the lamp on, so the switch must be quick and without a flicker. */
  hurry: boolean;
  /** True while the film shows behind the canvas: the room then only hides layers behind furniture. */
  depthOnly: () => boolean;
}

/** Projects the chair-view render back onto the room's own geometry, so a small camera move has real parallax. */
export default function ProjectedRoom({ manifest, lampOn, hurry, depthOnly }: Props) {
  const { scene } = useGLTF("/room/room.glb", false);
  const [on, off] = useTexture(["/room/room-on.webp", "/room/room-off.webp"]);
  const switched = useRef({ on: false, for: 0 });

  const material = useMemo(() => {
    const projector = new THREE.PerspectiveCamera(manifest.vfov, manifest.aspect, 0.05, 50);
    projector.position.fromArray(manifest.path[0].pos);
    projector.quaternion.fromArray(manifest.path[0].quat);
    projector.updateMatrixWorld();
    // the picture is wider than most screens, so it needs mipmaps to stay calm while the camera drifts
    for (const picture of [on, off]) {
      picture.minFilter = THREE.LinearMipmapLinearFilter;
      picture.anisotropy = 4;
      picture.needsUpdate = true;
    }
    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      side: THREE.DoubleSide,
      uniforms: {
        uProjector: { value: projector.projectionMatrix.clone().multiply(projector.matrixWorldInverse) },
        uOn: { value: on },
        uOff: { value: off },
        uLamp: { value: 0 },
      },
    });
  }, [manifest, on, off]);

  const mesh = useMemo(() => {
    const copy = scene.clone();
    copy.traverse((o) => {
      if (o instanceof THREE.Mesh) o.material = material;
    });
    return copy;
  }, [scene, material]);

  useFrame((_, dt) => {
    const s = switched.current;
    s.for = s.on === lampOn ? s.for + dt : 0;
    s.on = lampOn;
    const u = material.uniforms.uLamp;
    if (hurry || !lampOn) u.value = THREE.MathUtils.clamp(u.value + (lampOn ? dt : -dt) / 0.15, 0, 1);
    else if (u.value < 1) u.value = Math.max(warmUp(s.for), s.for > 0.3 ? u.value : 0);
    material.colorWrite = !depthOnly();
  });

  return (
    <>
      <primitive object={mesh} />
      {/* catches the picture wherever the mesh has a gap */}
      <mesh position={[0, 1.5, -6]} material={material}>
        <planeGeometry args={[40, 30]} />
      </mesh>
    </>
  );
}
