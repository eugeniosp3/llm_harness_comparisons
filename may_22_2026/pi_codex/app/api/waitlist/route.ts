import { NextRequest, NextResponse } from "next/server";
import { openDb } from "../../../lib/db";

export const runtime = "nodejs";

type WaitlistPayload = { name?: string; email?: string; useCase?: string };

function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: NextRequest) {
  let payload: WaitlistPayload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = String(payload.name || "").trim();
  const email = String(payload.email || "").trim().toLowerCase();
  const useCase = String(payload.useCase || "").trim().slice(0, 500);

  if (name.length < 2) return NextResponse.json({ error: "Name is required" }, { status: 400 });
  if (!validEmail(email)) return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
  if (useCase.length < 4) return NextResponse.json({ error: "Use case is required" }, { status: 400 });

  const db = openDb();
  try {
    const stmt = db.prepare("INSERT INTO waitlist_entries (name, email, use_case, created_at) VALUES (:name, :email, :useCase, :createdAt)");
    stmt.run({ name, email, useCase, createdAt: new Date().toISOString() });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database error";
    if (message.includes("UNIQUE")) return NextResponse.json({ error: "Email already joined" }, { status: 409 });
    return NextResponse.json({ error: "Could not save waitlist entry" }, { status: 500 });
  } finally {
    db.close();
  }
}

export async function GET() {
  const db = openDb();
  try {
    const rows = db.prepare("SELECT id, name, email, use_case AS useCase, created_at AS createdAt FROM waitlist_entries ORDER BY id DESC LIMIT 50").all();
    return NextResponse.json({ rows });
  } finally {
    db.close();
  }
}
