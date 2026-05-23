import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const db = getDb();
  const project = db.prepare("SELECT * FROM projects WHERE id = ?").get(Number(projectId));
  const images = db.prepare("SELECT * FROM images WHERE project_id = ? ORDER BY created_at DESC").all(Number(projectId));
  return NextResponse.json({ project, images });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const body = await req.json();
  const db = getDb();
  const allowed = ["title", "description", "category", "icon"];
  const sets: string[] = [];
  const vals: (string | number)[] = [];
  for (const key of allowed) {
    if (body[key] !== undefined) {
      sets.push(`${key} = ?`);
      vals.push(body[key]);
    }
  }
  if (sets.length === 0) return NextResponse.json({ error: "No fields to update" }, { status: 400 });
  vals.push(Number(projectId));
  db.prepare(`UPDATE projects SET ${sets.join(", ")} WHERE id = ?`).run(...vals);
  return NextResponse.json({ success: true });
}
