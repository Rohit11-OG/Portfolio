import assert from "node:assert/strict";
import { phaseReducer, type PhaseState } from "../client/src/room/phase";

const idle: PhaseState = { phase: "idle", pending: null };
const robot = { app: "projects", group: "cv" } as const;

const zooming = phaseReducer(idle, { type: "enter", open: robot });
assert.deepEqual(zooming, { phase: "zooming-in", pending: robot });
assert.equal(phaseReducer(zooming, { type: "enter", open: { app: "contact" } }), zooming);
assert.equal(phaseReducer(zooming, { type: "back" }), zooming);
const os = phaseReducer(zooming, { type: "filmDone" });
assert.deepEqual(os, { phase: "os", pending: robot });
const out = phaseReducer(os, { type: "back" });
assert.deepEqual(out, { phase: "zooming-out", pending: null });
assert.deepEqual(phaseReducer(out, { type: "filmDone" }), idle);
assert.equal(phaseReducer(idle, { type: "back" }), idle);
assert.equal(phaseReducer(idle, { type: "filmDone" }), idle);
console.log("phase ok");
