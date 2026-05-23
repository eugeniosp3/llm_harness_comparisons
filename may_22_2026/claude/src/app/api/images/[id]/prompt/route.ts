import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

const PROMPT_MAX = 1500;

// Sets the seed `user_prompt` on the image. Only callable BEFORE the first
// take exists — once the seed take is rendered, the prompt is locked and
// further changes happen via comments (takes).
export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  let body: { user_prompt?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const id = Number(params.id);
  const prompt = (body.user_prompt || "").slice(0, PROMPT_MAX);

  const db = getDb();
  const existing = db
    .prepare("SELECT COUNT(*) AS c FROM takes WHERE image_id=?")
    .get(id) as { c: number };
  if (existing.c > 0) {
    return NextResponse.json(
      { error: "Prompt is locked once the first take exists." },
      { status: 409 }
    );
  }

  db.prepare("UPDATE images SET user_prompt=? WHERE id=?").run(prompt, id);
  return NextResponse.json({ ok: true });
}
