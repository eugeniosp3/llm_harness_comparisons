import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET() {
  const db = getDb();
  const row = db.prepare("SELECT * FROM settings WHERE user_id='guest'").get();
  return NextResponse.json({ settings: row });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const db = getDb();
  const cur: any = db.prepare("SELECT * FROM settings WHERE user_id='guest'").get();
  if (!cur) return NextResponse.json({ error: 'Settings missing' }, { status: 500 });

  const theme = body.theme === 'light' || body.theme === 'dark' ? body.theme : cur.theme;
  const email = body.email !== undefined ? String(body.email).slice(0, 120) : cur.email;
  const phone = body.phone !== undefined ? String(body.phone).slice(0, 40) : cur.phone;
  const card = body.card_number ? String(body.card_number).replace(/\D/g, '') : null;
  const card_last4 = card && card.length >= 4 ? card.slice(-4) : cur.card_last4;
  const card_exp = body.card_exp !== undefined ? String(body.card_exp).slice(0, 7) : cur.card_exp;
  const telemetry_visible =
    body.telemetry_visible !== undefined ? (body.telemetry_visible ? 1 : 0) : cur.telemetry_visible;

  db.prepare(
    `UPDATE settings SET theme=?, email=?, phone=?, card_last4=?, card_exp=?, telemetry_visible=?, updated_at=? WHERE user_id='guest'`,
  ).run(theme, email, phone, card_last4, card_exp, telemetry_visible, Date.now());

  return NextResponse.json({ ok: true });
}
