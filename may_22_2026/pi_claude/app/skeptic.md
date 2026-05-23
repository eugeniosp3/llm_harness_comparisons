# Skeptic Review: Ferrotype Wireframes

## The verdict: too much theater, not enough product.

Here is what is broken or bloated:

1. **Scroll-scrubbed hero video** — A niche, fragile technique that will burn days tuning Safari vs Chrome vs mobile. For a prototype with a fake backend, this is pure vanity. A looping muted `<video>` would be done by lunch. This choice is ego-driven, not user-driven.

2. **Telemetry corner readout** — `t=00:00.000 frame=000 fps=30 v1` is not a user-facing feature; it is a developer toy. Hiding it behind a Settings toggle does not make it real product work. Cut it.

3. **Three-tier SaaS pricing with credit expiration** — The user is "single guest, no auth." The generation pipeline is fake. Yet here is a fully articulated revenue model. This is product theater: it looks like a real SaaS in a slide deck but adds zero value to the working prototype.

4. **Chat-style version history as a core workflow** — "v1 initial", "v2 make sky purpler", draft input, regenerate. This is a heavy UI pattern borrowed from ChatGPT that makes no sense for image→video. The user uploaded one photo and wants one loop. Forcing a threaded conversation over a fake job runner is overdesign.

5. **20-glyph Lucide icon picker in the New Project modal** — Precisely specifying a 4×5 grid of 20 icons suggests the author has already mentally shipped v2. For an MVP, a default icon or upload option is plenty. This is premature pixel-massage.

6. **Credit card form with masked fields** — Labeled `(DEMO)`, yet it lives in Settings. Why include a non-functional payment form at all? It signals the author wants to look like a real company, not build a working demo.

7. **The entire generation pipeline is fake** — The document admits this plainly ("fake job runner... writing a stock loop"). That is fine for a prototype, but the wireframes then pile on version history, status badges, credit metering, and waitlists as if the engine beneath were real. Wireframes should scale with actual capabilities.

---

## CUT THIS:

1. **Scroll-scrubbed hero video** — Replace with a simple autoplay loop. The scrub mechanic is weeks of edge-case pain for zero functional gain.
2. **Version history / chat-style conversation thread** — One submit per image → one result. No threaded re-renders on a fake pipeline.
3. **Three-tier credit system** — A single free/demo mode is honest. Credit tiers, expiration, and per-generation costing are fantasy accounting in a demo.
