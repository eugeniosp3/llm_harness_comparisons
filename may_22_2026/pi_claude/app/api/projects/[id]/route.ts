import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const db = getDb();
  const project = db.prepare('SELECT * FROM projects WHERE id=?').get(params.id);
  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ project });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json().catch(() => ({}));
  const db = getDb();
  const project: any = db.prepare('SELECT * FROM projects WHERE id=?').get(params.id);
  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const title = body.title !== undefined ? String(body.title).trim().slice(0, 120) : project.title;
  const description =
    body.description !== undefined ? String(body.description).trim().slice(0, 500) : project.description;
  const category =
    body.category !== undefined ? String(body.category).trim().slice(0, 30) : project.category;
  const icon = body.icon !== undefined ? String(body.icon) : project.icon;

  db.prepare(
    `UPDATE projects SET title=?, description=?, category=?, icon=?, updated_at=? WHERE id=?`,
  ).run(title, description || null, category, icon, Date.now(), params.id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const db = getDb();
  db.prepare('DELETE FROM projects WHERE id=?').run(params.id);
  return NextResponse.json({ ok: true });
}
