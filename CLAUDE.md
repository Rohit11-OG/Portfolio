# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server (Express + Vite HMR) on port 5000
npm run build      # Production build: Vite client + esbuild server → dist/
npm start          # Run production build (node dist/index.js)
npm run check      # TypeScript type checking (tsc, no emit)
npm run db:push    # Push Drizzle schema to database
```

No test framework is configured. Small assert scripts cover the risky parts. Run all of them (Git Bash):

```bash
for f in script/check-*.ts; do npx tsx "$f" || break; done
```

`check-room.ts` checks the files in `client/public/room/`. Rebuild those with `bash room-src/build.sh [stills|film|all]` (Blender 5.3, Python with Pillow and numpy; `all` takes about 45 minutes) and commit the result, because Vercel cannot run Blender.

## Architecture

Full-stack monorepo: React SPA client served by an Express backend, both on a single port (default 5000).

- **`client/`** — React 18 + TypeScript SPA. Entry: `client/src/main.tsx`. Vite builds from `client/` root.
- **`server/`** — Express server. Entry: `server/index.ts`. In dev, Vite middleware handles client HMR. In prod, serves static files from `dist/public/`.
- **`shared/`** — `schema.ts` defines Drizzle ORM tables and Zod validation schemas, shared by both client and server.

**Pages:** `/` is `pages/Workspace.tsx`, the 3D room that opens RohitOS. `/classic` is `pages/Classic.tsx`, the one-page portfolio. `/` also renders Classic when `roomAllowed()` in `lib/canRunRoom.ts` says no (small or tall screen, no WebGL, reduced motion) or when the room fails to load.

- `client/src/data/`: all portfolio content. Both pages read it, so change text only here. The chatbot prompt is separate and exists twice: `api/chat.ts` (Vercel) and `server/routes.ts` (Express). Keep both copies equal; `check-prompt.ts` compares them.
- `client/src/room/`: lazy-loaded. A rendered picture is projected onto a simple mesh (`ProjectedRoom.tsx`), with one component per live layer in `layers/`. `phase.ts` holds the steps idle, zooming-in, os, zooming-out; `useFilm.ts` plays the zoom films (60 fps) and falls back to flying the live camera. `MonitorPin.tsx` holds the real RohitOS on the monitor during the zoom. Positions come from `/room/room.json`, written by `room-src/room.py`.
- `client/src/os/`: RohitOS, plain HTML and CSS. It must not import `three` or `@react-three/*`. `wm.ts` is the window manager, `apps.ts` lists the apps, `os.css` holds its theme and styles.

**Routing:** Client uses Wouter. Server API routes go in `server/routes.ts` under `/api` prefix. The server catch-all serves the client SPA.

**Data layer:** Drizzle ORM with PostgreSQL (Neon serverless driver). `server/storage.ts` defines a `MemStorage` in-memory implementation. Requires `DATABASE_URL` env var for real DB.

**State management:** TanStack React Query for server state. No global client state library.

**UI:** shadcn/ui components (Radix primitives + Tailwind) in `client/src/components/ui/`. New-York style variant. Theme uses CSS variables with HSL values, toggled via `class` dark mode (`ThemeProvider`).

**3D:** Three.js via React Three Fiber + Drei + postprocessing. `ThreeBackground` renders particle field; `ThreeDElement` renders interactive dodecahedron with bloom.

## Path Aliases

```
@/       → client/src/
@shared/ → shared/
@assets/ → attached_assets/
```

## Key Conventions

- Classic page: all sections rendered in `client/src/pages/Classic.tsx`
- Section components live in `client/src/components/` (e.g., `HeroSection.tsx`, `ProjectsSection.tsx`)
- CSS custom properties for theming defined in `client/src/index.css` (`:root` and `.dark`)
- Custom animation classes (`animate-float`, `animate-glow`, `magnetic-button`, etc.) defined in `index.css` `@layer utilities`
- Icons from `lucide-react`

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (required for DB features)
- `SESSION_SECRET` — Express session secret
- `PORT` — Server port (default: 5000)
- `NVIDIA_API_KEY` — chatbot key from build.nvidia.com, needed locally and on Vercel
- `OPENAI_BASE_URL` — optional, replaces the NVIDIA API address
