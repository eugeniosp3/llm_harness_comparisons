# LLM Harness Comparisons — May 22, 2026

Eight coding agents. One identical brief. Side-by-side.

## The Experiment

Same prompt handed to eight different `model + harness` combinations. Same resources (a reference video, style images, requirements doc). Same scoring questionnaire filled out by each agent at the end.

The brief: build an **image-to-video web app** — a NextJS + SQLite + Tailwind product with a luxury-feel scroll-scrubbed video landing page, a nested Studio workflow (Projects → Images → Editor with comment-as-version-history), a credit-metered pricing page, a waitlist that persists to SQLite, and a settings page. Full requirements live in [`may_22_2026/resources/prompt.md`](./may_22_2026/resources/prompt.md).

Each agent worked in its own folder, maintained a `diary.html`, and self-reported into a structured JSON questionnaire ([`may_22_2026/results/questionnaire.md`](./may_22_2026/results/questionnaire.md)).

## The Headline Result

**Pi harness + Claude Opus 4.7 won. By a mile.**

Every other harness produced something demo-able. Only Pi + Opus 4.7 produced something that felt like an actual product. The gap between first and second was bigger than the gap between second and last.

The bigger story: **the agents wildly overestimated themselves.** Self-scores clustered between 7 and 9 out of 10 across the board — including from the agent that produced the worst output of the entire experiment. The questionnaire was a useful liar-detector.

## Final Ranking (human-judged)

| Rank | Harness | Model | Notes |
|------|---------|-------|-------|
| 🥇 1 | **Pi** | **Claude Opus 4.7** | Clear winner. By a mile. |
| 🥈 2 | Claude CLI | Claude Opus 4.7 | Same model, weaker harness. |
| 🥉 3 | Pi | Kimi 2.6 | Best non-Anthropic showing. |
| 4 | Antigravity | Gemini 3.5 Flash (high) | Surprisingly competent. |
| 5 | Hermes | Codex GPT-5.5 | Decent prototype. |
| 6 | Pi | Codex GPT-5.5 | Pi couldn't save this model. |
| 7 | Codex | GPT-5.5 | Native Codex worse than Hermes. |
| 8 | Cursor | Composer 2.5 | Absolutely shitty. |

Full per-agent writeup → [`may_22_2026/results/README.md`](./may_22_2026/results/README.md)

## What's in this repo

```
.
├── may_22_2026/
│   ├── resources/          # Brief + style images + reference video
│   ├── results/            # Self-report JSONs + dashboard.html + writeup
│   ├── pi_claude/          # 🥇 Pi + Claude Opus 4.7
│   ├── claude/             # 🥈 Claude CLI + Claude Opus 4.7
│   ├── pi_kimi26/          # 🥉 Pi + Kimi 2.6
│   ├── antigravity/        # 4. Antigravity + Gemini 3.5 Flash high
│   ├── hermes/             # 5. Hermes + Codex GPT-5.5
│   ├── pi_codex/           # 6. Pi + Codex GPT-5.5
│   ├── codex/              # 7. Codex CLI + GPT-5.5
│   └── cursor/             # 8. Cursor + Composer 2.5
```

Each subfolder is a complete NextJS app and has a `HARNESS.md` describing which agent built it.

## Running any of them

```bash
cd may_22_2026/<harness>
npm install
npm run dev
```

(Most projects use SQLite + Next 15/16. `.env.example` files are committed where applicable.)

## Why it matters

Coding harnesses are not interchangeable. Same model, different harness = different product. Pi + Opus 4.7 spent its planning budget the way a senior engineer would — wireframes, subagent critiques, real verification — and it shows. Cursor + Composer 2.5 generated code in a hurry and produced something that barely compiles.

The model matters. The harness matters more than people think.
