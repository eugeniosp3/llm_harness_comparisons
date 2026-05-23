import { NextResponse } from 'next/server';
import { insert, clampText } from '@/lib/db';
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = clampText(body.email, 160).toLowerCase();
    if (!email || !email.includes('@')) return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
    const row = insert('waitlist', { email, name: clampText(body.name, 120), intended_use: clampText(body.intended_use, 500) });
    return NextResponse.json({ ok: true, id: row.id });
  } catch (e:any) { return NextResponse.json({ error: e.message?.includes('UNIQUE') ? 'You are already on the list.' : 'Could not join waitlist' }, { status: 400 }); }
}
