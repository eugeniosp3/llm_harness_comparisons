import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const typeByExt: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif"
};

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const safe = path.basename(file);
  if (safe !== file || !/^[a-z0-9._-]+$/i.test(file)) return NextResponse.json({ error: "File not allowed" }, { status: 404 });
  const filePath = path.join(process.cwd(), "data", "uploads", safe);
  if (!existsSync(filePath)) return NextResponse.json({ error: "File not found" }, { status: 404 });
  const type = typeByExt[path.extname(safe).toLowerCase()] || "application/octet-stream";
  const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream;
  return new NextResponse(stream, {
    headers: {
      "Content-Type": type,
      "Content-Length": String(statSync(filePath).size),
      "Cache-Control": "public, max-age=31536000, immutable"
    }
  });
}
