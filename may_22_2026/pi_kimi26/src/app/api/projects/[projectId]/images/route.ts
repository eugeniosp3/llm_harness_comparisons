import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { join } from "path";
import { writeFile } from "fs/promises";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const db = getDb();
  const images = db
    .prepare("SELECT * FROM images WHERE project_id = ? ORDER BY created_at DESC")
    .all(Number(projectId));
  return NextResponse.json({ images });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const formData = await req.formData();
  const title = (formData.get("title") as string) || "Untitled";
  const description = (formData.get("description") as string) || "";
  const prompt = (formData.get("prompt") as string) || "";
  const file = formData.get("image") as File;

  if (!file) return NextResponse.json({ error: "No image" }, { status: 400 });

  const bytes = await file.arrayBuffer();
  const ext = file.name.split(".").pop() || "jpg";
  const filename = `${Date.now()}.${ext}`;
  const filepath = join(process.cwd(), "public", "uploads", filename);
  await writeFile(filepath, Buffer.from(bytes));

  const db = getDb();
  const stmt = db.prepare(
    "INSERT INTO images (project_id, title, description, image_path, prompt, status) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const result = stmt.run(
    Number(projectId),
    title,
    description,
    `/uploads/${filename}`,
    prompt,
    "generating"
  );

  // Insert initial comment as version 1
  db.prepare("INSERT INTO comments (image_id, content, version_number) VALUES (?, ?, ?)").run(
    result.lastInsertRowid,
    prompt || "Initial generation",
    1
  );

  const image = db.prepare("SELECT * FROM images WHERE id = ?").get(result.lastInsertRowid);
  return NextResponse.json({ image });
}
