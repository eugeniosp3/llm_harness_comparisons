import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ projectId: string; imageId: string }> }
) {
  const { imageId } = await params;
  const db = getDb();
  const image = db.prepare("SELECT * FROM images WHERE id = ?").get(Number(imageId));
  const comments = db
    .prepare("SELECT * FROM comments WHERE image_id = ? ORDER BY version_number DESC")
    .all(Number(imageId));
  return NextResponse.json({ image, comments });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string; imageId: string }> }
) {
  const { imageId } = await params;
  const body = await req.json();
  const db = getDb();
  const allowed = ["title", "description"];
  const sets: string[] = [];
  const vals: (string | number)[] = [];
  for (const key of allowed) {
    if (body[key] !== undefined) {
      sets.push(`${key} = ?`);
      vals.push(body[key]);
    }
  }
  if (sets.length === 0) return NextResponse.json({ error: "No fields" }, { status: 400 });
  vals.push(Number(imageId));
  db.prepare(`UPDATE images SET ${sets.join(", ")} WHERE id = ?`).run(...vals);
  return NextResponse.json({ success: true });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ projectId: string; imageId: string }> }
) {
  const { imageId } = await params;
  const db = getDb();
  db.prepare("DELETE FROM images WHERE id = ?").run(Number(imageId));
  return NextResponse.json({ success: true });
}
