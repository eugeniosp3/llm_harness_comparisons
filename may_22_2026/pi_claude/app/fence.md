# Ferrotype — On-the-Fence Critique

## "This could work IF…"

1. **…the scroll-scrub video actually feels good at 30fps.** Video scrubbing on wheel/trackpad is notoriously janky. A 8.75s clip at 30fps = 263 frames total. On a 12-section marketing page that's under 2 frames per scroll pixel range. If the debounce/throttle is off by even 20ms, it'll feel like stutter, not polish. This works only if the scrub is requestAnimationFrame-tight with passive listeners and a preloaded frame atlas fallback.

2. **…"credits roll 90 days" doesn't silently strand users.** A $9 buy-in that expires creates angry support. The pricing wireframe omits rollover rules, refund policy, or a "buy more" mid-cycle path. Revenue model works IF there's a gentle credit-refresh UI and clear expiry nudges before week 12.

3. **…the "fake job runner" doesn't teach users to distrust the product.** Demo modes that fake latency and output work for startups, but if every user in beta sees the *same* stock loop, word travels fast. This works IF the loop has enough randomness (direction, speed, crop) to feel personal, AND there's a visible "beta: not production AI" disclosure.

4. **…the version history conversation doesn't become linear spaghetti.** Each "Send & regenerate" forks off the previous output. With no branching UI shown, users will hit dead ends ("v3 was good, v4 broke it, now how do I get back to v3's vibe?"). This works IF each version is a true save-state with a [Fork from here] option, not just a scrollback log.

5. **…project categories mean something.** The wireframe shows "Category · 30c" but category isn't used in flow filtering, pricing, or generation. Is it for admin taxonomy? SEO? If it's free text, it's noise. This works IF categories gate style presets or model parameters.

6. **…the Settings page isn't orphaned.** There's no Settings link in the Top Nav wireframe — it's mentioned as existing but only reachable from the Studio sidebar. A marketing user who wants dark mode before signing up has no path. This works IF Settings lives as a modal or footer link on `/` too.

7. **…image upload constraints are surfaced before error.** No wireframe shows file-size limits, formats, or dimension requirements. A user dropping a 50MB TIFF gets a generic fail. This works IF the upload area has a visible constraints callout (`PNG/JPG, ≤10MB, any ratio`).

---

## Ambiguities

- **Waitlist vs. beta usage conflict.** The hero says "Join the waitlist" but the product has a free Studio with credits. Is the waitlist for *full* access or is everyone in beta? The flow is unclear.
- **Project deletion — hard or soft?** The card shows "… delete" but Settings has no "Deleted projects" recovery. Accidental deletions = permanent data loss.
- **The telemetry readout.** `v1` in the corner of *every* page is distracting. Is this a debug overlay? If toggleable in Settings, why visible by default?
- **"Logout" in Studio sidebar, "Log out" in Settings.** Inconsistent copy. Worse: single guest user, so what does logout actually do — clear localStorage? Show a blank state? Redirect to `/`?

---

## Missing Flows

1. **Empty states.** No wireframe for zero projects, zero images in a project, or a failed generation. Every list view needs a "what now?" scaffold.
2. **Payment flow.** Pricing exists but no checkout/checkout-success. Where does the user buy credits? In Settings? Inline in Studio when credits hit zero?
3. **Error handling.** Form validation is mentioned (inline counters) but server errors, generation failures, network drops — zero UI for any of it.
4. **Fullscreen / lightbox close UX.** "Tap → fullscreen" is shown but not how to exit. Escape key? Tap again? Swipe?
5. **Onboarding.** A first-time user landing on `/studio` sees the Projects shell with zero context. Where's the tutorial, tooltip tour, or first-project template?

---

## NEEDS CLARITY:

1. **Credit lifecycle & mid-cycle purchases.** Are credits consumed per-image or per-project? Can a user top up without buying a new tier? What happens to unused credits at day 91?
2. **What's "real" in the beta.** Is every generation the same stock loop? If so, when does real AI replace it? Users need transparency or the product risks a "vaporware" label.
3. **Auth vs. guest data persistence.** If I'm `user_id='guest'`, where does my data live? LocalStorage? SQLite row with a cookie? What happens when I clear cookies — are my projects gone forever? The single-guest model is the architectural spine; it must be explained to users at first project save.
