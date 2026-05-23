# pi_claude — 🥇 1st place

**Harness:** Pi coding agent
**Model:** Claude Opus 4.7 (reported as `claude-sonnet-4-5` in self-report, but actual run was Opus 4.7)
**Folder:** `may_22_2026/pi_claude/`

## The project

Image-to-video web app (NextJS + SQLite + Tailwind). Full brief at `../resources/prompt.md`. Required:

- Landing page with scroll-scrubbed video wallpaper (0:00 → 0:08.75, no audio, no trimming)
- Glassmorphic overlay (Apple-style)
- Marketing copy + credit-metered pricing
- Waitlist form persisting to SQLite
- Studio workflow: Projects → Images → Editor
- Comments as version history, with system-prompt jailbreak guard
- Settings page (credit card, theme, email, logout)
- 20 preset icons, 30-char category, 500-char descriptions
- Local SQLite, dbdocs ERD, .env, .gitignore

## What this harness+model produced

The clear winner. By a mile.

Self-reported:
> Next.js 14 + SQLite image-to-video studio with scroll-scrubbed glassmorphic hero, full project/image/version-history flow, server-side prompt chaining and jailbreak guard, settings, and a faked generation pipeline that loops the supplied demo video; production build passes and the full backend chain was smoke-tested.

Self-score: **8/10** — the only top-tier output that scored itself honestly.

## Verdict

Felt like a product, not a demo. Worth comparing every other folder against this one.
