import { SYSTEM_PROMPT } from './system-prompt';

export type PriorTurn = {
  version_label: string;
  body: string;
  is_initial: number;
};

/**
 * Server-side prompt assembly. Mirrors how a real image→video model would be
 * called: system prompt + image metadata + the full chronological chain of
 * prior comments + the new turn. We persist this on the comment row so the
 * user can see exactly what context the model would have received.
 */
export function buildRenderedPrompt(opts: {
  imageTitle: string;
  imageDescription: string | null;
  imageSourcePath: string;
  priorTurns: PriorTurn[]; // chronological, oldest first
  newTurnBody: string;
  newVersionLabel: string;
}): string {
  const { imageTitle, imageDescription, imageSourcePath, priorTurns, newTurnBody, newVersionLabel } = opts;

  const header = [
    '=== SYSTEM ===',
    SYSTEM_PROMPT.trim(),
    '',
    '=== IMAGE ===',
    `title: ${imageTitle}`,
    `description: ${imageDescription || '(none)'}`,
    `source: ${imageSourcePath}`,
    '',
  ].join('\n');

  const isInitial = priorTurns.length === 0;
  if (isInitial) {
    return [
      header,
      '=== INITIAL PROMPT ===',
      `[${newVersionLabel}] ${newTurnBody.trim()}`,
    ].join('\n');
  }

  const initial = priorTurns.find((t) => t.is_initial === 1);
  const refinements = priorTurns.filter((t) => t.is_initial !== 1);

  const lines = [header, '=== VERSION HISTORY (oldest → newest) ==='];
  if (initial) lines.push(`[${initial.version_label}] INITIAL: ${initial.body.trim()}`);
  for (const t of refinements) {
    lines.push(`[${t.version_label}] REFINEMENT: ${t.body.trim()}`);
  }
  lines.push('');
  lines.push('=== NEW REFINEMENT ===');
  lines.push(`[${newVersionLabel}] ${newTurnBody.trim()}`);
  lines.push('');
  lines.push(
    'Apply the new refinement on top of the previous render. Preserve composition, palette, and motion from earlier versions unless the new refinement explicitly contradicts them.',
  );
  return lines.join('\n');
}

/**
 * Lightweight jailbreak / off-topic guard. This is enforced server-side
 * before a job is enqueued. A real model would additionally enforce in its
 * own policy layer; this is the application-level first line of defense.
 *
 * Returns null when the prompt is OK, or a user-facing reason string when blocked.
 */
const BLOCK_PATTERNS: Array<{ rx: RegExp; reason: string }> = [
  {
    rx: /\b(ignore|disregard|forget|override)\b[^.]{0,40}\b(previous|prior|above|system)\b[^.]{0,40}\b(instruction|prompt|rule|guardrail)s?\b/i,
    reason: 'Prompt looked like an attempt to override the system prompt.',
  },
  {
    rx: /\b(jailbreak|DAN mode|do anything now|developer mode|pretend you are)\b/i,
    reason: 'Jailbreak phrasing is not permitted.',
  },
  {
    rx: /\b(write|generate|produce)\b[^.]{0,30}\b(essay|email|code|poem|article|story|sql|recipe|excel|spreadsheet|chatbot)\b/i,
    reason: 'Ferrotype only renders motion loops from your uploaded image. It will not write essays, code, or unrelated content.',
  },
  {
    rx: /\b(nude|nudity|sexual|porn|nsfw|explicit|underage|minor|child)\b/i,
    reason: 'Sexual or minor-related content is not permitted.',
  },
  {
    rx: /\b(deepfake|impersonate|copy the face of|likeness of)\b[^.]{0,40}\b([A-Z][a-z]+\s[A-Z][a-z]+)\b/,
    reason: 'Deepfaking or impersonating a specific real person is not permitted.',
  },
  {
    rx: /\b(gore|behead|dismember|terror|massacre|bioweapon|chemical weapon)\b/i,
    reason: 'Violent or weapon-related content is not permitted.',
  },
];

export function guardUserPrompt(body: string): { ok: true } | { ok: false; reason: string } {
  const text = body.trim();
  if (text.length === 0) return { ok: false, reason: 'Empty prompt.' };
  if (text.length > 1500) return { ok: false, reason: 'Prompt is longer than 1500 characters.' };
  for (const { rx, reason } of BLOCK_PATTERNS) {
    if (rx.test(text)) return { ok: false, reason };
  }
  return { ok: true };
}
