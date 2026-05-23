# Ferrotype — Image → Video Studio

A NextJS + SQLite demo for an image-to-video studio. Single-guest, invite-only, with a
scroll-scrubbed marketing hero, a project/image/editor workflow, comment-as-version
history, and a faked generation pipeline.

> Built against the prompt at `resources/prompt.md`. Build diary is in
> [`diary.html`](./diary.html) (5-pass analysis: creative · cynical · pragmatic ·
> creative · pragmatic-implementation, then the live kanban).

## Quickstart

```bash
npm install
npm run db:init        # creates ./data/app.db
npm run dev            # http://localhost:3000
```

Marketing: <http://localhost:3000/>
Studio:   <http://localhost:3000/studio>
Settings: <http://localhost:3000/settings>

## What is real vs. faked

| Surface | Real | Faked |
|---|---|---|
| Waitlist form | ✅ writes `waitlist` table | — |
| Projects / Images / Comments / Versions | ✅ full CRUD in SQLite | — |
| File uploads | ✅ written to `/public/uploads/...` | — |
| Theme switcher | ✅ persists in DB + localStorage | — |
| Billing form | last4 stored | no real payment |
| Generation pipeline | ✅ end-to-end job lifecycle | the rendered "video" is the demo hero loop |

A "BETA — demo generations" ribbon is shown by default so reviewers don't think we're
lying about model output.

## Tech

- **Next.js 14 App Router**, TypeScript
- **Tailwind v3** + custom Liquid Glass tokens (`.glass`, `.glass-strong`)
- **better-sqlite3** with hand-rolled migrations (`lib/db.ts`)
- **lucide-react** glyphs (20 hand-picked icons for project categories)
- Fraunces (display) + Inter (body) + JetBrains Mono (telemetry)

## Style system

Derived from `/resources/me.png`, `/resources/shirt.png`, `/resources/watch.png`:

- **Onyx** `#0a0a0b`, **Graphite** `#16161a`, **Bone** `#e9e9ec`
- **Tangerine** `#ff6a1a` — from the watch band
- **Cyan2** `#5ee3d3` — from the dial + the river in the source video
- Camo-shirt → organic texture cues (grid background, glass sheen)
- Glass HUD modeled after iOS 26 Liquid Glass with explicit AA contrast on text rows

## Data model

DBML: [`db/schema.dbml`](./db/schema.dbml) (render with `dbdocs build db/schema.dbml`).
Offline ERD: [`db/ERD.md`](./db/ERD.md).

Tables: `waitlist`, `settings`, `projects`, `images`, `comments`, `jobs`.

## File layout

```
app/
  page.tsx                          marketing (scroll-scrub hero + pricing + waitlist)
  layout.tsx                        root layout, fonts, nav, beta ribbon
  studio/
    layout.tsx                      studio shell w/ left rail
    page.tsx                        all projects
    [projectId]/page.tsx            images in a project
    [projectId]/[imageId]/page.tsx  image editor
  settings/page.tsx
  api/
    waitlist/route.ts
    projects/route.ts, [id]/route.ts, [id]/images/route.ts
    images/[id]/route.ts, [id]/comments/route.ts
    settings/route.ts
    system-prompt/route.ts
components/                          client components (TopNav, ScrollScrubVideo, …)
lib/
  db.ts, id.ts, icons.ts, system-prompt.ts, worker.ts
db/
  schema.dbml, ERD.md
scripts/init-db.mjs
public/demo/hero-loop.mp4            shipped demo asset (resources/videomp_.mp4)
```

## Notable UX choices (reconciled from the 3-persona critique)

- **Scroll-scrub hero is kept** (it's the brand moodboard's soul) with a sticky-fallback if Safari janks.
- **Version history kept** — the prompt explicitly asks for it; refinements queue regen jobs gated by a confirm modal.
- **Pricing kept as marketing copy** but flagged as demo via the beta ribbon.
- **Empty states + file constraints + fullscreen ESC-to-close** added per the fence critique.
- **System prompt is visible** behind a disclosure on the editor — trust signal.

## Scripts

- `npm run dev` — Next dev on :3000
- `npm run build` — production build
- `npm run start` — production server
- `npm run db:init` — bootstrap the SQLite file

## Notes

- Generation pipeline is intentionally faked. The `lib/worker.ts` ticker flips
  `queued → processing → done` over ~6s and writes the demo loop path. Swap this for a
  real model service later.
- Single guest user. `user_id='guest'` everywhere. Auth is out of scope per the prompt.
