import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let payload: { email?: string; source?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const email = (payload.email || "").trim().toLowerCase();
  const source = (payload.source || "landing").slice(0, 64);

  if (!email || !EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json(
      { error: "Please enter a valid email." },
      { status: 400 }
    );
  }

  const db = getDb();
  let dedup = false;
  try {
    db.prepare("INSERT INTO waitlist (email, source) VALUES (?, ?)").run(
      email,
      source
    );
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("UNIQUE")) {
      dedup = true;
    } else {
      return NextResponse.json({ error: "Failed to save." }, { status: 500 });
    }
  }

  // Position = id of this row (auto-increment ≈ join order). Stable
  // even after deletes, which is what we want for "you're #N".
  const row = db
    .prepare("SELECT id FROM waitlist WHERE email = ?")
    .get(email) as { id: number } | undefined;
  const count = (
    db.prepare("SELECT COUNT(*) AS c FROM waitlist").get() as { c: number }
  ).c;

  return NextResponse.json({
    ok: true,
    dedup,
    position: row?.id ?? null,
    cohortSize: count,
  });
}

export async function GET() {
  const db = getDb();
  const count = (
    db.prepare("SELECT COUNT(*) AS c FROM waitlist").get() as { c: number }
  ).c;
  return NextResponse.json({ count });
}
