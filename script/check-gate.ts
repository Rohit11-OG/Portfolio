import assert from "node:assert/strict";
import { canRender3D, roomAllowed } from "../client/src/lib/canRunRoom";

const ok = { width: 1440, height: 900, webgl: true, reducedMotion: false };
assert.equal(roomAllowed(ok), true);
assert.equal(roomAllowed({ ...ok, width: 768, height: 640 }), true);
assert.equal(roomAllowed({ ...ok, width: 767, height: 500 }), false);
assert.equal(roomAllowed({ ...ok, width: 800, height: 1000 }), false);
assert.equal(roomAllowed({ ...ok, webgl: false }), false);
assert.equal(roomAllowed({ ...ok, reducedMotion: true }), false);
assert.equal(canRender3D({ ...ok, width: 400 }), true);
assert.equal(canRender3D({ ...ok, webgl: false }), false);
assert.equal(canRender3D({ ...ok, reducedMotion: true }), false);
console.log("gate ok");
