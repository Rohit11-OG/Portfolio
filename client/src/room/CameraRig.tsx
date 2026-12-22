import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { coverVfov } from "./fit";
import type { RoomManifest } from "./manifest";

const DRIFT_X = 0.03; // metres
const DRIFT_Y = 0.015;
const LOOK_DISTANCE = 2.2; // the camera keeps facing a point this far ahead while it drifts

interface Props {
  manifest: RoomManifest;
  /** Frame along the camera path, or null when resting at the chair. */
  filmFrame: () => number | null;
}

export default function CameraRig({ manifest, filmFrame }: Props) {
  const size = useThree((s) => s.size);
  const poses = useMemo(
    () =>
      manifest.path.map((p) => ({
        pos: new THREE.Vector3().fromArray(p.pos),
        quat: new THREE.Quaternion().fromArray(p.quat),
      })),
    [manifest],
  );
  const drift = useMemo(() => ({ x: 0, y: 0, turn: new THREE.Quaternion(), euler: new THREE.Euler() }), []);

  useFrame(({ camera, pointer }, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const fov = coverVfov(manifest.vfov, manifest.aspect, size.width / size.height);
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }

    const frame = filmFrame();
    const resting = frame === null;
    const ease = 1 - Math.exp(-dt * (resting ? 3 : 40));
    drift.x += ((resting ? pointer.x * DRIFT_X : 0) - drift.x) * ease;
    drift.y += ((resting ? pointer.y * DRIFT_Y : 0) - drift.y) * ease;

    const last = poses.length - 1;
    const f = THREE.MathUtils.clamp(frame ?? 0, 0, last);
    const a = poses[Math.floor(f)];
    const b = poses[Math.min(Math.floor(f) + 1, last)];
    cam.position.lerpVectors(a.pos, b.pos, f % 1);
    cam.quaternion.slerpQuaternions(a.quat, b.quat, f % 1);
    cam.translateX(drift.x);
    cam.translateY(drift.y);
    drift.euler.set(-drift.y / LOOK_DISTANCE, drift.x / LOOK_DISTANCE, 0);
    cam.quaternion.multiply(drift.turn.setFromEuler(drift.euler));
    cam.updateMatrixWorld();
  }, -1);

  return null;
}
