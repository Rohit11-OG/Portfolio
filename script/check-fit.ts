import assert from "node:assert/strict";
import { coverVfov } from "../client/src/room/fit";

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} != ${b}`);
near(coverVfov(40, 1.6, 1.6), 40);
near(coverVfov(40, 1.6, 1.2), 40);
near(coverVfov(40, 1.6, 2.0), (2 * Math.atan((Math.tan((20 * Math.PI) / 180) * 1.6) / 2.0) * 180) / Math.PI);
console.log("fit ok");
