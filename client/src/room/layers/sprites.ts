import { useEffect, useMemo } from "react";
import * as THREE from "three";

/** A pool of soft glowing dots that always face the camera and add light to the picture. */
export class Sprites {
  readonly mesh: THREE.Mesh;
  private readonly spot: THREE.InstancedBufferAttribute; // x, y, z, size
  private readonly tint: THREE.InstancedBufferAttribute; // r, g, b already multiplied by strength

  constructor(count: number) {
    const quad = new THREE.PlaneGeometry(1, 1);
    const g = new THREE.InstancedBufferGeometry();
    g.index = quad.index;
    g.setAttribute("position", quad.getAttribute("position"));
    this.spot = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4);
    this.tint = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
    g.setAttribute("spot", this.spot);
    g.setAttribute("tint", this.tint);
    g.instanceCount = count;
    this.mesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        // Pure light: premultiplied with alpha 0 adds to whatever is below, including the film behind the canvas.
        blending: THREE.AdditiveBlending,
        premultipliedAlpha: true,
        vertexShader: /* glsl */ `
          attribute vec4 spot;
          attribute vec3 tint;
          varying vec2 vAt;
          varying vec3 vTint;
          void main() {
            vAt = position.xy * 2.0;
            vTint = tint;
            vec4 mv = viewMatrix * vec4(spot.xyz, 1.0);
            mv.xy += position.xy * spot.w;
            mv.z += 0.015; // in front of the surface it sits on
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec2 vAt;
          varying vec3 vTint;
          void main() {
            float d = length(vAt);
            float glow = pow(max(0.0, 1.0 - d), 2.4) + 0.9 * smoothstep(0.26, 0.14, d);
            gl_FragColor = vec4(vTint * glow, 0.0);
          }
        `,
      }),
    );
    this.mesh.frustumCulled = false;
  }

  set(i: number, x: number, y: number, z: number, size: number, color: THREE.Color, strength: number) {
    this.spot.setXYZW(i, x, y, z, size);
    this.tint.setXYZ(i, color.r * strength, color.g * strength, color.b * strength);
  }

  commit() {
    this.spot.needsUpdate = this.tint.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

export function useSprites(count: number): Sprites {
  const sprites = useMemo(() => new Sprites(count), [count]);
  useEffect(() => () => sprites.dispose(), [sprites]);
  return sprites;
}
