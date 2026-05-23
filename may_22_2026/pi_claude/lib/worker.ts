// Fake background job worker. Polls the jobs table and flips statuses on a timer.
// In a real app this would hand off to a queue + model service.

import { getDb } from './db';

let started = false;

function tick() {
  const db = getDb();
  const now = Date.now();

  // Pick up queued jobs (one at a time per image)
  const queued = db
    .prepare(
      `SELECT * FROM jobs
       WHERE status='queued'
         AND image_id NOT IN (SELECT image_id FROM jobs WHERE status='processing')
       ORDER BY created_at ASC LIMIT 4`,
    )
    .all() as Array<{ id: string; image_id: string; comment_id: string; created_at: number }>;

  for (const j of queued) {
    db.prepare(`UPDATE jobs SET status='processing', started_at=? WHERE id=?`).run(now, j.id);
    db.prepare(`UPDATE images SET status='processing', updated_at=? WHERE id=?`).run(now, j.image_id);
  }

  // Finish processing jobs after ~6s
  const processing = db
    .prepare(
      `SELECT j.*, i.source_path AS source_path FROM jobs j
       JOIN images i ON i.id = j.image_id
       WHERE j.status='processing' AND j.started_at IS NOT NULL
         AND (? - j.started_at) > 6000`,
    )
    .all(now) as Array<{
    id: string;
    image_id: string;
    comment_id: string;
    source_path: string;
  }>;

  for (const j of processing) {
    // "Rendered video" = the demo hero loop we ship in /public.
    // In a real pipeline this is where we'd write a per-job mp4.
    const renderedPath = '/demo/hero-loop.mp4';
    db.prepare(`UPDATE jobs SET status='done', finished_at=? WHERE id=?`).run(now, j.id);
    db.prepare(`UPDATE comments SET video_path=? WHERE id=?`).run(renderedPath, j.comment_id);
    db.prepare(
      `UPDATE images SET status='done', video_path=?, current_version_id=?, updated_at=? WHERE id=?`,
    ).run(renderedPath, j.comment_id, now, j.image_id);
  }
}

export function startWorker() {
  if (started) return;
  started = true;
  // Initialize the DB to ensure tables exist before ticking
  getDb();
  setInterval(() => {
    try {
      tick();
    } catch (e) {
      console.error('[worker]', e);
    }
  }, 1500);
}
