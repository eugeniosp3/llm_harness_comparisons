# Results — May 22, 2026

Eight coding agents. Identical brief. Side-by-side bake-off.

## TL;DR

**Pi + Claude Opus 4.7 won. By a mile.**

The other clear finding: **every agent overestimated itself.** Self-scores clustered between 7 and 9 out of 10 across the board, including from the agent that produced the worst output in the experiment.

## Final Ranking

| Rank | Harness | Model | Self-score | Actual |
|------|---------|-------|------------|--------|
| 🥇 1 | **Pi** | **Claude Opus 4.7** | 8/10 | First by a mile |
| 🥈 2 | Claude CLI | Claude Opus 4.7 | 7/10 | Strong second |
| 🥉 3 | Pi | Kimi 2.6 | 8/10 | Best non-Anthropic |
| 4 | Antigravity | Gemini 3.5 Flash high | **9/10** | Massively over-rated |
| 5 | Hermes | Codex GPT-5.5 | 8/10 | Best of the GPT-5.5 cluster |
| 6 | Pi | Codex GPT-5.5 | 8/10 | Harness can't save a weak model |
| 7 | Codex CLI | GPT-5.5 | 8/10 | Worse than Hermes on same model |
| 8 | Cursor | Composer 2.5 | 8/10 | **Absolutely shitty** |

Raw self-reports are the per-agent JSON files in this folder. Visual summary is in [`dashboard.html`](./dashboard.html). The scoring rubric every agent filled out is in [`questionnaire.md`](./questionnaire.md).

## Findings

### 1. The agents are unreliable narrators

Six of eight agents scored themselves 8/10 or higher. The actual quality range was enormous — from product-grade to barely-compiling. Self-rating was almost useless as a quality signal.

The worst output (Cursor + Composer 2.5) rated itself the same 8/10 as outputs that were several tiers better. The most self-aware agent (Claude CLI + Opus 4.7) gave itself a 7 and explicitly admitted it never launched the dev server.

**Takeaway:** Don't trust agent self-reports. Treat them as marketing copy, not QA.

### 2. Harness matters more than people assume

Same Opus 4.7, two harnesses, two very different outputs:
- **Pi + Opus 4.7** → 1st place, product-grade
- **Claude CLI + Opus 4.7** → 2nd place, careful prototype

The Pi harness pushed Opus into senior-engineer behavior: wireframes, subagent critiques, real verification, end-to-end smoke testing. Claude CLI on the same model did most of the same steps but never ran the app.

The harness sets the floor and ceiling. The model just decides where in that range you land.

### 3. The harness can lift a model — but only so far

Pi's scaffolding produced **3rd-place output from Kimi 2.6** — beating Antigravity+Gemini and every GPT-5.5 variant including pi-hosted ones.

But Pi + Codex GPT-5.5 finished 6th. Same harness, weaker model, can't carry it.

Harness amplifies. It doesn't replace.

### 4. The GPT-5.5 cluster ranked weirdly

Same model, three harnesses, three placements:
- Hermes + Codex GPT-5.5 → 5th
- Pi + Codex GPT-5.5 → 6th
- Codex CLI + GPT-5.5 → 7th

Hermes' scaffolding beat Pi's *for this specific model*. Pi's strength shows up on better models; on GPT-5.5 it didn't dominate. Native Codex CLI was the worst of the three — the official harness underperformed third-party scaffolds.

### 5. Cursor + Composer 2.5 was the floor

Cursor generated code fastest and shipped the worst product. Speed without taste produces volume, not quality. Then rated itself 8/10.

## How to read the per-agent JSONs

Every agent answered the same questionnaire ([`questionnaire.md`](./questionnaire.md)) which forces honest yes/no flags on things like:

- Did the dev server actually run?
- Did SQLite writes verify?
- Was the video stripped of audio?
- Did you do the 5-pass requirement analysis?
- Did you run real subagent critiques?
- Is video generation real or mocked? (All mocked — none have real Gemini Omni access.)

The yes/no flags tell the real story far better than the 1–10 score.

## Files in this folder

- `pi_claude.json` — 🥇
- `claude_cli.json` — 🥈
- `pi_kimi.json` — 🥉
- `antigravity.json` — 4th
- `hermes.json` — 5th
- `pi_codex.json` — 6th
- `codex_cli.json` — 7th
- `cursor.json` — 8th
- `dashboard.html` — visual summary of all eight
- `questionnaire.md` — the rubric each agent answered
