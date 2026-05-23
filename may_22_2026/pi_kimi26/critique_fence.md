# UX Critique: Cinematic — Still to Motion

## What's Working

- **Visual cohesion is strong.** The dark palette, glassmorphism, and cyan accent create a premium feel that matches the Mercedes/Apple/F1 inspiration. Color tokens in `globals.css` are applied consistently across pages.
- **Landing page scroll-video concept has impact.** The sticky container + scroll-driven `currentTime` is a memorable first impression. The waitlist form with in-place success morph is smooth and reduces cognitive load.
- **Studio navigation is clear.** The top nav with active states (`bg-elevated`) and page transition animations gives users a sense of place.

---

## Issues

### 1. Theme Toggle Is a Broken Promise
**Location:** `src/app/studio/settings/page.tsx` (lines 14–15, 35–50)

The Settings page includes a Dark/Light segmented control that updates React state (`setTheme("light")`), but **nothing in the app responds to this state**. The entire UI is hardcoded to dark values (`bg-void`, `text-text-primary`, etc.) with no light-mode equivalents. Users who switch to Light will see the button highlight change and literally nothing else.

**Why this matters:** It signals the product is unfinished. A control that appears functional but does nothing erodes trust faster than a missing feature.

**Evidence:**
- `theme` state is declared but never applied to `<html>` or any parent element.
- No CSS variables or Tailwind classes exist for a light variant of `void`, `panel`, `elevated`, etc.
- `globals.css` defines `:root { --background: #0a0a0a }` with no `[data-theme="light"]` override.

---

### 2. One-Click Destruction with No Safety Net
**Location:** `src/app/studio/projects/page.tsx` (lines 78–82) and `src/app/studio/projects/[projectId]/page.tsx` (lines 118–124)

Both project cards and image cards reveal a delete button on hover. Clicking it **immediately fires a DELETE request with zero confirmation and no undo**. The item vanishes from the UI via local state filter.

**Why this matters:** Hover-reveal patterns are already error-prone on touch devices, but the bigger issue is that the delete button sits in the top-right corner of a card that is also a navigation link. A user aiming to click the card body can easily clip the delete button, especially on smaller screens.

**Evidence:**
- `deleteProject(id)` calls `fetch(..., { method: "DELETE" })` directly.
- No `<ConfirmModal>` or `window.confirm()` wrapper exists.
- No soft-delete or undo toast is implemented.
- The same pattern repeats for images in the project detail grid.

---

### 3. Version History Reads Backwards from Its Own Metaphor
**Location:** `src/app/studio/projects/[projectId]/images/[imageId]/page.tsx` (lines 196–210, Help Modal)

The Help modal explains version history as a *conversation*: "each message refines the last, building on everything before it." But the timeline renders **newest-first** (descending `version_number`). The visual result: v3 sits at the top, v2 in the middle, v1 at the bottom.

**Why this matters:** Users read top-to-bottom. If the metaphor is "building on what came before," the foundation (v1) should be at the top, with each new version stacked below. The current layout forces users to read upward to follow the narrative, which fights natural scanning patterns.

**Evidence:**
- Comments are fetched with `ORDER BY version_number DESC` in `src/app/api/projects/[projectId]/images/[imageId]/route.ts`.
- The timeline dot color logic (`i === 0 ? border-cyan : border-border`) highlights the *newest* comment, not the original.
- Help text says: "The first comment is always your initial prompt" — yet that first comment is buried at the bottom of the list.

---

### 4. Fake Progress Bar Undermines Trust
**Location:** `src/app/studio/projects/[projectId]/images/[imageId]/page.tsx` (lines 157–160)

When a video is generating, the UI shows a shimmer bar with inline style `width: "60%"` and an `animate-shimmer` keyframe. It loops forever. There is no actual progress event driving the width.

**Why this matters:** Users will stare at this bar for seconds (or minutes) waiting for it to reach 100%. When it never moves, they will assume the generation is stuck. A static spinner is honest; a fake progress bar is a lie.

**Evidence:**
- The bar is hardcoded to 60% width: `<div className="... animate-shimmer rounded-full" style={{ width: "60%" }} />`.
- The only real status update comes from a 5-second polling interval (`setInterval(fetchData, 5000)`), but the UI gives no hint that polling is happening.
- No `progress` field exists in the database schema or API response to support real progress tracking.

---

## Summary

The product has a polished surface but several interaction patterns that will confuse or frustrate users: a non-functional theme toggle, destructive actions without guardrails, a timeline that inverts its own narrative, and a progress indicator that promises movement it cannot deliver. These are not aesthetic quibbles — they are trust-breaking moments that will compound as users spend more time in the studio.
