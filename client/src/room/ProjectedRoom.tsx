import { useEffect, useMemo, useRef } from "react";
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

interface Props {
  manifest: RoomManifest;
  lampOn: boolean;
  /** True while the film shows behind the canvas: the room then only hides layers behind furniture. */
  depthOnly: () => boolean;
}

/** Projects the chair-view render back onto the room's own geometry, so a small camera move has real parallax. */
export default function ProjectedRoom({ manifest, lampOn, depthOnly }: Props) {
  const { scene } = useGLTF("/room/room.glb", false);
  const on = useTexture("/room/room-on.webp");
  const offReady = useRef(false);

  const material = useMemo(() => {
    const projector = new THREE.PerspectiveCamera(manifest.vfov, manifest.aspect, 0.05, 50);
    projector.position.fromArray(manifest.path[0].pos);
    projector.quaternion.fromArray(manifest.path[0].quat);
    projector.updateMatrixWorld();
    on.generateMipmaps = false;
    on.minFilter = THREE.LinearFilter;
    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      side: THREE.DoubleSide,
      uniforms: {
        uProjector: { value: projector.projectionMatrix.clone().multiply(projector.matrixWorldInverse) },
        uOn: { value: on },
        uOff: { value: on },
        uLamp: { value: 1 },
      },
    });
  }, [manifest, on]);

  // The lamp-off picture is not needed for the first view, so it loads afterwards.
  useEffect(() => {
    const off = new THREE.TextureLoader().load("/room/room-off.webp", (t) => {
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
      material.uniforms.uOff.value = t;
      offReady.current = true;
    });
    return () => off.dispose();
  }, [material]);

  const mesh = useMemo(() => {
    const copy = scene.clone();
    copy.traverse((o) => {
      if (o instanceof THREE.Mesh) o.material = material;
    });
    return copy;
  }, [scene, material]);

  useFrame((_, dt) => {
    const u = material.uniforms.uLamp;
    if (offReady.current) u.value = THREE.MathUtils.clamp(u.value + (lampOn ? dt : -dt) / 0.3, 0, 1);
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
