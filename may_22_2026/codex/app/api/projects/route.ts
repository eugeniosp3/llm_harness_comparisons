import { NextResponse } from "next/server";
import { createProject } from "@/lib/studioStore";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json();
  const title = String(body.title ?? "").trim().slice(0, 80);
  const description = String(body.description ?? "").trim().slice(0, 500);
  const category = String(body.category ?? "").trim().slice(0, 30);
  const icon = String(body.icon ?? "film").trim();

  if (!title || !category) {
    return NextResponse.json({ error: "Project title and category are required." }, { status: 400 });
  }

  return NextResponse.json({ project: createProject({ title, description, category, icon }) });
}
