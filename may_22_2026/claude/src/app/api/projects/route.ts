import { NextResponse } from "next/server";
import { getDb, ProjectRow } from "@/lib/db";
import { isProjectIconKey } from "@/lib/icons";

const TITLE_MAX = 80;
const DESC_MAX = 500;
const CAT_MAX = 30;

export async function GET() {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT p.*, (SELECT COUNT(*) FROM images WHERE project_id = p.id) AS image_count
       FROM projects p ORDER BY p.created_at DESC`
    )
    .all() as (ProjectRow & { image_count: number })[];
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  let body: Partial<ProjectRow>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const title = (body.title || "").trim().slice(0, TITLE_MAX);
  const description = (body.description || "").trim().slice(0, DESC_MAX);
  const category = (body.category || "").trim().slice(0, CAT_MAX);
  const iconRaw = (body.icon || "sparkles").trim();
  const icon = isProjectIconKey(iconRaw) ? iconRaw : "sparkles";

  if (!title) {
    return NextResponse.json({ error: "Title required." }, { status: 400 });
  }
  if (description.length > DESC_MAX || category.length > CAT_MAX) {
    return NextResponse.json({ error: "Field too long." }, { status: 400 });
  }

  const db = getDb();
  const r = db
    .prepare(
      "INSERT INTO projects (title, description, category, icon) VALUES (?, ?, ?, ?)"
    )
    .run(title, description, category, icon);
  const row = db
    .prepare("SELECT * FROM projects WHERE id=?")
    .get(r.lastInsertRowid as number);
  return NextResponse.json(row);
}
