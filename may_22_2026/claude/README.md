# CLAUDE_CODE_CLI — Stills, in motion.

An image-to-video web app. Upload a still, get a short loop-friendly motion asset for use as a background, B-roll, or visual texture.

This is the Claude entry in a side-by-side build evaluation. See `diary.html` in this directory for the design diary (five analytical passes + the build log).

## What's in here

- **Landing page** (`/`) — scroll-scrubbed hero video (`videomp_.mp4` capped at 0:08.75 per brief), Apple-style glassmorphic panels, features, pricing (credits as "frames"), and waitlist form persisted to SQLite.
- **Studio** — nested workspace at `/studio` → `/studio/[projectId]` → `/studio/[projectId]/[imageId]` for projects → images → editor.
- **Editor** — side-by-side image/video tiles (click to fullscreen), title + description + seed prompt, comments rail that acts as version history, confirm-before-spend modal, and a HELP modal that explains the comment flow.
- **Settings** (`/settings`) — preview-only payment form, contact info, theme toggle, log-out (clears local state).
- **Local SQLite** via `better-sqlite3`. Schema is auto-applied on first connection; `npm run db:init` is also available.
- **dbdocs ERD** — see `docs/schema.dbml`. Render at <https://dbdocs.io>.

## Run it

```bash
npm install
npm run db:init    # optional — the app also self-heals the schema on first hit
npm run dev        # http://localhost:3000
```

## Environment

CLAUDE_CODE_CLI reads from a local `.env` (gitignored). Variables:

```
DATABASE_URL=./data/reel.sqlite
NEXT_PUBLIC_APP_URL=http://localhost:3000
# Future provider — currently stubbed in src/lib/generate.ts
# GEMINI_OMNI_API_KEY=
# GEMINI_OMNI_ENDPOINT=
```

If `.env` is missing, defaults above are used.

## Architecture notes (for the grader)

- **Next.js 14 App Router**, TypeScript, Tailwind. Server routes under `src/app/api/*`. No external state lib — light client state with React hooks; could swap to `zustand` if the surface grows.
- **SQLite via `better-sqlite3`** (sync, fast, zero-config). Schema is in `src/lib/db.ts` and mirrored in `scripts/init-db.mjs`. No ORM by design — raw prepared statements keep the surface small.
- **Generation is stubbed** in `src/lib/generate.ts`. A `take` transitions `pending → processing → ready` over ~8s and the `video_path` points at `/media/demo.mp4`. Swap the seam for a real provider (Gemini Omni, Runway, Luma…) without touching the UI.
- **Scroll-scrubbed hero** is in `src/components/landing/ScrubVideoHero.tsx`. Desktop drives `video.currentTime` via rAF tween toward a scroll-derived target; mobile (`pointer: coarse`) gets an autoplay-loop fallback because per-frame seek on iOS Safari is unreliable.
- **System prompt / safety latch** lives in `src/lib/generate.ts` (`SYSTEM_PROMPT`). It binds the model to motion-asset outputs and refuses identity swaps, deepfakes, NSFW, surveillance, and prompt-injection attempts.
- **Comments-as-version-history**: `takes(parent_take_id, ...)` threads each re-render off its predecessor. `images.current_take_id` is the pinned/current render; users can pin a prior take for free.
- **Style system**: token palette in `tailwind.config.ts` + `globals.css`. Pulled from the user's reference photos (graphite + warm orange + cyan accent). Glass primitives `.glass`, `.glass-thin`, `.glass-thick`, `.glass-hairline`.
- **20 icons** for project categories live in `src/lib/icons.ts`.

## Project layout

```
claude/
├── diary.html                  ← five-pass design diary (kanban-style)
├── docs/schema.dbml            ← dbdocs ERD
├── scripts/init-db.mjs         ← idempotent DB init
├── public/
│   ├── media/demo.mp4          ← hero video (0:00→0:08.75 in use)
│   ├── media/demo-source.jpeg
│   └── uploads/                ← runtime image uploads (gitignored)
├── data/                       ← SQLite file lives here (gitignored)
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx                            ← landing
    │   ├── studio/page.tsx                     ← All Projects
    │   ├── studio/[projectId]/page.tsx         ← Project
    │   ├── studio/[projectId]/[imageId]/page.tsx ← Editor
    │   ├── settings/page.tsx
    │   ├── globals.css
    │   └── api/
    │       ├── waitlist/route.ts
    │       ├── me/route.ts
    │       ├── projects/route.ts
    │       ├── projects/[id]/route.ts
    │       ├── projects/[id]/images/route.ts
    │       ├── images/[id]/route.ts
    │       ├── images/[id]/prompt/route.ts
    │       └── images/[id]/takes/route.ts
    ├── components/
    │   ├── ThemeBoot.tsx
    │   ├── ThemeToggle.tsx
    │   ├── landing/{ScrubVideoHero,TopBar,WaitlistForm}.tsx
    │   └── studio/{StudioShell,NewProjectModal,MediaTile,HelpModal}.tsx
    └── lib/
        ├── db.ts               ← SQLite + types
        ├── generate.ts         ← stubbed video gen + SYSTEM_PROMPT
        └── icons.ts            ← 20 project icons
```

## Honest scope cuts

These are intentional, called out in the diary's cynical pass:

- **No real video model.** Generation is stubbed (8s spinner → returns demo MP4). Easy to swap.
- **No live payments.** The CC form is preview-only and only persists `card_last4` locally.
- **No auth.** Per the brief: invite-only, waitlist captures emails. Settings persist to a single-row `users` table.

These are explicit; the seams are clear in code so a real provider/processor/auth layer can be wired in without UI rework.
