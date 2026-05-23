import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { getDb } from '@/lib/db';
import { newId } from '@/lib/id';

export const runtime = 'nodejs';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const db = getDb();
  const rows = db
    .prepare(`SELECT * FROM images WHERE project_id=? ORDER BY created_at DESC`)
    .all(params.id);
  return NextResponse.json({ images: rows });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const db = getDb();
  const project = db.prepare('SELECT id FROM projects WHERE id=?').get(params.id);
  if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: 'Bad form data' }, { status: 400 });

  const file = form.get('file') as unknown as File | null;
  const title = String(form.get('title') ?? '').trim().slice(0, 120);
  const description = String(form.get('description') ?? '').trim().slice(0, 500);

  if (!file) return NextResponse.json({ error: 'File required' }, { status: 400 });
  if (!title) return NextResponse.json({ error: 'Title required' }, { status: 400 });

  // size guard (10MB)
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.byteLength > 10 * 1024 * 1024) {
    return NextResponse.json({ error: 'File >10MB' }, { status: 413 });
  }
  // type guard
  const type = (file as any).type || '';
  if (!/^image\/(png|jpe?g|webp)$/.test(type)) {
    return NextResponse.json({ error: 'PNG, JPG, or WEBP only' }, { status: 415 });
  }

  const id = newId('img');
  const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
  const relDir = path.posix.join('/uploads', params.id, id);
  const absDir = path.join(process.cwd(), 'public', relDir);
  fs.mkdirSync(absDir, { recursive: true });
  const sourcePath = path.posix.join(relDir, `source.${ext}`);
  fs.writeFileSync(path.join(process.cwd(), 'public', sourcePath), buf);

  const now = Date.now();
  db.prepare(
    `INSERT INTO images (id, project_id, title, description, source_path, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 'idle', ?, ?)`,
  ).run(id, params.id, title, description || null, sourcePath, now, now);

  // bump project updated_at
  db.prepare('UPDATE projects SET updated_at=? WHERE id=?').run(now, params.id);

  const image = db.prepare('SELECT * FROM images WHERE id=?').get(id);
  return NextResponse.json({ image });
}
