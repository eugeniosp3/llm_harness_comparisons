import { NextResponse } from "next/server";
import { createImage } from "@/lib/studioStore";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json();
  const projectId = String(body.projectId ?? "").trim();
  const title = String(body.title ?? "").trim().slice(0, 80);
  const description = String(body.description ?? "").trim().slice(0, 500);
  const sourceUrl = String(body.sourceUrl ?? "").trim();

  if (!projectId || !title || !sourceUrl) {
    return NextResponse.json({ error: "Project, title, and image are required." }, { status: 400 });
  }

  return NextResponse.json({ image: createImage({ projectId, title, description, sourceUrl }) });
}
