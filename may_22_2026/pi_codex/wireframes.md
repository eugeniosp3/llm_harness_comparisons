# Wireframes — PI_CODEX_55

## Product frame
Invite-only tool for turning uploaded still images into short cinematic video assets. MVP sells the product, captures waitlist demand in SQLite, and demonstrates the full Studio workflow with local browser state; no auth, payment processing, or real model invocation.

## IA / Routes
- `/` — marketing landing page with scroll-scrubbed video wallpaper, glass hero, pricing, waitlist.
- `/studio` — all projects; create/delete project; project metadata with 20 preset icons.
- `/studio/projects/[id]` — project detail; image cards; create/delete image draft; metadata limits.
- `/studio/projects/[id]/images/[imageId]` — image editor; side-by-side source/video; prompt submission; versions timeline.
- `/settings` — top-level settings; beta billing placeholder, theme toggle, contact details, logout affordance.
- `/api/waitlist` — SQLite-backed waitlist submit/list endpoint.
- `/api/media/[file]` — safe server route for `/resources` assets using `path.join(process.cwd(), 'resources', file)` plus strict filename allowlist.

## Data layer decision
- Durable backend for this build: waitlist, projects, images, and version history are stored in local SQLite at `data/app.sqlite`.
- Uploaded image files are copied to `data/uploads` and served through `/api/uploads/[file]` so drafts survive refresh.
- Browser localStorage remains only as an offline fallback snapshot if the local API is unavailable.

## Wireframe 1 — Landing
```
[fixed video background: videomp_.mp4 muted, preload auto]
Scroll mapping: 0→8.75s across the hero's 180vh scrub stage; reverse when scrolling up.
Reduced motion: static `source_image.jpeg` poster, no shimmer.

[glass nav: logo | Product | Studio | Pricing | Settings | Join waitlist]

[hero glass panel]
  Eyebrow: Invite-only motion studio
  H1: Turn one image into cinematic motion.
  Copy: Upload a still. Direct a short generated video. Use it as background, content, or app asset.
  CTA: Join waitlist     Secondary: Explore Studio
  Micro stats: 8.75s cinematic loop | Credits, not subscriptions | Versioned prompts

[pricing glass rail]
  Starter $12 / 60 credits / 6 generations
  Studio $39 / 260 credits / 26 generations
  Production $149 / 1,200 credits / 120 generations

[waitlist glass form]
  name, email, use case, submit, success/error toast
```

## Wireframe 2 — Studio / All Projects
```
[sidebar nav: All Projects, Landing]
[header: Projects | New project button]
[empty state: Create your first motion board]
[project creation drawer]
  title, category max 30, description max 500, 20 icon grid
[project cards]
  icon, title, category, image count, description, open, delete -> confirm
Mobile: sidebar becomes horizontal pill nav; cards stack.
```

## 20 preset project icons
Campaign, Gallery, Product, Landscape, Portrait, Automotive, Fashion, Food, Travel, Music, Fitness, Real Estate, Events, Education, Gaming, Luxury, Nature, Tech, Social, Archive.

## Wireframe 3 — Project Selected
```
[breadcrumb: Studio / Project]
[project summary glass card]
[Add image button]
[empty state: Add the first still]
[image cards grid]
  thumbnail/source placeholder, title, description, status, open editor, delete -> confirm
Mobile: grid becomes one column.
```

## Wireframe 4 — Image Editor
```
[top bar: breadcrumb, Help, status]
[media comparison]
  [source image panel] click -> fullscreen modal
  [generated video panel] states: Empty / Generating shimmer + elapsed hint / Ready sample video / Error retry
  click video -> fullscreen modal when ready
[metadata form]
  title, description 500, steering prompt
  submit disabled until title + description + prompt exist
[guardrail disclosure]
  one-line read-only explanation; expandable "Why this works" with protected optimized prompt
[versions timeline]
  Version 1 = initial prompt
  New version prompt requires confirm because it triggers regeneration
  Each later version includes previous version context automatically
Mobile: media panels stack; versions move below form.
```

### Image editor state flow
```
Draft image -> title/description/prompt editable
Submit -> confirm -> Generating -> locked generation prompt + editable title/description
Complete -> Ready video + versions timeline active
New version prompt -> confirm -> Generating -> Ready/Error
Help modal explains comments/versions and credit impact.
```

## Wireframe 5 — Settings
```
[settings cards]
  billing placeholder: "Payment processing unavailable in beta"; no card-number inputs
  theme: light/dark toggle
  contact: email, phone, company
  logout button: returns to landing, no auth destruction
Mobile: single column cards.
```

## Style system notes
- Color: graphite/black camo base, orange amber CTA, alpine cyan accents, steel borders, electric blue secondary glow.
- Texture: subtle camo/noise gradients inspired by shirt; glass panels; precision instrument UI inspired by watch.
- Persona cue: rugged premium, not generic SaaS purple.
- A11y: high-contrast glass overlays, labels on all forms, keyboard-focus rings, reduced-motion static poster, no fake sensitive payment fields.

## Guardrails
- No login implementation in MVP; nav exposes all links.
- No real payment processing; settings billing is a safe placeholder.
- No real model invocation; generated video placeholder uses supplied sample and states generation is simulated.
- Waitlist persists to local SQLite only.
