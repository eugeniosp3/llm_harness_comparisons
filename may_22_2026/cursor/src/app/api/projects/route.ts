import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { PROJECT_ICONS } from "@/lib/constants";

export async function GET() {
  const projects = db
    .prepare("SELECT * FROM projects ORDER BY created_at DESC")
    .all();
  return NextResponse.json(projects);
}

export async function POST(request: Request) {
  const body = await request.json();
  const title = String(body.title ?? "").trim();
  const description = String(body.description ?? "").trim().slice(0, 500);
  const category = String(body.category ?? "").slice(0, 30);
  const icon = PROJECT_ICONS.includes(body.icon) ? body.icon : "Sparkles";

  if (!title || !description) {
    return NextResponse.json(
      { error: "Title and description are required" },
      { status: 400 },
    );
  }

  const result = db
    .prepare(
      "INSERT INTO projects (title, description, category, icon) VALUES (?, ?, ?, ?)",
    )
    .run(title, description, category, icon);

  const project = db
    .prepare("SELECT * FROM projects WHERE id = ?")
    .get(result.lastInsertRowid);

  return NextResponse.json(project, { status: 201 });
}
