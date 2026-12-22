import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { PerspectiveCamera, Vector3 } from "three";
import type { Pose, RoomManifest, Vec3 } from "../client/src/room/manifest";

const dir = new URL("../client/public/room/", import.meta.url);
const m: RoomManifest = JSON.parse(readFileSync(new URL("room.json", dir), "utf8"));

const numbers = (v: unknown): number[] =>
  typeof v === "number" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(numbers) : [];
assert.ok(numbers(m).every(Number.isFinite));
assert.equal(m.path.length, 54);
assert.deepEqual(m.net.map((l) => l.length), [4, 6, 7, 6, 3]);
assert.deepEqual([m.fans.length, m.eyes.length, m.detections.length], [3, 2, 4]);
assert.deepEqual(
  Object.keys(m.hotspots).sort(),
  ["certs", "lamp", "loss", "monitor", "network", "note", "rig", "robot", "webcam"],
);

function project(pose: Pose, p: Vector3) {
  const cam = new PerspectiveCamera(m.vfov, m.aspect, 0.01, 50);
  cam.position.fromArray(pose.pos);
  cam.quaternion.fromArray(pose.quat);
  cam.updateMatrixWorld();
  return p.clone().project(cam);
}
const inFrame = (v: Vector3) => Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && v.z < 1;
for (const [id, h] of Object.entries(m.hotspots)) {
  assert.ok(inFrame(project(m.path[0], new Vector3(...h.center))), `${id} is outside the chair view`);
}

const { os } = m.screens;
const right = new Vector3(os.w / 2, 0, 0), top = new Vector3(0, os.h / 2, 0);
const at = (v: Vector3) => {
  const q = new PerspectiveCamera().quaternion.fromArray(os.quat);
  return project(m.path[53], v.clone().applyQuaternion(q).add(new Vector3(...(os.pos as Vec3))));
};
const width = Math.abs(at(right).x - at(right.clone().negate()).x) / 2;
const height = Math.abs(at(top).y - at(top.clone().negate()).y) / 2;
assert.ok(Math.max(width, height) >= 0.95, `screen covers only ${width.toFixed(2)} x ${height.toFixed(2)}`);

const kb = (f: string) => statSync(new URL(f, dir)).size / 1024;
const first = ["room-on.webp", "room.glb", "room.json", "os-idle.webp"].reduce((n, f) => n + kb(f), 0);
const total = readdirSync(dir).reduce((n, f) => n + kb(f), 0);
for (const f of ["room-off.webp", "poster.webp", "zoom-in.mp4", "zoom-out.mp4"]) assert.ok(kb(f) > 1, f);
assert.ok(first <= 3 * 1024, `first load is ${first.toFixed(0)} KB`);
assert.ok(total <= 8 * 1024, `total is ${total.toFixed(0)} KB`);
console.log(`room ok (first load ${first.toFixed(0)} KB, total ${total.toFixed(0)} KB)`);
