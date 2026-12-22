# AI Workspace Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn Rohit's portfolio into a realistic night workspace you enter, whose monitor zooms into RohitOS, a working desktop holding the portfolio.

**Architecture:** Blender scripts render the room and export a mesh and a JSON manifest of positions. React Three Fiber projects the render onto that mesh and draws moving layers over it; a pre-rendered film carries the camera into the monitor. RohitOS is plain React/HTML with no Three.js, and shares its content with the existing page, which moves to `/classic`.

**Tech Stack:** React 18, TypeScript, Vite 5, React Three Fiber 8 / three 0.150, drei 9, framer-motion 11, Wouter, Tailwind 3; Blender 5.3.1 and Python 3.12 with Pillow for assets.

**Spec:** `docs/superpowers/specs/2026-12-22-ai-workspace-portfolio-design.md`. The approved look is `docs/superpowers/specs/2026-12-22-approved-look.png`.

## Global Constraints

- No new npm dependencies.
- Do not copy code, art, text or models from kayzee-xp (no license). No Windows logos, sounds or wallpaper.
- Existing portfolio text does not change when it moves to shared data.
- `client/src/os/` must not import `three` or `@react-three/*`.
- Scripted visuals are never presented as live AI.
- Room shows only when: width >= 768, aspect >= 1.2, WebGL available, no reduced motion. Otherwise classic.
- At most 3 MB before the room appears; 8 MB in total, films included. 50+ FPS at 1080p on Intel Iris Xe.
- Contact address: `rohitm7298@gmail.com`. Resume URL: `/Rohit-Mandwade-Resume.pdf`.
- Work on branch `ai-workspace`. Do not push or deploy without Rohit's say-so. Leave `.vscode/` and `RohitResume Main.pdf` uncommitted.
- No test framework. Checks are `tsx` scripts in `script/` using `node:assert/strict`, run as `npx tsx script/<name>.ts`.
- `npm run check` and `npm run build` pass before every commit.

## Review Focus

1. The film stalls or cannot play: RohitOS opens anyway within 4 seconds (Task 8).
2. A second object is clicked during the zoom: ignored, and the first target opens (Task 8).
3. The browser is shrunk while windows are open: every title bar stays reachable (Task 9).
4. A contact message contains `&`, `?`, `#` or line breaks: it arrives intact in the email draft (Task 2).
5. A room asset returns 404 or the WebGL context is lost: the classic page appears, never a blank screen (Task 6).

## File Map

| Path | Responsibility |
|---|---|
| `client/src/data/{projects,experience,education,skills,profile}.ts` | All portfolio content |
| `client/src/lib/mailto.ts` | Builds the contact email link |
| `client/src/lib/canRunRoom.ts` | Decides room or classic |
| `client/src/components/ChatPanel.tsx` | Chat messages and input, no positioning |
| `client/src/pages/Classic.tsx` | Existing page plus its floating extras |
| `client/src/pages/Workspace.tsx` | Room, zoom and RohitOS together, with fallback |
| `client/src/room/` | Room scene, live layers, hotspots, film, fast path |
| `client/src/os/` | Window manager, desktop, apps |
| `room-src/{tex,room,post}.py`, `room-src/build.sh` | Room asset pipeline |
| `client/public/room/` | Generated room assets |

---

## Stage 1: Foundation

### Task 1: Shared content

**Files:**
- Create: `client/src/data/projects.ts`, `experience.ts`, `education.ts`, `skills.ts`, `profile.ts`; `script/check-data.ts`
- Modify: `ProjectsSection.tsx`, `ExperienceSection.tsx`, `EducationSection.tsx`, `SkillsSection.tsx`, `AboutSection.tsx`, `ContactSection.tsx` in `client/src/components/`

**Interfaces (produces):**

```ts
// projects.ts
export type ProjectGroup = "cv" | "genai" | "fullstack";
export const GROUP_LABELS: Record<ProjectGroup, string>; // "Computer Vision", "GenAI and Agents", "Full-Stack / 3D"
export interface Project { title: string; description: string; technologies: string[]; category: string; group: ProjectGroup; githubUrl: string; liveUrl?: string; features: string[]; featured?: true }
export const projects: Project[];
// experience.ts
export interface Role { period: string; title: string; organization: string; location: string; description: string; achievements: string[]; technologies: string[] }
export const experiences: Role[];
// education.ts
export const education: { period: string; degree: string; institution: string; achievement: string; description: string; highlights: string[] }[];
export const certifications: { name: string; issuer: string; date: string; kind: "trophy" | "award" }[];
// skills.ts
export const skillCategories: { title: string; skills: string[] }[];
// profile.ts
export const profile: { name: string; role: string; summary: string; about: string[]; tools: string[]; email: string; phone: string; github: string; linkedin: string; resumeUrl: string };
```

- [ ] **Step 1:** Create the branch: `git checkout -b ai-workspace`. Take full-page screenshots of the current page in dark and light mode for later comparison.
- [ ] **Step 2: Write `script/check-data.ts`:**

```ts
import assert from "node:assert/strict";
import { projects } from "../client/src/data/projects";
import { experiences } from "../client/src/data/experience";
import { certifications, education } from "../client/src/data/education";
import { skillCategories } from "../client/src/data/skills";
const inGroup = (g: string) => projects.filter(p => p.group === g).length;
assert.equal(projects.length, 11);
assert.deepEqual([inGroup("cv"), inGroup("genai"), inGroup("fullstack")], [5, 4, 2]);
assert.deepEqual(projects.filter(p => p.featured).map(p => p.title).sort(),
  ["Agentic SAM3 Auto-Annotation Lab", "CivicMate - AI Civic Assistant", "STL-Based YOLOv8 Detection System"]);
assert.deepEqual([experiences.length, education.length, certifications.length, skillCategories.length], [3, 2, 6, 4]);
console.log("data ok");
```

- [ ] **Step 3:** Run it. Expected: fails with module not found.
- [ ] **Step 4:** Move the arrays verbatim out of the components. Assign `group` from the spec's project groups. `profile.about` is the three About paragraphs; `profile.summary` is the About intro sentence. Icons stay in the components: map skill icons by category title and certificate icons by `kind`.
- [ ] **Step 5:** Run it again. Expected: `data ok`. Compare the page with the Step 1 screenshots: no visible change.
- [ ] **Step 6:** Commit: `refactor: move portfolio content into shared data`.

### Task 2: Contact form that works, resume file, chatbot knowledge

**Files:**
- Create: `client/src/lib/mailto.ts`, `client/src/components/ContactForm.tsx`, `client/public/Rohit-Mandwade-Resume.pdf`, `script/check-contact.ts`, `script/check-prompt.ts`
- Modify: `client/src/components/ContactSection.tsx`, `api/chat.ts`, `server/routes.ts`

**Interfaces (produces):**

```ts
export interface ContactMessage { name: string; email: string; subject: string; message: string }
export function buildMailto(to: string, m: ContactMessage): string; // body: message, blank line, "name <email>"
export default function ContactForm(): JSX.Element; // the existing form markup, used by the classic page and RohitOS
```

- [ ] **Step 1: Write `script/check-contact.ts`:**

```ts
import assert from "node:assert/strict";
import { buildMailto } from "../client/src/lib/mailto";
const link = buildMailto("rohitm7298@gmail.com", { name: "A & B", email: "a@b.co", subject: "Role? #1", message: "Hi & hello\n50% remote + onsite" });
assert.ok(link.startsWith("mailto:rohitm7298@gmail.com?"));
assert.ok(!link.includes("+")); // mail apps show "+" literally, so spaces must be %20
const q = new URL(link).searchParams;
assert.equal(q.get("subject"), "Role? #1");
assert.equal(q.get("body"), "Hi & hello\r\n50% remote + onsite\r\n\r\nA & B <a@b.co>");
console.log("contact ok");
```

- [ ] **Step 2: Write `script/check-prompt.ts`:** read `api/chat.ts` and `server/routes.ts` as text, extract each `PROFILE_CONTEXT` template literal, assert the two are identical, and assert each contains the part of every `projects[].title` before `" - "`.
- [ ] **Step 3:** Run both. Expected: both fail.
- [ ] **Step 4:** Implement `buildMailto` with `encodeURIComponent` and CRLF line breaks. On submit, set `window.location.href` to the link, keep the typed text, and show: "Your email app should open with this message. If it doesn't, write to rohitm7298@gmail.com." Remove the `console.log` and the false success alert.
- [ ] **Step 5:** In both prompts, replace the Projects line with all 11 projects, one short clause each, taken only from the shared data. Remove Driver Drowsiness Detection, which is not on the site.
- [ ] **Step 6:** Copy `RohitResume Main.pdf` to `client/public/Rohit-Mandwade-Resume.pdf`. Rohit must confirm or replace it before any deploy.
- [ ] **Step 7:** Run both checks. Expected: `contact ok`, `prompt ok`. Commit: `fix: make contact form reach Rohit and teach chatbot all projects`.

### Task 3: `/classic`, safe fallback and chat panel

**Files:**
- Create: `client/src/pages/Classic.tsx`, `client/src/components/ChatPanel.tsx`, `client/src/lib/canRunRoom.ts`, `script/check-gate.ts`
- Modify: `client/src/App.tsx`, `client/src/components/ChatBot.tsx`, `HeroSection.tsx`, `IntroSplash.tsx`, `Navigation.tsx`, `client/src/index.css`, `vercel.json`
- Delete: `client/src/pages/Portfolio.tsx` (becomes `Classic.tsx`)

**Interfaces (produces):**

```ts
export interface Env { width: number; height: number; webgl: boolean; reducedMotion: boolean }
export function roomAllowed(e: Env): boolean;
export function readEnv(): Env;      // creates one test WebGL context and releases it
export function canRender3D(e: Env): boolean; // webgl && !reducedMotion, used by the classic hero
export default function ChatPanel(props: { className?: string }): JSX.Element; // fills its container
```

- [ ] **Step 1: Write `script/check-gate.ts`** asserting `roomAllowed` is true for 1440x900 with WebGL, and false for each of: width 767; 800x1000; `webgl: false`; `reducedMotion: true`.
- [ ] **Step 2:** Run it (fails), implement, run again. Expected: `gate ok`.
- [ ] **Step 3:** Rename the page to `Classic`. Move `FloatingElements` and `ChatBot` out of `App.tsx` into it. Route `/` and `/classic` to it for now.
- [ ] **Step 4:** Split `ChatBot`: `ChatPanel` owns messages, streaming and input; `ChatBot` keeps the launcher, open state and window frame. Appearance stays the same.
- [ ] **Step 5:** In the hero, mount `ThreeBackground` and `ThreeDElement` only when `canRender3D`. In `index.css`, under `prefers-reduced-motion: reduce`, turn off animations and transitions in the classic page, and make sure elements that start at `opacity: 0` end visible.
- [ ] **Step 6:** Add to `vercel.json`: `"rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }]`.
- [ ] **Step 7:** Check in a browser: `/classic` loads directly; chat still opens and sends; Chrome started with `--disable-3d-apis` shows a complete page; emulated reduced motion shows all text with nothing moving.
- [ ] **Step 8:** Commit: `feat: add /classic page with safe non-3D fallback`.

---

## Stage 2: Room

### Task 4: Final room renders and exported data

**Files:**
- Modify: `room-src/room.py`, `room-src/tex.py`, `room-src/post.py`
- Create: `room-src/build.sh`, `script/check-room.ts`, `client/src/room/manifest.ts`
- Generate into `client/public/room/`: `room-on.webp`, `room-off.webp`, `poster.webp`, `room.glb`, `room.json`, `os-idle.webp`, `zoom-in.mp4`, `zoom-out.mp4`

**Interfaces (produces):**

```ts
export type Vec3 = [number, number, number];
export type Quat = [number, number, number, number];
export type HotspotId = "monitor" | "network" | "loss" | "webcam" | "rig" | "certs" | "robot" | "note" | "lamp";
export interface Pose { pos: Vec3; quat: Quat }
export interface Screen extends Pose { w: number; h: number }
export interface RoomManifest {
  aspect: 1.6; vfov: number;            // degrees, for the 1.6 frame
  path: Pose[];                         // 54 poses at 30 fps; path[0] is the chair view
  screens: { os: Screen; loss: Screen };
  net: Vec3[][];                        // layers of nodes
  fans: (Pose & { r: number; color: string })[];
  bulbs: Vec3[]; eyes: Vec3[];
  detections: { label: string; center: Vec3; w: number; h: number; color: string }[]; // coffee 0.98, robot 0.95, lamp 0.93, keyboard 0.97
  hotspots: Record<HotspotId, { center: Vec3; size: Vec3; name: string }>;
}
```

All positions use three.js axes: Blender `(x, y, z)` becomes `(x, z, -y)`.

- [ ] **Step 1: Write `script/check-room.ts`** asserting: `path.length === 54`; every number is finite; `net` layer sizes are `[4,6,7,6,3]`; 3 fans; 2 eyes; 4 detections; all 9 hotspots present; projecting `hotspots.monitor.center` with `path[0]` lands inside the frame; projecting the OS screen's corners with `path[53]` covers at least 95% of the frame width or height; `room-on.webp + room.glb + room.json + os-idle.webp` is at most 3 MB; the whole folder is at most 8 MB. Run it: fails, files missing.
- [ ] **Step 2:** Give `room.py` a mode argument: `still-on`, `still-off`, `film`, `data`. Lamp off removes the bulb emission and both lamp lights.
- [ ] **Step 3:** Leave the moving parts out of the renders: fan blades, network signals. Keep network nodes and lines at rest brightness. Screens stay lit in every render so their glow on the desk is right.
- [ ] **Step 4:** Improve the scene as the spec lists: papers, cables, a jacket on the chair, richer fan and network colors, finer books, lamp and robot. Keep composition and mood of the approved image. Compare at 960px before any large render.
- [ ] **Step 5:** Camera path: 54 poses, ease-in-out, from the chair view to square-on with the OS screen filling the frame. No depth of field in stills or film, so the projected picture and live layers stay sharp together.
- [ ] **Step 6:** `data` mode writes `room.json` from the real object transforms, and exports `room.glb` with bevels, thin tubes, plants and city plane simplified or dropped, Draco-compressed, positions only.
- [ ] **Step 7:** `build.sh` runs everything: stills at 2560x1600, film at 1600x1000 encoded to H.264 by Blender (no ffmpeg is installed), and the reversed film from the same frames. `post.py` applies identical glow and vignette to stills and film frames, and writes WebP. Run the film in the background: about 54 frames at roughly 20 seconds each.
- [ ] **Step 8:** Run the check. Expected: `room ok`. Look at both stills and at film frames 1, 27 and 54. Commit: `feat(room): add Blender room pipeline and rendered assets`.

### Task 5: Room scene with parallax

**Files:**
- Create: `client/src/room/{RoomCanvas,ProjectedRoom,CameraRig}.tsx`, `client/src/room/fit.ts`, `script/check-fit.ts`, `client/public/draco/`

**Interfaces:**
- Consumes: `RoomManifest`.
- Produces:

```ts
export function coverVfov(baseVfov: number, baseAspect: number, viewAspect: number): number; // like CSS object-fit: cover
export type RoomPhase = "idle" | "zooming-in" | "os" | "zooming-out";
export default function RoomCanvas(props: { manifest: RoomManifest; phase: RoomPhase; filmTime: () => number; lampOn: boolean; onReady(): void; onLost(): void; children?: ReactNode }): JSX.Element;
```

- [ ] **Step 1: Write `script/check-fit.ts`:** `coverVfov(40, 1.6, 1.6)` is 40; for aspect 1.2 it is still 40; for aspect 2.0 it is `2*atan(tan(20deg)*1.6/2.0)` in degrees, within 1e-6. Run (fails), implement, run: `fit ok`.
- [ ] **Step 2:** `ProjectedRoom` draws `room.glb` with a shader that samples the still using clip coordinates from a fixed projector camera at `path[0]` with `vfov` and aspect 1.6. A `uLamp` uniform blends `room-on` and `room-off` over 300 ms. Output the picture's colors unchanged: no tone mapping. Areas outside the mesh show the still as a flat background.
- [ ] **Step 3:** `CameraRig`: in `idle`, drift with the pointer up to 3 cm sideways and 1.5 cm vertically, eased. When zooming, return the drift to zero within 150 ms and follow `path` by `filmTime()`, interpolating between poses.
- [ ] **Step 4:** Pixel ratio at most 1.5. `frameloop` is `never` in phase `os` or when the tab is hidden. Serve the Draco decoder from `client/public/draco/`, copied from `node_modules/three/examples/jsm/libs/draco/gltf/`, not from a CDN.
- [ ] **Step 5:** Temporarily route `/room` to it. Check: with the pointer still, the view matches `room-on.webp`; at full drift no visible tearing. Lower the drift if there is any. Commit: `feat(room): project rendered room with parallax`.

### Task 6: Workspace page, fallback and fast path

**Files:**
- Create: `client/src/pages/Workspace.tsx`, `client/src/room/FastPath.tsx`, `client/src/room/RoomBoundary.tsx`
- Modify: `client/src/App.tsx`, `client/src/components/IntroSplash.tsx`

**Interfaces:**
- Consumes: `roomAllowed`, `readEnv`, `RoomCanvas`, `profile`, `projects`.
- Produces: `IntroSplash` accepts `{ dismissed?: boolean }`; `FastPath` accepts `{ onUse(): void }`.

- [ ] **Step 1:** `Workspace` evaluates `roomAllowed(readEnv())` once. If false, it renders `Classic`. `RoomCanvas` and its assets load lazily; `poster.webp` shows until `onReady`.
- [ ] **Step 2:** `RoomBoundary` renders `Classic` when a child throws, an asset fails, or `onLost` fires. Loading has no time limit, because the fast path already works.
- [ ] **Step 3:** `FastPath` renders "In a hurry? Resume + top work" and "Skip to portfolio" as HTML in the main bundle, with z-index above the splash (10001). The first opens a dialog holding the summary, resume download, email, LinkedIn and the three `featured` projects. The second goes to `/classic`. Using either dismisses the splash.
- [ ] **Step 4:** Check in a browser with a throttled "Slow 3G" profile: both buttons work before the room appears. Block `room.glb`: the classic page appears. Call `WEBGL_lose_context` from the console: the classic page appears. Repeat at 700px wide, and with reduced motion.
- [ ] **Step 5:** Commit: `feat(room): add workspace page with fast path and fallback`.

### Task 7: Live layers

**Files:**
- Create in `client/src/room/layers/`: `Network.tsx`, `Fans.tsx`, `Screens.tsx`, `Detections.tsx`, `Glow.tsx` (bulbs, eyes, dust)

**Interfaces (produces):**

```ts
Network(props: { net: Vec3[][]; burst: number })            // a new burst value fires one wave through all layers
Fans(props: { fans: RoomManifest["fans"]; boost: number })  // a new boost value speeds them up for 2 s
Screens(props: { screens: RoomManifest["screens"] })
Detections(props: { items: RoomManifest["detections"]; on: boolean })
Glow(props: { bulbs: Vec3[]; eyes: Vec3[] })
```

- [ ] **Step 1:** Layers test depth against the room mesh so furniture hides them. The network and glow use additive blending.
- [ ] **Step 2:** Network: pulses travel along random edges between adjacent layers, about 14 at once; nodes near the pointer brighten; a burst lights the layers in order over 900 ms.
- [ ] **Step 3:** Screens: the main one shows `os-idle.webp` with a slow glow. The second draws the loss curve on a canvas for 9 s, holds for 2 s, then restarts. Redraw at 15 fps.
- [ ] **Step 4:** Detections: boxes appear in turn, 2 s each, drawn as corner brackets with the label. Fans spin. Bulbs flicker slightly, eyes blink every 3 to 6 s, dust drifts.
- [ ] **Step 5:** Look at `/room` on the Intel GPU at 1080p (Windows graphics settings, Chrome set to power saving): 50+ FPS. If lower, drop pixel ratio to 1. Commit: `feat(room): add live network, fans, screens and detections`.

### Task 8: Hotspots and zoom

**Files:**
- Create: `client/src/room/Hotspots.tsx`, `client/src/room/ZoomFilm.tsx`, `client/src/room/phase.ts`, `client/src/os/types.ts`, `script/check-phase.ts`
- Modify: `client/src/pages/Workspace.tsx`

**Interfaces (produces):**

```ts
export type AppId = "welcome" | "about" | "projects" | "resume" | "experience" | "education" | "skills" | "assistant" | "contact"; // in client/src/os/types.ts
export interface OpenRequest { app: AppId; group?: ProjectGroup }
export interface PhaseState { phase: RoomPhase; pending: OpenRequest | null }
export type PhaseEvent = { type: "enter"; open: OpenRequest | null } | { type: "filmDone" } | { type: "back" };
export function phaseReducer(s: PhaseState, e: PhaseEvent): PhaseState;
```

- [ ] **Step 1: Write `script/check-phase.ts`:** `enter` from idle gives `zooming-in` with its request; a second `enter` while zooming returns the same state; `filmDone` from `zooming-in` gives `os` and keeps the request; `back` from `os` gives `zooming-out` and clears it; `filmDone` from `zooming-out` gives `idle`; `back` while idle changes nothing. Run (fails), implement, run: `phase ok`.
- [ ] **Step 2:** Hotspots are real `<button>` elements placed each frame over the projected `hotspots` boxes, in this order: monitor, network, second screen, webcam, rig, certificates, robot, note, lamp. Hover and focus show the name and a soft outline. The canvas is `aria-hidden`.
- [ ] **Step 3:** Actions: monitor opens `welcome` on first power-on and otherwise nothing extra; loss opens `skills`; certs opens `education`; robot opens `projects` with group `cv`; note opens `contact`. Network bursts, webcam toggles the boxes, rig boosts the fans, lamp toggles.
- [ ] **Step 4:** `ZoomFilm` preloads both films once the room is idle and plays the right one under the live layers, scaled as `object-fit: cover`. It fires `filmDone` on end, on error, on rejected `play()`, or 4 s after the start, whichever comes first, and only once. Until Task 9, phase `os` shows a placeholder with "Back to room".
- [ ] **Step 5:** Check: the switch from still to film shows no jump; live layers stay lined up; blocking the mp4 files still reaches phase `os` within 4 s; clicking the robot and then the note opens only projects; Tab reaches all nine hotspots.
- [ ] **Step 6:** Commit: `feat(room): add clickable objects and monitor zoom`.

### Checkpoint: Rohit tries `/room`

- [ ] Give Rohit the local address. **Stop here** until Rohit is happy with the room and the zoom.

---

## Stage 3: RohitOS

### Task 9: Window manager and desktop

**Files:**
- Create: `client/src/os/{wm.ts,Desktop.tsx,Window.tsx,Taskbar.tsx,apps.ts}`, `script/check-wm.ts`
- Modify: `client/src/os/types.ts`

**Interfaces (produces):**

```ts
export interface Win { id: AppId; x: number; y: number; w: number; h: number; z: number; min: boolean; max: boolean; group?: ProjectGroup }
export interface WM { wins: Win[]; vw: number; vh: number } // vh excludes the 48px taskbar
export type WMAction =
  | { type: "open"; id: AppId; w: number; h: number; group?: ProjectGroup }
  | { type: "close" | "focus" | "minimize" | "toggleMax"; id: AppId }
  | { type: "move"; id: AppId; x: number; y: number }
  | { type: "viewport"; vw: number; vh: number };
export function wmReducer(s: WM, a: WMAction): WM;
export function topWindow(s: WM): Win | undefined; // highest z that is not minimized
export const APPS: Record<AppId, { title: string; icon: LucideIcon; w: number; h: number; Component: ComponentType<AppProps> }>;
export interface AppProps { group?: ProjectGroup; open(r: OpenRequest): void }
export default function Desktop(props: { request: OpenRequest | null; onBack(): void }): JSX.Element;
```

- [ ] **Step 1: Write `script/check-wm.ts`** covering: opening twice keeps one window, focuses it, restores it if minimized, and updates its `group`; closing the top window makes the next one top; a minimized window is never top; `toggleMax` twice restores the original position; moving to `(-5000, -5000)` and `(5000, 5000)` leaves `y >= 0`, `y <= vh - 40`, and at least 80px of width on screen; shrinking the viewport from 1600x900 to 800x500 keeps every window inside those same limits.
- [ ] **Step 2:** Run (fails), implement, run. Expected: `wm ok`.
- [ ] **Step 3:** `Window`: title bar drag with pointer events, minimize, maximize, close; `role="dialog"` with its title as label; takes focus on open, returns it on close. Escape closes the top window; with none open it calls `onBack`.
- [ ] **Step 4:** `Desktop`: a thin bezel, an animated gradient wallpaper in the blue-violet of `os-idle.webp`, one icon per app except Welcome, and a taskbar with open windows, clock and "Back to room". Icons open on single click.
- [ ] **Step 5:** Commit: `feat(os): add RohitOS desktop and window manager`.

### Task 10: Apps

**Files:**
- Create in `client/src/os/apps/`: `Welcome.tsx`, `About.tsx`, `Projects.tsx`, `Resume.tsx`, `Experience.tsx`, `Education.tsx`, `Skills.tsx`, `Assistant.tsx`, `Contact.tsx`
- Modify: `client/src/os/apps.ts`

**Interfaces:** consumes `AppProps`, the shared data, `ChatPanel` and `ContactForm`.

- [ ] **Step 1:** Welcome: "Hi, I'm Rohit.", "AI Engineer: vision, GenAI and agents", with "Open resume" and "Show projects" buttons.
- [ ] **Step 2:** Projects: tabs All plus the three `GROUP_LABELS`, starting on `group` when given and following it when it changes; a list; and a detail view with description, features, technologies, Code, and Live when `liveUrl` exists.
- [ ] **Step 3:** Resume: the PDF in an `<object>` whose fallback is a link, plus "Download" and "Open in new tab".
- [ ] **Step 4:** About, Experience, Education and Skills show the shared data. Assistant wraps `ChatPanel`; minimizing keeps the conversation because windows stay mounted. Contact shows the four links and `ContactForm`.
- [ ] **Step 5:** Check that `grep -rE "three" client/src/os` finds no imports. Open every app, and compare its text with `/classic`. Check text contrast is at least 4.5:1. Commit: `feat(os): add portfolio apps`.

### Task 11: Make the room the homepage

**Files:** Modify `client/src/App.tsx`, `client/src/pages/Workspace.tsx`, `client/src/components/Navigation.tsx`

- [ ] **Step 1:** Phase `os` renders `Desktop` with the pending request and fades it in over 250 ms. `onBack` sends `back`. Focus returns to the hotspot that was used. Open windows survive a trip back to the room.
- [ ] **Step 2:** Route `/` to `Workspace`, keep `/classic`, remove `/room`. The classic navigation shows "Enter 3D workspace" when `roomAllowed(readEnv())`.
- [ ] **Step 3:** Check every object's target, the return trip, direct loads of `/` and `/classic`, and that `/classic` downloads nothing from `/room/`. Commit: `feat: open portfolio in the 3D workspace`.

---

## Stage 4: Polish

### Task 12: Preview image and full check

**Files:** Modify `client/index.html`, `README.md`, `CLAUDE.md`; create `client/public/og.jpg`

- [ ] **Step 1:** Make `og.jpg` (1200x630) from the final still. Add `og:image`, `og:url` and `twitter:image` with `https://rohitmandwade.vercel.app`.
- [ ] **Step 2:** Document `room-src/build.sh`, the routes and the `script/check-*.ts` commands in `README.md` and `CLAUDE.md`.
- [ ] **Step 3:** Run all check scripts, `npm run check` and `npm run build`. With `npx vite preview`, go through every line of the spec's "Checking it" section, including keyboard-only use from load to a sent contact message and back. Chat needs the dev server or Vercel, since `vite preview` has no API.
- [ ] **Step 4:** Measure 50+ FPS on the Intel GPU at 1080p, and download sizes in the network panel. Fix what misses its target.
- [ ] **Step 5:** Commit: `docs: document 3D workspace and add social preview`. Ask Rohit about the resume PDF, then about deploying.
