import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const settings = db.prepare("SELECT * FROM user_settings WHERE id = 1").get();
  return NextResponse.json(settings);
}

export async function PATCH(request: Request) {
  const body = await request.json();
  const email = body.email !== undefined ? String(body.email) : undefined;
  const phone = body.phone !== undefined ? String(body.phone) : undefined;
  const theme =
    body.theme === "light" || body.theme === "dark" ? body.theme : undefined;
  const cardLast4 =
    body.card_last4 !== undefined
      ? String(body.card_last4).replace(/\D/g, "").slice(-4)
      : undefined;

  if (email !== undefined) {
    db.prepare("UPDATE user_settings SET email = ? WHERE id = 1").run(email);
  }
  if (phone !== undefined) {
    db.prepare("UPDATE user_settings SET phone = ? WHERE id = 1").run(phone);
  }
  if (theme !== undefined) {
    db.prepare("UPDATE user_settings SET theme = ? WHERE id = 1").run(theme);
  }
  if (cardLast4 !== undefined) {
    db.prepare("UPDATE user_settings SET card_last4 = ? WHERE id = 1").run(
      cardLast4,
    );
  }

  const topup = Number(body.topup_credits ?? 0);
  if (topup > 0 && topup <= 500) {
    db.prepare(
      "UPDATE user_settings SET credits_balance = credits_balance + ? WHERE id = 1",
    ).run(topup);
  }

  db.prepare(
    "UPDATE user_settings SET updated_at = datetime('now') WHERE id = 1",
  ).run();

  const settings = db.prepare("SELECT * FROM user_settings WHERE id = 1").get();
  return NextResponse.json(settings);
}
