import assert from "node:assert/strict";
import { pinToQuad, type Point } from "../client/src/room/pin";

const apply = (m: number[], [x, y]: Point) => {
  const w = m[3] * x + m[7] * y + m[15];
  return [(m[0] * x + m[4] * y + m[12]) / w, (m[1] * x + m[5] * y + m[13]) / w];
};
const rect = [10, 10, 1580, 878];
const corners: Point[] = [[10, 10], [1590, 10], [1590, 888], [10, 888]];
const quads: Point[][] = [corners, [[400, 210], [905, 190], [930, 520], [380, 505]], [[-40, -9], [1650, 2], [1640, 930], [-35, 921]]];
for (const quad of quads) {
  const m = pinToQuad(rect, quad);
  corners.forEach((c, i) => apply(m, c).forEach((n, k) => assert.ok(Math.abs(n - quad[i][k]) < 1e-6, `${n} != ${quad[i][k]}`)));
}
// pinned to its own place, the element must not move at all, or the end of the zoom would jump
const same = pinToQuad(rect, corners);
[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1].forEach((n, i) => assert.ok(Math.abs(same[i] - n) < 1e-9));
console.log("pin ok");
