# Bullish Critique — Ferrotype Wireframes

## What is GOOD

- **Scroll-scrubbed hero video (0–8.75s clamp)** — turns a passive landing page into an interactive demo before the user clicks anything. The frictionless "try before you try" is a rare UX hook. Double down: add a subtle playhead scrubber bar so first-time visitors grok the mechanic faster.
- **Locked editor state post-submit** — prevents destructive edits after generation starts. The `[Edit]` escape hatch for title/desc only respects user agency without risking pipeline state. This is disciplined product thinking.
- **Versioned conversation as generations** — `v1`, `v2`, `draft` with inline `@timestamp` and `▶ play` is a clean mental model. Users see history as a chat they already understand. The `⟳ regenerate` per version supports iteration loops without losing prior work.
- **Inline character counters + disabled submit** — zero-error form design. No red toast hell; validation is ambient. Every form in the app gets this treatment. Keep that standard.
- **Glass cards with solid backstop** — the contrast footnote (`≥AA`) signals this isn't an afterthought. Accessibility as a design constraint, not a post-launch audit. That earns trust.
- **Sidebar navigation (studio shell)** — three links + logout keeps the tool workspace from feeling like another SaaS dashboard. No notification bell, no upsell nudge, no badge spam. Calm UI for a creative tool.
- **Credit-metered pricing with 90-day roll** — simple math (`1 cr = 1 generation`) defangs decision fatigue. The roll creates urgency without dark patterns.

---

## AMPLIFY

1. **Make the shimmer placeholder iconic.** Right now it's a generic loading state. Make it a branded F-pattern wipe or grain-texture reveal so waiting feels like part of the aesthetic, not a system timeout.
2. **Turn the hero video scroll into a sharable moment.** At the end of the 8.75s scrub, offer a one-click "remix this from your own image" CTA that drops the user straight into `/studio` with an upload prompt. Bridge demo → action in a single click.
3. **Expose the system prompt toggle as a trust signal.** The `view ▾` on the editor is shy. Make it a visible, collapsible preamble (even read-only) so power users feel transparency and confidence in what the model sees.
