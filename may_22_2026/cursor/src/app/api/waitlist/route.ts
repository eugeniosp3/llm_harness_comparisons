import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  const { email } = await request.json();
  if (!email || typeof email !== "string" || !email.includes("@")) {
    return NextResponse.json({ error: "Valid email required" }, { status: 400 });
  }

  try {
    db.prepare("INSERT INTO waitlist_entries (email) VALUES (?)").run(
      email.trim().toLowerCase(),
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Email already registered" },
      { status: 409 },
    );
  }
}

export async function GET() {
  const rows = db
    .prepare("SELECT id, email, created_at FROM waitlist_entries ORDER BY id DESC")
    .all();
  return NextResponse.json(rows);
}
