import { NextResponse } from 'next/server';
import { all, insert, clampText } from '@/lib/db';
export async function GET() { return NextResponse.json(all('SELECT * FROM projects ORDER BY updated_at DESC;')); }
export async function POST(req: Request) {
  const b = await req.json();
  const title = clampText(b.title, 100), category = clampText(b.category, 30), description = clampText(b.description, 500), icon = clampText(b.icon, 4) || '🎬';
  if (!title || !category) return NextResponse.json({ error: 'Title and category are required' }, { status: 400 });
  const row = insert('projects', { title, category, description, icon });
  return NextResponse.json({ ok:true, id: row.id });
}
