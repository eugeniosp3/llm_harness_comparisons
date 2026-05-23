import { NextResponse } from "next/server";
import { deleteImage, updateImageMeta } from "@/lib/studioStore";

export const runtime = "nodejs";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  updateImageMeta(id, {
    title: String(body.title ?? "").trim().slice(0, 80),
    description: String(body.description ?? "").trim().slice(0, 500)
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  deleteImage(id);
  return NextResponse.json({ ok: true });
}
