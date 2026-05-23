# Cinematic Code Review: A Post-Mortem Before Launch

This codebase is a textbook example of what happens when someone watches a Tailwind tutorial and decides they're ready to ship production software. It's not just rough around the edges — it's structurally unsound, insecure, and will collapse the moment it faces real users or a real deployment environment. Below is the autopsy.

---

## 1. Architecture Decisions That Will Cause Pain

### SQLite in Serverless — You Chose the Wrong Database
**File:** `src/lib/db.ts` (lines 8–48)

You wrapped `better-sqlite3` in a singleton and called it a day. Here's why that's catastrophic:
- **Serverless environments (Vercel, Netlify) have read-only filesystems post-build.** Your `data/app.db` lives in the repo. In production, writes will either fail silently or get discarded when the container spins down.
- **Concurrent access:** Next.js API routes can run in parallel across multiple serverless instances. SQLite file locking will cause `SQLITE_BUSY` errors or corruption under any real load.
- **Blocking the event loop:** `better-sqlite3` is synchronous. Every DB call blocks Node.js. Under load, your API response times will spike into seconds.

**Verdict:** You need Postgres (Neon, Supabase) or at least a connection-pooled solution. SQLite is for CLI tools, not web apps.

### Filesystem as a CDN
**File:** `src/app/api/projects/[projectId]/images/route.ts` (lines 32–35)

You're writing uploaded files to `public/uploads/` with `fs/promises`. In a serverless environment:
- Uploaded files disappear on every redeploy.
- Files are not replicated across instances.
- No CDN integration, no resizing, no optimization.

**Verdict:** Use S3, Cloudflare R2, or at least Vercel Blob. Storing user uploads on local disk in 2025 is amateur hour.

### Zero Migration Strategy
**File:** `src/lib/db.ts` (lines 14–48)

Your "migration system" is a single `db.exec()` string that runs on first connection. No versioning, no rollbacks, no idempotency checks. If you need to add a column later, you'll be hand-editing production DBs or dropping tables.

### The Layout That Destroys Itself
**File:** `src/app/studio/layout.tsx` (line 40)

```tsx
<motion.main key={pathname} ...>
```

Using `pathname` as a React `key` forces a full unmount/remount of every page on navigation. Scroll position? Destroyed. Input focus? Lost. Component state? Wiped. Page transitions are cute, but this implementation is fundamentally broken.

### Scroll-Driven Video Battery Killer
**File:** `src/app/page.tsx` (lines 45–68)

You're mutating `video.currentTime` directly inside a `scroll` event handler with zero throttling:
- No `requestAnimationFrame` sync.
- No `IntersectionObserver` to pause when off-screen.
- On mobile, this will drain battery and drop frames.
- `maxTime = 8.75` is hardcoded. Change the asset and the math breaks.

---

## 2. Missing Accessibility

### Invisible Text
**File:** `src/app/globals.css` (line 15)

`--color-text-tertiary: #666666` on `#0a0a0a` gives a contrast ratio of ~3.8:1. WCAG AA requires 4.5:1 for normal text. Your "subtle" captions are unreadable for anyone with low vision.

### Modals Are Accessibility Traps (Literally)
**Files:** `src/app/studio/projects/page.tsx` (lines 118–178), `src/app/studio/projects/[projectId]/page.tsx` (lines 118–165), `src/app/studio/projects/[projectId]/images/[imageId]/page.tsx` (lines 200–260)

Your modals:
- Have no `role="dialog"` or `aria-modal="true"`.
- Don't trap focus. A keyboard user tabs right out of the modal and into the background page.
- Don't return focus to the trigger button on close.
- The close buttons are icon-only with no `aria-label`.

### Icon-Only Buttons Everywhere
**Files:** Multiple

Delete buttons, fullscreen buttons, edit buttons, send buttons — all icons with zero accessible labels. A screen reader announces them as "button" with no context.

### No Reduced Motion Support
**File:** `src/app/page.tsx`

The scroll-driven video and Framer Motion animations ignore `prefers-reduced-motion`. Users with vestibular disorders get motion sickness with no escape hatch.

### Form Errors Are Orphaned
**File:** `src/app/page.tsx` (lines 25–58)

Error messages (`"Something went wrong. Try again."`) are not linked to inputs via `aria-describedby` or `aria-invalid`. Screen readers won't announce them in context.

---

## 3. Security Gaps

### No Authentication. At All.
**Files:** All API routes under `src/app/api/`

There is zero auth. Zero sessions. Zero tokens. Anyone with `curl` can:
- Delete any project: `curl -X DELETE /api/projects?id=1`
- Delete any image: `curl -X DELETE /api/projects/1/images/2`
- Spam the waitlist infinitely.
- Enumerate all data via sequential IDs.

This isn't a "waitlist demo" excuse. You shipped a database admin panel to the public internet.

### File Upload Is a Ticking Time Bomb
**File:** `src/app/api/projects/[projectId]/images/route.ts` (lines 25–35)

- No server-side file type validation. Client-side `accept="image/*"` is trivial to bypass.
- No file size limit. I can upload a 2GB file and crash your server.
- File extension is taken from user input (`file.name.split(".").pop()`). Upload `malware.php.jpg` and it's saved as `.jpg` in `public/uploads/`, served statically. Depending on server config, this is a remote code execution vector.
- No virus scanning, no content verification.

### SQL Injection — You Got Lucky
**File:** `src/app/api/projects/[projectId]/route.ts` (lines 20–30)

You dynamically build SQL with `sets.join(", ")`. The column names are whitelisted, so you're safe *for now*. But the pattern is dangerous. One sloppy refactor and you've got injection.

### No Rate Limiting
**Files:** All API routes

I can script `while(true) { fetch('/api/waitlist', ...) }` and fill your DB with garbage in minutes. Same for comments, projects, and image uploads.

### Email Validation Is a Joke
**File:** `src/app/api/waitlist/route.ts` (line 8)

```ts
if (!email.includes("@"))
```

That's your validation. `"@"` passes. `"a@b"` passes. No regex, no MX validation, no length limit. I can POST a 10MB string as an email and your DB will eat it.

### `.env` and Database Committed to Git
**Repo root**

Your `.env` file and `data/app.db` are in the repository. If those contain secrets (and `.env` usually does), you've leaked them. The SQLite DB contains user emails — that's a GDPR incident waiting to happen.

---

## 4. State Management Issues

### Every Page Reinvents Data Fetching
**Files:** `src/app/studio/projects/page.tsx`, `src/app/studio/projects/[projectId]/page.tsx`, `src/app/studio/projects/[projectId]/images/[imageId]/page.tsx`

Every page uses raw `useEffect` + `fetch`. No SWR, no React Query, no server components. This means:
- Stale data everywhere.
- No caching, no deduplication.
- No optimistic updates done correctly.
- Race conditions on rapid navigation.

You have **Zustand in your `package.json`** and you're not using it. You have **Next.js 16** and you're not using Server Components for data fetching. Why?

### The Polling Disaster
**File:** `src/app/studio/projects/[projectId]/images/[imageId]/page.tsx` (lines 62–65)

```ts
const iv = setInterval(fetchData, 5000);
```

You poll every 5 seconds forever — even after the video is generated. Even when the tab is backgrounded. Even when the user is offline. This burns bandwidth, battery, and server CPU. Use SSE, WebSockets, or at least `document.visibilityState` checks.

### Optimistic Updates Done Wrong
**File:** `src/app/studio/projects/page.tsx` (lines 52–56)

```ts
async function deleteProject(id: number) {
  await fetch(`/api/projects?id=${id}`, { method: "DELETE" });
  setProjects(projects.filter((p) => p.id !== id));
}
```

If the DELETE fails (network error, server 500), the UI still removes the project. The user thinks it's gone, but it's still in the DB. No error handling, no rollback.

### Settings Are Fake
**File:** `src/app/studio/settings/page.tsx`

The theme toggle is pure React state. Refresh the page — it resets to dark. The contact "Save" button does absolutely nothing (no API call). The credit card form stores sensitive data in React state and shows a fake "Card saved (demo)" toast. This isn't a feature, it's a UI mockup pretending to be an app.

### Stale Closures in Event Handlers
**File:** `src/app/studio/projects/[projectId]/page.tsx` (line 102)

```ts
setImages(images.filter((i) => i.id !== img.id));
```

If two images are deleted in rapid succession, the second `setImages` uses a stale `images` array and resurrects the first deleted image in the UI.

---

## 5. UX Breaks on Edge Cases

### The Invisible Landing Page
**File:** `src/app/page.tsx` (lines 28, 55)

If `videomp_.mp4` fails to load (404, network error, blocked by corporate firewall), `videoReady` stays `false` and the video element has `opacity: 0`. Your hero section becomes a blank void with floating text. No fallback image, no error state.

### Broken Image Grid
**File:** `src/app/studio/projects/[projectId]/page.tsx` (line 95)

```tsx
<img src={img.image_path} alt={img.title} />
```

No `onError` handler. If the file is missing from `public/uploads/`, the user sees a broken image icon. No placeholder, no retry.

### Navigation Anti-Pattern
**File:** `src/app/page.tsx` (line 145)

```tsx
<a href="/studio">Open Studio</a>
```

You used a raw `<a>` tag for internal navigation. This causes a full page reload instead of client-side routing. In a Next.js app. Unforgivable.

### Foreign Keys That Don't Work
**File:** `src/lib/db.ts` (lines 20, 30)

You declared `ON DELETE CASCADE` but SQLite has foreign keys **disabled by default**. You never run `PRAGMA foreign_keys = ON;`. Deleting a project leaves orphaned images and comments in the database.

### Filename Collision
**File:** `src/app/api/projects/[projectId]/images/route.ts` (line 31)

```ts
const filename = `${Date.now()}.${ext}`;
```

Two uploads in the same millisecond collide. Unlikely? Yes. Possible with scripted uploads? Absolutely. Use `crypto.randomUUID()`.

### No 404 Handling
**File:** `src/app/studio/projects/[projectId]/page.tsx`

If I visit `/studio/projects/99999`, the API returns `{ project: undefined, images: [] }`. The page renders an empty project header with no title and a broken icon. No 404, no error boundary, no "Project not found" message.

### Credit Card Form Validates Nothing
**File:** `src/app/studio/settings/page.tsx` (lines 45–90)

- Expiry can be `99/99`.
- Card number has no Luhn check.
- CVC accepts any 4 digits.
- The "Save" button just sets `cardSaved = true` for 2 seconds. No API call. The form is theater.

### Comment Data Loss
**File:** `src/app/studio/projects/[projectId]/images/[imageId]/page.tsx` (lines 95–102)

```ts
async function sendComment() {
  await fetch(...);
  setNewComment("");
  setConfirmComment(false);
  fetchData();
}
```

If the POST fails, the modal closes, the comment text is wiped, and the user has no idea what happened. Their input is gone forever.

### Upload Directory Might Not Exist
**File:** `src/app/api/projects/[projectId]/images/route.ts` (line 34)

```ts
const filepath = join(process.cwd(), "public", "uploads", filename);
await writeFile(filepath, Buffer.from(bytes));
```

If `public/uploads/` doesn't exist, `writeFile` throws. You don't create the directory. First upload on a fresh deploy = 500 error.

---

## Summary

This codebase is not "almost done." It is a collection of UI mockups held together by naive assumptions about deployment, security, and state management. The implementer clearly knows how to make things *look* good but has no idea how to make them *work* at scale, securely, or accessibly.

**Blockers before any production consideration:**
1. Replace SQLite with a real database.
2. Add authentication and authorization to every API route.
3. Implement proper file upload to object storage with validation.
4. Fix every modal for focus trapping and ARIA.
5. Add error boundaries, loading states, and 404 handling.
6. Stop using `key={pathname}` on layout children.
7. Remove or properly secure the credit card form.
8. Add rate limiting.
9. Fix text contrast to meet WCAG AA.
10. Use `next/image` instead of raw `<img>` tags.

Until then, this is a prototype that should never see a production URL.
