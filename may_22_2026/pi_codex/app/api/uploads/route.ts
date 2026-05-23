import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const extensionByType: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif"
};

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Image file is required" }, { status: 400 });
  if (!allowedTypes.has(file.type)) return NextResponse.json({ error: "Unsupported image type" }, { status: 415 });
  if (file.size > 8 * 1024 * 1024) return NextResponse.json({ error: "Image must be under 8MB" }, { status: 413 });

  const dir = path.join(process.cwd(), "data", "uploads");
  mkdirSync(dir, { recursive: true });
  const safeBase = file.name.replace(/[^a-z0-9._-]/gi, "-").toLowerCase().slice(0, 60) || "upload";
  const ext = extensionByType[file.type] || path.extname(safeBase) || ".img";
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeBase.replace(/\.[^.]+$/, "")}${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  writeFileSync(path.join(dir, name), bytes);

  return NextResponse.json({ ok: true, url: `/api/uploads/${name}` });
}
