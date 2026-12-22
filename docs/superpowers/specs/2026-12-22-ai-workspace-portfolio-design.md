# AI workspace portfolio: design

Date: 2026-12-22
Status: look approved by Rohit on 2026-12-22 ([approved image](2026-12-22-approved-look.png)). Revised the same day from live 3D to Blender renders.

## Intent

Rohit Mandwade is an AI Engineer (computer vision, ML, GenAI and agents). The current portfolio has a generic glowing 3D orb over a flat scrolling page. Rohit wants a big upgrade to the 3D visuals, in the spirit of [kayzee-xp](https://github.com/lefotugrapher/kayzee-xp): a room you enter, with a computer you click and a desktop that holds the portfolio.

The room must say "AI engineer". An earlier robotics-lab concept was rejected for making robotics the headline.

## Decided by Rohit

- The kayzee-xp idea: room, zoom into the monitor, working desktop.
- Theme: an AI engineer's workspace at night, with the objects listed below.
- Realistic Blender renders with live effects on top. Rohit first chose live 3D, saw a mock, and found it weaker than kayzee-xp.
- The approved image sets the look: warm lamp against blue night, real wood and fabric, neon only as an accent.
- Rohit does not use Blender. Everything must run from scripts.
- Flashy animation is wanted. A toned-down version was reverted before.

Everything else here is a proposal, marked "my call" where it matters most.

## Goals

1. The first screen is memorable and clearly belongs to an AI engineer.
2. A visitor can reach the resume and top projects in one click, without exploring.
3. All existing content remains reachable.
4. It works on phones and for visitors who use reduced motion, a keyboard or a screen reader.

## Non-goals

- Free movement around the room. The view only shifts slightly.
- Games, guestbook, music player, admin page, visit tracking, company-specific links.
- Real object detection or model training in the browser. The detection boxes and loss curve are scripted visuals.
- A database or any new backend service.
- Rewriting the existing sections' look.

## Anti-goals

- A recruiter gets stuck in the room or waits on a long load.
- It reads as a robotics portfolio, or as a copy of kayzee-xp. That repo has no license: do not copy its code, art, text or models. Do not use Windows logos, sounds or wallpaper.
- Scripted visuals presented as live AI. Real project metrics appear only on project content.

## Approaches considered

| Approach | Trade-off | Result |
|---|---|---|
| Live 3D in the browser | Everything can move and react; no new software; stylized look | Picked first, rejected after a mock |
| Blender renders projected onto geometry, as in kayzee-xp | Near film quality; mostly static; needs Blender and re-rendering for each change | **Picked by Rohit** after a test render |
| Robot arm hero, scroll journey, or polished orb on the current page | Smaller changes; offered before Rohit shared the reference | Superseded |

## Experience

### Pages

| URL | Shows |
|---|---|
| `/` | The room on capable desktop browsers; the classic page otherwise |
| `/classic` | Always the classic page |

`/` shows the classic page when any of these is true: viewport narrower than 768px, viewport aspect below 1.2 (the room would be cropped too far), WebGL unavailable, or `prefers-reduced-motion: reduce`. The choice is made once on load. Resizing does not switch pages. If the 3D code, room picture or mesh fails to load or the WebGL context is lost, show the classic page instead of a blank screen.

`vercel.json` has no single-page-app rewrite today, so a direct visit to `/classic` would return 404. Add a rewrite to `index.html` that leaves `/api/*` and static files alone.

The classic page must be a safe fallback, which it is not today: its hero starts two WebGL canvases with no error handling, and most of its animations ignore reduced motion. So (my call):

- Without WebGL, both canvases are skipped and the hero shows its gradient background.
- With reduced motion, the canvases are skipped and looping or entrance CSS animations are off.
- Everyone else sees the classic page as it is now.

It keeps its current hero, orb and intro splash. It gains an "Enter 3D workspace" link when the browser can run the room. Following it goes to `/`.

### The room

```
 [neural net, glowing     [Oracle AI + Data      window,
  live on the wall]        Science certs]        city lights
      ~ ~ ~ ~ ~ LED strip ~ ~ ~ ~ ~
  GPU rig       +-----------+   second screen:
  (fans spin,   |  MONITOR  |   training loss curve
   RGB glow)    | "RohitOS" |   falling live
                +-----------+
  webcam with      keyboard     coffee, sticky note
  detection boxes               "hire me :)"
 [In a hurry? Resume + top work]      [Skip to portfolio]
```

The camera starts at chair height facing the desk and drifts slightly with the pointer. Colors and lighting follow the approved image, with more clutter (papers, cables, a jacket on the chair), richer fan and network colors, and finer detail on the books, lamp and robot.

| Object | Behaviour | Click |
|---|---|---|
| Neural net wall (centerpiece) | Signals pulse between layers; nodes near the pointer brighten | Sends a burst through every layer |
| Main monitor | Shows an idle RohitOS screen and a "Click to power on" hint | Zooms in and opens RohitOS |
| Second screen | Loss curve falls, flattens, restarts | Opens Skills |
| Webcam | Boxes with labels such as `coffee 0.98` appear on nearby objects in turn | Turns the boxes on or off |
| GPU rig | Fans spin, ring glow pulses | Fans speed up briefly |
| Certificates | Glow on hover | Opens Education |
| Small robot toy | Eyes blink | Opens Projects, filtered to Computer Vision |
| Sticky note | "hire me :)" | Opens Contact |
| Desk lamp | Lights the desk | Toggles the lamp |

"Opens" means the same zoom into the monitor, then that RohitOS window. Hovering a clickable object highlights it and shows its name.

How it is made: Blender renders the room from the chair, once with the lamp on and once with it off. The browser projects that picture onto a simplified copy of the room's geometry, so a small camera drift gives real parallax. Moving parts are live layers on top: network signals, fan blades, both screens, detection boxes, fairy-light flicker, robot eyes and dust. No downloaded models (my call: avoids licensing questions).

### Zoom

Clicking the monitor plays a 1.8 second film, rendered in Blender along a fixed camera path. The live layers follow the same path so they stay lined up. RohitOS then fades in as ordinary HTML covering the full viewport, with a thin monitor bezel around it (my call: real HTML keeps text sharp, selectable and accessible). The room stops rendering while RohitOS is open. "Back to room", or Escape with no window open, plays the film in reverse. If the film cannot play within 4 seconds, skip it and open RohitOS directly.

### RohitOS

An original dark desktop, not a Windows look-alike: an animated gradient wallpaper, icons, a taskbar with open windows and a clock, and draggable windows with minimize, maximize and close. Windows cannot be dragged fully off screen. Opening an already open app focuses it.

| App | Content |
|---|---|
| About | Existing About text |
| Projects | Filter tabs, project list, and a detail view with features, tech, Code and Live links |
| Resume | The PDF embedded, with Download and Open in new tab |
| Experience | The three existing roles |
| Education | Degrees and the six certifications |
| Skills | The four existing categories |
| Assistant | The existing chatbot, using the existing `/api/chat` |
| Contact | Email, phone, LinkedIn, GitHub, and the message form |

A Welcome window opens on first power-on with "Open resume" and "Show projects".

Project groups. Each project has exactly one:

- **Computer Vision:** Robot Monitoring System, STL-Based YOLOv8 Detection System, STL Vision PathPlanner, Lid-Logic, VisionGuard
- **GenAI and Agents:** Agentic SAM3 Auto-Annotation Lab, CivicMate, Nexus.AI, Vidgo.AI
- **Full-Stack / 3D:** CityPulse, NEXTURA

### Fast path

Two buttons are always visible in the room:

- **In a hurry?** opens a panel with a two-line summary, resume download, email, LinkedIn, and three top projects: STL-Based YOLOv8 Detection System, Agentic SAM3 Auto-Annotation Lab, CivicMate (my call: one each for vision, agents and GenAI).
- **Skip to portfolio** goes to `/classic`.

Both are ordinary HTML and appear before the 3D finishes loading. The intro splash plays over the room's load on the first visit in a session, as it does today, but the two buttons sit above it and work immediately (my call: recruiters should not wait 2.9 seconds). Using either one ends the splash.

## Structure

- **Content moves to one place.** Projects, experience, education, certifications, skills, about text and contact links move out of the section components into shared data under `client/src/data/`. The classic sections and RohitOS both read it. Text does not change during the move.
- **The room** lives in `client/src/room/`, one component per live layer, and loads lazily so `/classic` does not download it.
- **Room sources** (Blender and texture scripts) live in `room-src/`. Their output goes to `client/public/room/` and is committed, because Vercel cannot run Blender.
- **RohitOS** lives in `client/src/os/`: window manager, desktop, and one component per app. It must not depend on Three.js.
- **Chatbot** splits into a chat panel and the current floating launcher. The panel is used by both. The launcher shows on the classic page only.
- **Chatbot knowledge:** its prompt exists twice (`api/chat.ts` and `server/routes.ts`) and omits seven of the site's projects, including the featured Agentic SAM3 lab. Update both copies to cover all 11 projects, so the assistant does not guess (my call).
- `FloatingElements` and `CursorGlow` show on the classic page only.
- The resume is published as `client/public/Rohit-Mandwade-Resume.pdf`. **Open:** Rohit to confirm which PDF. `RohitResume Main.pdf` omits the Agentic SAM3 lab and misspells "Experience" as "EXPERIANCE". This does not block the build, but must be settled before stage 1 is deployed.

Use the installed libraries: React Three Fiber 8, drei 9, postprocessing, framer-motion, Wouter, Tailwind, shadcn/ui. No new dependencies.

## Contact form

The current form only writes to the browser console, then shows "Thank you for your message!", so messages are lost and visitors believe they were sent. That alert goes. Submitting will instead open the visitor's email app with a message to rohitm7298@gmail.com filled in, and show the address in case no email app opens (my call: no new service or keys). This fixes both pages. A form that sends directly can come later.

## Accessibility

- Every clickable room object has an equivalent HTML button, reachable by keyboard, that is visible when focused.
- Windows are labelled, take focus on open, return focus on close, and close with Escape.
- Decorative 3D is hidden from screen readers.
- Contrast in RohitOS meets WCAG AA.

## Performance targets

- The fast-path buttons are usable before any 3D code arrives.
- 50+ FPS at 1080p on integrated graphics (Rohit's laptop has Intel Iris Xe to test on). Cap pixel ratio at 1.5; lower it to 1 if the frame rate falls.
- Room downloads: at most 3 MB before the room appears and 8 MB in total, films included.
- Rendering pauses when the tab is hidden or RohitOS is open.

## Build order

Each stage ends with a working site.

1. **Foundation:** shared data, `/classic`, rewrite, chatbot split, contact fix, resume file.
2. **Room:** final renders, live layers, zoom film, fallback rules, fast path. Rohit tries it before stage 3 starts.
3. **RohitOS:** window manager, all apps, object links.
4. **Polish:** frame rate, keyboard pass, social preview image of the room.

`/` keeps showing the classic page until stage 3 is done, with the room reachable at `/room` meanwhile. Stage 3 switches `/` over and removes `/room`.

## Checking it

The repo has no test framework, and this work does not add one. Checks are:

- `npm run check` and `npm run build` pass after each stage.
- A small assert-based script covers window manager logic (open, focus, minimize, close) and that every project has one group.
- In a real browser: each object's click, zoom in and out, every app, direct load of `/classic`, a phone-sized window, reduced motion, and keyboard-only use.
- WebGL disabled: `/` and `/classic` both show a working classic page.
- For visitors with WebGL and normal motion, the classic page looks the same as before, apart from the new link and contact form behaviour.

Check the production build with `npx vite preview`. `npm start` looks for `dist/public` while Vite builds to `dist`, so it appears to be broken already. Vercel does not use it, and fixing it is out of scope.

## Left to the builder

Exact geometry and clutter, lighting values, easing, icon drawings, window sizes, bezel style, small copy, and file splits within the folders above.
