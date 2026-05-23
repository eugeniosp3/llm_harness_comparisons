import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const db = getDb();
  const image: any = db.prepare('SELECT * FROM images WHERE id=?').get(params.id);
  if (!image) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const comments = db
    .prepare('SELECT * FROM comments WHERE image_id=? ORDER BY created_at ASC')
    .all(params.id);
  return NextResponse.json({ image, comments });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json().catch(() => ({}));
  const db = getDb();
  const image: any = db.prepare('SELECT * FROM images WHERE id=?').get(params.id);
  if (!image) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  // Only title/description editable post-creation per spec.
  const title = body.title !== undefined ? String(body.title).trim().slice(0, 120) : image.title;
  const description =
    body.description !== undefined ? String(body.description).trim().slice(0, 500) : image.description;
  db.prepare('UPDATE images SET title=?, description=?, updated_at=? WHERE id=?').run(
    title,
    description || null,
    Date.now(),
    params.id,
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const db = getDb();
  db.prepare('DELETE FROM images WHERE id=?').run(params.id);
  return NextResponse.json({ ok: true });
}
