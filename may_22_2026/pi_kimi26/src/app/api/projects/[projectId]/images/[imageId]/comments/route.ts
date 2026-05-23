import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string; imageId: string }> }
) {
  const { imageId } = await params;
  const { content } = await req.json();
  if (!content) return NextResponse.json({ error: "Empty comment" }, { status: 400 });

  const db = getDb();
  const maxVersion = db
    .prepare("SELECT COALESCE(MAX(version_number), 0) as max FROM comments WHERE image_id = ?")
    .get(Number(imageId)) as { max: number };

  const newVersion = (maxVersion?.max || 0) + 1;
  db.prepare("INSERT INTO comments (image_id, content, version_number) VALUES (?, ?, ?)").run(
    Number(imageId),
    content,
    newVersion
  );

  // Trigger re-generation
  db.prepare("UPDATE images SET status = ? WHERE id = ?").run("generating", Number(imageId));

  return NextResponse.json({ success: true, version: newVersion });
}
