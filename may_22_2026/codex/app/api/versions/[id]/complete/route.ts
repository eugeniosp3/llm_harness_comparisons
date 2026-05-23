import { NextResponse } from "next/server";
import { completeVersion } from "@/lib/studioStore";

export const runtime = "nodejs";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  completeVersion(id);
  return NextResponse.json({ ok: true, videoUrl: "/media/videomp_.mp4" });
}
