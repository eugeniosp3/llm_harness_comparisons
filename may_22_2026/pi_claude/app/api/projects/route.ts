import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { newId } from '@/lib/id';
import { PROJECT_ICONS } from '@/lib/icons';

export const runtime = 'nodejs';

export async function GET() {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT p.*, (SELECT COUNT(*) FROM images i WHERE i.project_id = p.id) AS image_count
       FROM projects p
       WHERE p.user_id='guest'
       ORDER BY p.updated_at DESC`,
    )
    .all();
  return NextResponse.json({ projects: rows });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const title = String(body?.title ?? '').trim().slice(0, 120);
  const category = String(body?.category ?? '').trim().slice(0, 30);
  const description = String(body?.description ?? '').trim().slice(0, 500);
  const icon = String(body?.icon ?? '');

  if (!title) return NextResponse.json({ error: 'Title required' }, { status: 400 });
  if (!category) return NextResponse.json({ error: 'Category required (≤30 chars)' }, { status: 400 });
  if (!PROJECT_ICONS.includes(icon as any)) {
    return NextResponse.json({ error: 'Pick one of the preset icons' }, { status: 400 });
  }

  const db = getDb();
  const id = newId('prj');
  const now = Date.now();
  db.prepare(
    `INSERT INTO projects (id, user_id, title, category, description, icon, created_at, updated_at)
     VALUES (?, 'guest', ?, ?, ?, ?, ?, ?)`,
  ).run(id, title, category, description || null, icon, now, now);
  const project = db.prepare('SELECT * FROM projects WHERE id=?').get(id);
  return NextResponse.json({ project });
}
