import { NextResponse } from "next/server";
import { getDb, ImageRow } from "@/lib/db";
import { writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve, extname } from "node:path";
import { randomBytes } from "node:crypto";

const UPLOAD_DIR = resolve(process.cwd(), "public/uploads");

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT i.*,
        (SELECT video_path FROM takes WHERE id = i.current_take_id) AS current_video_path,
        (SELECT status FROM takes WHERE id = i.current_take_id) AS current_status
       FROM images i WHERE project_id = ? ORDER BY created_at DESC`
    )
    .all(Number(params.id));
  return NextResponse.json(rows);
}

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const projectId = Number(params.id);
  const ct = req.headers.get("content-type") || "";

  let title = "";
  let description = "";
  let user_prompt = "";
  let filePath = "";

  if (ct.includes("multipart/form-data")) {
    const form = await req.formData();
    title = String(form.get("title") || "").slice(0, 80);
    description = String(form.get("description") || "").slice(0, 500);
    user_prompt = String(form.get("user_prompt") || "").slice(0, 1500);
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File required." },
        { status: 400 }
      );
    }
    if (file.size > 12 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File too large (max 12MB)." },
        { status: 400 }
      );
    }
    const ext = (extname(file.name) || ".png").toLowerCase().slice(0, 8);
    const name = `${randomBytes(8).toString("hex")}${ext}`;
    if (!existsSync(UPLOAD_DIR)) await mkdir(UPLOAD_DIR, { recursive: true });
    const buf = Buffer.from(await file.arrayBuffer());
    await writeFile(join(UPLOAD_DIR, name), buf);
    filePath = `/uploads/${name}`;
  } else {
    // JSON fallback: caller passes a URL/path. Useful for seeding/demo.
    const body = (await req.json()) as Partial<ImageRow>;
    title = (body.title || "").slice(0, 80);
    description = (body.description || "").slice(0, 500);
    user_prompt = (body.user_prompt || "").slice(0, 1500);
    filePath = body.file_path || "";
    if (!filePath) {
      return NextResponse.json(
        { error: "file_path required." },
        { status: 400 }
      );
    }
  }

  const db = getDb();
  const r = db
    .prepare(
      `INSERT INTO images (project_id, title, description, file_path, user_prompt)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(projectId, title, description, filePath, user_prompt);
  const row = db
    .prepare("SELECT * FROM images WHERE id=?")
    .get(r.lastInsertRowid as number);
  return NextResponse.json(row);
}
