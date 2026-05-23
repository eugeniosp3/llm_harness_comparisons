import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { maybeCompleteProcessing } from "@/lib/generation";

type Params = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Params) {
  const { id } = await params;
  const images = db
    .prepare("SELECT * FROM images WHERE project_id = ? ORDER BY created_at DESC")
    .all(id) as Array<{ id: number }>;

  for (const row of images) {
    maybeCompleteProcessing(row.id);
  }

  const refreshed = db
    .prepare("SELECT * FROM images WHERE project_id = ? ORDER BY created_at DESC")
    .all(id);

  return NextResponse.json(refreshed);
}

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  const body = await request.json();
  const title = String(body.title ?? "").trim();
  const description = String(body.description ?? "").trim().slice(0, 500);
  const imagePath = String(body.image_path ?? "").trim();

  if (!title || !description || !imagePath) {
    return NextResponse.json(
      { error: "Title, description, and uploaded image are required" },
      { status: 400 },
    );
  }

  const project = db.prepare("SELECT id FROM projects WHERE id = ?").get(id);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const result = db
    .prepare(
      "INSERT INTO images (project_id, title, description, image_path) VALUES (?, ?, ?, ?)",
    )
    .run(id, title, description, imagePath);

  const image = db
    .prepare("SELECT * FROM images WHERE id = ?")
    .get(result.lastInsertRowid);

  return NextResponse.json(image, { status: 201 });
}
