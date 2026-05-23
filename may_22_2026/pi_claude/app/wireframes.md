# Wireframes — Ferrotype (Image → Video Studio)

> Low-fidelity, text-first wireframes so we can critique before pixels.
> The hero asset (`videomp_.mp4`) is the marketing wallpaper, clamped to 0–8.75s, scroll-scrubbed.
> Single guest user (no auth). SQLite-backed. NextJS App Router.

## Global

```
┌─ TOP NAV (glass) ──────────────────────────────────────────────┐
│  Ferrotype       Home  Studio  Pricing  Settings   [Join waitlist] │
└────────────────────────────────────────────────────────────────┘
```

Theme switcher in Settings only.
Telemetry corner readout (monospaced): `t=00:00.000  frame=000  fps=30  v1` — toggleable in Settings.

---

## 1. Marketing `/`

```
┌────────────────────────────────────────────────────────────┐
│ <video autoplay muted playsinline loop=false> scroll-scrub │
│                                                            │
│        ┌────────── glass card ──────────┐                  │
│        │  FERROTYPE                     │                  │
│        │  A still, made motion.         │                  │
│        │  Turn a single image into a    │                  │
│        │  moving background loop. Built │                  │
│        │  for content calendars, hero   │                  │
│        │  reels, and atmosphere.        │                  │
│        │  [ Join the waitlist → ]       │                  │
│        └────────────────────────────────┘                  │
│                                                            │
│ scroll ↓ advances video                                    │
└────────────────────────────────────────────────────────────┘

(further down)

┌─ How it works (3 step) ───────────────────────────────────┐
│  01 Upload    02 Prompt    03 Receive a loop              │
└───────────────────────────────────────────────────────────┘

┌─ Pricing (3 tiers, credit-metered) ───────────────────────┐
│  ESPRESSO      ATELIER       STUDIO PRO                   │
│  $9 / 30 cr    $39 / 200 cr  $129 / 800 cr               │
│  1 cr = 1 generation. Credits roll 90 days.               │
└───────────────────────────────────────────────────────────┘

┌─ Waitlist ────────────────────────────────────────────────┐
│  Name [   ]   Email [   ]   Use case [   ]   [ Request ]  │
└───────────────────────────────────────────────────────────┘

┌─ Footer ──────────────────────────────────────────────────┐
│  © Ferrotype. Invite-only beta.                          │
└───────────────────────────────────────────────────────────┘
```

## 2. Studio shell

```
┌──────────────┬──────────────────────────────────────────────┐
│  •           │  Breadcrumb:  Studio / Projects             │
│  ●▸Projects  │                                              │
│  ○ Settings  │  <page content>                              │
│  ○ Help      │                                              │
│  ○ Logout    │                                              │
└──────────────┴──────────────────────────────────────────────┘
```

## 2a. `/studio` — All Projects

```
[ + New project ]   sort ▾   search ◷

┌─ Project card ───┐ ┌─ Project card ───┐ ┌─ Project card ───┐
│ ✦ icon           │ │ ✦ icon           │ │ ✦ icon           │
│ Title            │ │ Title            │ │ Title            │
│ Category · 30c   │ │ Category · 30c   │ │ Category · 30c   │
│ Description ≤500 │ │                  │ │                  │
│ 12 images        │ │                  │ │                  │
│        … delete  │ │                  │ │                  │
└──────────────────┘ └──────────────────┘ └──────────────────┘
```

New project modal: title, category (≤30), description (≤500), icon picker (4×5 grid of 20 lucide glyphs).

## 2b. `/studio/[projectId]` — Images for a project

```
Breadcrumb:  Studio / <Project name>

[ + Upload image ]

┌─ Image tile ─────┐  …
│ thumb            │
│ title            │
│ description      │
│ status: queued|  │
│   processing|done│
└──────────────────┘
```

## 2c. `/studio/[projectId]/[imageId]` — Editor

```
Breadcrumb:  Studio / Project / <Image title>

┌─ Source image ─────┐  ┌─ Generated video ────┐
│ (tap → fullscreen) │  │ (tap → fullscreen)   │
│                    │  │ placeholder while    │
│                    │  │ generating: shimmer  │
└────────────────────┘  └──────────────────────┘

Initial setup (locked after first submit):
  Title [        ]   Description [          ]   500c
  Prompt [               …                       ]
  [System prompt is auto-prepended — view ▾]
  [ Submit (becomes enabled when all fields valid) ]

(After submit — locked, editable via [Edit] for title/desc only)

  Title: ____  Description: ____         [ Edit title/description ]

Conversation (version history):
  ● v1 09:12  initial: "<prompt>"            ▶ play
  ● v2 09:18  "make sky purpler"             ▶ play  ⟳ regenerate
  ▢ draft     "[ type a refinement… ]"  [ Send & regenerate ]

[? Help]   modal explaining: comments = versions, each send = new render
```

## 3. Settings `/settings`

```
Theme    ( ) Light   (●) Dark
Email    [                 ]
Phone    [                 ]
Card (DEMO)
  Number [•••• •••• •••• 4242 ]
  Exp [12/29]   CVC [•••]
  [ Save ]
[ Log out ]   (no-op for demo, clears local prefs)
```

## Non-UI notes for critique

- Single guest user; settings keyed by `user_id='guest'`.
- Generation pipeline is a fake job runner (queued → processing → done) writing a stock loop derived from the hero asset.
- All forms have inline character counters + disabled submit until valid.
- Accessibility: glass cards always have a solid backstop on text rows ≥AA contrast.
