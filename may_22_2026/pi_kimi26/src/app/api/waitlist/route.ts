import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }
    const db = getDb();
    const stmt = db.prepare("INSERT INTO waitlist (email) VALUES (?)");
    stmt.run(email.trim().toLowerCase());
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message?.includes("UNIQUE constraint failed")) {
      return NextResponse.json({ error: "Already on waitlist" }, { status: 409 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
