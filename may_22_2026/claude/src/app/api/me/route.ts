import { NextResponse } from "next/server";
import { getDb, UserRow } from "@/lib/db";

export async function GET() {
  const db = getDb();
  const me = db.prepare("SELECT * FROM users ORDER BY id LIMIT 1").get() as
    | UserRow
    | undefined;
  return NextResponse.json(me ?? null);
}

export async function PATCH(req: Request) {
  let payload: Partial<UserRow>;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const db = getDb();
  const me = db.prepare("SELECT id FROM users ORDER BY id LIMIT 1").get() as
    | { id: number }
    | undefined;
  if (!me) return NextResponse.json({ error: "No user." }, { status: 404 });

  const allowed: (keyof UserRow)[] = [
    "email",
    "name",
    "theme",
    "card_last4",
    "contact_phone",
  ];
  const updates: string[] = [];
  const values: (string | number)[] = [];
  for (const k of allowed) {
    if (k in payload && payload[k] !== undefined) {
      let v: string | number = payload[k] as string | number;
      if (k === "theme" && v !== "dark" && v !== "light") {
        return NextResponse.json(
          { error: "Theme must be 'dark' or 'light'." },
          { status: 400 }
        );
      }
      if (k === "card_last4") {
        const digits = String(v).replace(/\D/g, "");
        if (digits.length !== 4) {
          return NextResponse.json(
            { error: "card_last4 must be exactly 4 digits." },
            { status: 400 }
          );
        }
        v = digits;
      }
      if (k === "email") {
        const s = String(v).trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) || s.length > 254) {
          return NextResponse.json(
            { error: "Invalid email." },
            { status: 400 }
          );
        }
        v = s;
      }
      updates.push(`${k} = ?`);
      values.push(v);
    }
  }
  if (!updates.length) return NextResponse.json({ ok: true, noop: true });

  values.push(me.id);
  db.prepare(`UPDATE users SET ${updates.join(", ")} WHERE id = ?`).run(
    ...values
  );
  const updated = db.prepare("SELECT * FROM users WHERE id=?").get(me.id);
  return NextResponse.json(updated);
}
