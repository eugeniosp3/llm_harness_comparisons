import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const name = String(body?.name ?? '').trim().slice(0, 80);
  const email = String(body?.email ?? '').trim().toLowerCase().slice(0, 120);
  const useCase = String(body?.use_case ?? '').trim().slice(0, 200);

  if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });
  if (!/.+@.+\..+/.test(email)) return NextResponse.json({ error: 'Valid email required' }, { status: 400 });

  const db = getDb();
  try {
    db.prepare(
      'INSERT INTO waitlist (name, email, use_case, created_at) VALUES (?, ?, ?, ?)',
    ).run(name, email, useCase || null, Date.now());
  } catch (e: any) {
    if (String(e?.message).includes('UNIQUE')) {
      return NextResponse.json({ ok: true, dedup: true });
    }
    return NextResponse.json({ error: 'DB error' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function GET() {
  const db = getDb();
  const count = (db.prepare('SELECT COUNT(*) as c FROM waitlist').get() as any).c;
  return NextResponse.json({ count });
}
