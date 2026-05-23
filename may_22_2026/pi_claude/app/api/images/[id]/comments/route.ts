import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { newId } from '@/lib/id';
import { startWorker } from '@/lib/worker';
import { buildRenderedPrompt, guardUserPrompt, PriorTurn } from '@/lib/prompt-chain';

export const runtime = 'nodejs';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM comments WHERE image_id=? ORDER BY created_at ASC')
    .all(params.id);
  return NextResponse.json({ comments: rows });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  startWorker();
  const db = getDb();
  const image: any = db.prepare('SELECT * FROM images WHERE id=?').get(params.id);
  if (!image) return NextResponse.json({ error: 'Image not found' }, { status: 404 });

  // one-in-flight guard
  const inflight = db
    .prepare(`SELECT id FROM jobs WHERE image_id=? AND status IN ('queued','processing')`)
    .get(params.id);
  if (inflight) {
    return NextResponse.json({ error: 'A generation is already in flight for this image.' }, { status: 409 });
  }

  const body = await req.json().catch(() => ({}));
  const text = String(body?.body ?? '').trim().slice(0, 2000);

  const guard = guardUserPrompt(text);
  if (!guard.ok) {
    return NextResponse.json({ error: guard.reason }, { status: 422 });
  }

  // Build chained, system-prefixed prompt that mirrors what a real model would see.
  const priorTurns = db
    .prepare(
      'SELECT version_label, body, is_initial FROM comments WHERE image_id=? ORDER BY created_at ASC',
    )
    .all(params.id) as PriorTurn[];

  const idx = priorTurns.length + 1;
  const versionLabel = `v${idx}`;
  const isInitial = idx === 1 ? 1 : 0;

  const renderedPrompt = buildRenderedPrompt({
    imageTitle: image.title,
    imageDescription: image.description,
    imageSourcePath: image.source_path,
    priorTurns,
    newTurnBody: text,
    newVersionLabel: versionLabel,
  });

  const id = newId('cmt');
  const now = Date.now();
  db.prepare(
    `INSERT INTO comments (id, image_id, body, is_initial, version_label, video_path, rendered_prompt, created_at)
     VALUES (?, ?, ?, ?, ?, NULL, ?, ?)`,
  ).run(id, params.id, text, isInitial, versionLabel, renderedPrompt, now);

  // Enqueue job
  const jobId = newId('job');
  db.prepare(
    `INSERT INTO jobs (id, image_id, comment_id, status, created_at) VALUES (?, ?, ?, 'queued', ?)`,
  ).run(jobId, params.id, id, now);

  // Mark image queued
  db.prepare('UPDATE images SET status=?, updated_at=? WHERE id=?').run('queued', now, params.id);

  // Decrement credits (informational)
  db.prepare(
    `UPDATE settings SET credits = MAX(credits - 1, 0), updated_at=? WHERE user_id='guest'`,
  ).run(now);

  const comment = db.prepare('SELECT * FROM comments WHERE id=?').get(id);
  return NextResponse.json({ comment, job_id: jobId });
}
