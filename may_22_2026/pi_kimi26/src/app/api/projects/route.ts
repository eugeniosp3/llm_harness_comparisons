import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const db = getDb();
  const projects = db.prepare("SELECT * FROM projects ORDER BY created_at DESC").all();
  return NextResponse.json({ projects });
}

export async function POST(req: NextRequest) {
  const { title, description, category, icon } = await req.json();
  if (!title || !icon) {
    return NextResponse.json({ error: "Title and icon required" }, { status: 400 });
  }
  const db = getDb();
  const stmt = db.prepare(
    "INSERT INTO projects (title, description, category, icon) VALUES (?, ?, ?, ?)"
  );
  const result = stmt.run(title, description || "", category || "", icon);
  return NextResponse.json({ project: db.prepare("SELECT * FROM projects WHERE id = ?").get(result.lastInsertRowid) });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const db = getDb();
  db.prepare("DELETE FROM projects WHERE id = ?").run(Number(id));
  return NextResponse.json({ success: true });
}
