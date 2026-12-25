import assert from "node:assert/strict";
import { topWindow, wmReducer, type WM, type WMAction, type Win } from "../client/src/os/wm";

const empty: WM = { wins: [], vw: 1600, vh: 852 };
const run = (s: WM, ...actions: WMAction[]) => actions.reduce(wmReducer, s);
const get = (s: WM, id: Win["id"]) => s.wins.find((w) => w.id === id)!;
const open = (id: Win["id"], extra: Partial<WMAction> = {}) =>
  ({ type: "open", id, w: 880, h: 600, ...extra }) as WMAction;

/** The title bar must stay on screen with enough room left of its buttons to grab it. */
function reachable(s: WM) {
  for (const w of s.wins) {
    const shown = Math.min(w.x + w.w, s.vw) - Math.max(w.x, 0);
    assert.ok(shown >= 80, `${w.id}: only ${shown}px of width on screen`);
    assert.ok(w.y >= 0 && w.y <= s.vh - 40, `${w.id}: title bar at ${w.y} of ${s.vh}`);
  }
}

// opening again focuses, restores and updates the group instead of adding a window
let s = run(empty, open("projects"), open("resume"));
assert.equal(s.wins.length, 2);
assert.equal(topWindow(s)?.id, "resume");
s = run(s, { type: "minimize", id: "projects" }, open("projects", { group: "cv" }));
assert.equal(s.wins.length, 2);
assert.equal(topWindow(s)?.id, "projects");
assert.equal(get(s, "projects").min, false);
assert.equal(get(s, "projects").group, "cv");
// the same request twice is still noticed, and one without a group asks for no particular tab
const asked = get(s, "projects").asked;
s = run(s, open("projects", { group: "cv" }));
assert.equal(get(s, "projects").asked, asked + 1);
s = run(s, open("projects"));
assert.equal(get(s, "projects").group, undefined);

// closing or minimizing the top window hands over to the next one
assert.equal(topWindow(run(s, { type: "close", id: "projects" }))?.id, "resume");
assert.equal(topWindow(run(s, { type: "minimize", id: "projects" }))?.id, "resume");
assert.equal(topWindow(run(s, { type: "minimize", id: "projects" }, { type: "minimize", id: "resume" })), undefined);
assert.equal(topWindow(run(s, { type: "minimize", id: "projects" }, { type: "focus", id: "projects" }))?.id, "projects");
assert.equal(topWindow(empty), undefined);

// focusing the top window changes nothing, so focus events cannot loop
assert.equal(run(s, { type: "focus", id: "projects" }), s);
assert.equal(run(s, { type: "focus", id: "contact" }), s);

// maximize and back
const before = get(s, "projects");
const max = run(s, { type: "toggleMax", id: "projects" });
assert.equal(get(max, "projects").max, true);
assert.equal(get(run(max, { type: "move", id: "projects", x: 5, y: 5 }), "projects").x, before.x);
const back = get(run(max, { type: "toggleMax", id: "projects" }), "projects");
assert.deepEqual([back.x, back.y, back.w, back.h, back.max], [before.x, before.y, before.w, before.h, false]);

// dragging far outside
for (const [x, y] of [[-5000, -5000], [5000, 5000], [-5000, 5000], [5000, -5000]])
  reachable(run(s, { type: "move", id: "projects", x, y }));

// whole pixels only, or the text in a window turns blurry
const odd = run({ ...empty, vw: 1579, vh: 829 }, open("about"), { type: "move", id: "about", x: 10.4, y: 20.6 });
assert.deepEqual([get(odd, "about").x, get(odd, "about").y], [10, 21]);
const centred = get(run({ ...empty, vw: 1579, vh: 829 }, open("about")), "about");
assert.ok(Number.isInteger(centred.x) && Number.isInteger(centred.y));

// many windows, on a normal and on a small screen
const all: Win["id"][] = ["welcome", "about", "projects", "resume", "experience", "education", "skills", "assistant", "contact"];
for (const size of [empty, { ...empty, vw: 760, vh: 460 }]) {
  const many = run(size, ...all.map((id) => open(id)));
  reachable(many);
  for (const w of many.wins) assert.ok(w.x >= 0 && w.y >= 0 && w.x + w.w <= many.vw && w.y + w.h <= many.vh, `${w.id} opens cut off`);
}

// shrinking the browser
const wide = run({ ...empty, vw: 1600, vh: 900 }, open("about"), open("skills"), { type: "move", id: "skills", x: 1400, y: 800 });
const small = run(wide, { type: "viewport", vw: 800, vh: 500 });
reachable(small);
const about = get(small, "about");
assert.ok(about.x >= 0 && about.x + about.w <= 800 && about.y + about.h <= 500, "a fully visible window stays fully visible");
assert.equal(run(small, { type: "viewport", vw: 800, vh: 500 }), small);

// a shrink is temporary: growing back gives every window its own size and place again
const grown = run(small, { type: "viewport", vw: 1600, vh: 900 });
for (const id of ["about", "skills"] as const) {
  const [now, then] = [get(grown, id), get(wide, id)];
  assert.deepEqual([now.x, now.y, now.w, now.h], [then.x, then.y, then.w, then.h], `${id} did not grow back`);
}
// a window opened or moved while small also grows, and stays on screen
const late = run(small, open("contact"), { type: "move", id: "about", x: 0, y: 0 }, { type: "viewport", vw: 1600, vh: 900 });
assert.deepEqual([get(late, "contact").w, get(late, "contact").h, get(late, "about").x, get(late, "about").w], [880, 600, 0, 880]);
reachable(late);

// on a phone apps fill the screen, and the welcome window leaves the icons free
const phone = run({ ...empty, vw: 390, vh: 780 }, open("welcome"), open("projects"));
assert.equal(get(phone, "projects").max, true);
const hello = get(phone, "welcome");
assert.deepEqual([hello.max, hello.x, hello.w, hello.y + hello.h], [false, 12, 366, 768]);
assert.ok(hello.y >= 220, `the welcome window covers the icons from ${hello.y}`);
const sideways = get(run({ ...empty, vw: 740, vh: 304 }, open("welcome")), "welcome");
assert.ok(sideways.x >= 312 && sideways.y >= 0 && sideways.x + sideways.w <= 740, `sideways it covers the icons from ${sideways.x}`);
assert.equal(get(run(empty, open("projects")), "projects").max, false);
console.log("wm ok");
