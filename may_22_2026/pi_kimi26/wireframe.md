# Cinematic — Wireframe & Implementation Plan

## Overview
Image-to-video generation platform. Dark, premium UI inspired by Mercedes/Apple/F1.

## Color Palette (from user assets)
- Void: #0a0a0a — page bg
- Panel: #141414 — cards
- Elevated: #1e1e1e — inputs
- Border: #2a2a2a — dividers
- Cyan: #52c4d6 — accent (from video river)
- Burnt: #d4652a — CTA hover/alerts (from user's cap)
- Amber: #f5b726 — active states (from watch strap)
- Silver: #c0c0c0 — subtle borders
- Text: #ffffff / #b0b0b0 / #666666

## Typography
- Inter - headings and body
- JetBrains Mono - metadata, version numbers, code

---

## Page 1: Landing Page (/)

### Layout
- Full-viewport sticky video background (videomp_.mp4, 0-8.75s, muted, no audio)
- Scroll drives video.currentTime bidirectionally
- Gradient overlay from top (dark) and bottom (void)

### Elements
1. **Hero glassmorphic card** — right-aligned, frosted blur, thin border
   - Title: "Still to Motion"
   - Subtitle explaining the product
   - Waitlist email form (single input + button)
   - Success state morphs in-place

2. **Scroll indicator** — bottom center, bouncing dot

3. **Pricing section** (scrolls into view below fold)
   - 3 cards: Starter (10/$19), Creator (50/$79), Studio (200/$249)
   - Hover: cyan border glow
   - "Coming soon" buttons

4. **Footer** — minimal, waitlist CTA

---

## Page 2: Studio Layout

### Top Navigation
- Left: Cinematic logo (Film icon + text)
- Center/Right: Projects link, Settings link
- Active state: elevated bg

---

## Page 3: All Projects (/studio/projects)

### Layout
- Page title + "New Project" button (cyan)
- Empty state: centered icon + CTA

### Project Grid
- 3-column cards with: icon, title, category, description
- Hover: border color shift to cyan, delete button appears top-right
- Click: navigate to project detail

### Create Project Modal
- Title (required)
- Category (max 30 chars)
- Description (max 500, char counter)
- 20-icon picker grid (5x4)

---

## Page 4: Project Detail (/studio/projects/[id])

### Layout
- Back arrow + project icon + title + category
- "Add Image" button (cyan)

### Image Grid
- 2-4 column grid, square aspect ratio
- Thumbnail with status overlay (generating = spinner)
- Hover: delete button appears
- Click: navigate to image editor

### Upload Image Modal
- File picker (required)
- Title (required)
- Description (max 500)
- Prompt textarea (optional user direction)
- Collapsible system prompt display
- "Upload & Generate" button

---

## Page 5: Image Editor (/studio/projects/[id]/images/[imageId])

### Layout
- Back arrow + editable title
- Edit button toggles inline editing for title/description

### Split View (2 columns)
**Left: Source Image**
- Square aspect ratio, rounded corners
- Tap/click: fullscreen lightbox
- "Tap to expand" hint

**Right: Generated Video**
- Square aspect ratio
- States:
  1. Empty: dashed circle placeholder, "Video will appear here"
  2. Generating: spinner + progress shimmer bar + "Generating video..."
  3. Complete: autoplay muted loop video
- Tap/click: fullscreen video player

### Prompt Panel (below split)
- Description text
- Locked system prompt (monospace, in grey box)
- User direction (if provided)

### Version History (comments)
- Vertical timeline with connected dots
- v1, v2, v3... labels in cyan monospace
- Each version shows date + content
- HELP button opens modal explaining version history

### New Comment Input
- Text input + send button
- On send: confirmation modal ("This will trigger re-generation")
- Info text: "Each comment triggers a new video generation"

### Modals
1. Help modal — explains version history flow
2. Confirm re-generation modal — cancel/generate buttons
3. Fullscreen image — black overlay, ESC/click to close
4. Fullscreen video — black overlay, ESC/click to close

---

## Page 6: Settings (/studio/settings)

### Layout
- Single column, max-w-xl centered

### Sections
1. **Theme toggle** — Dark/Light segmented control
2. **Contact info** — Email + other contact inputs
3. **Payment method** — Placeholder "Add card (coming soon)"
4. **Logout** — Burnt orange text button

---

## Database Schema (SQLite)
- projects: id, title, description, category, icon, created_at
- images: id, project_id, title, description, image_path, video_path, prompt, status, created_at
- comments: id, image_id, content, version_number, created_at
- waitlist: id, email, created_at
- settings: id, theme, email, contact_info

---

## Technical Stack
- Next.js 14 App Router + TypeScript
- Tailwind CSS v4 (CSS variables, no tailwind.config.ts)
- better-sqlite3 (local SQLite)
- Framer Motion (page transitions, modals, animations)
- Lucide React (20 icons)
- Zustand (not yet implemented, could be added for client state)
