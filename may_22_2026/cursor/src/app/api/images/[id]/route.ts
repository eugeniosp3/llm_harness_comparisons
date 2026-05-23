import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { maybeCompleteProcessing } from "@/lib/generation";

type Params = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Params) {
  const { id } = await params;
  const image = maybeCompleteProcessing(Number(id));
  if (!image) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(image);
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = await request.json();
  const image = db.prepare("SELECT * FROM images WHERE id = ?").get(id) as
    | { locked: number }
    | undefined;

  if (!image) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const title =
    body.title !== undefined ? String(body.title).slice(0, 200) : undefined;
  const description =
    body.description !== undefined
      ? String(body.description).slice(0, 500)
      : undefined;
  const userPrompt =
    body.user_prompt !== undefined && !image.locked
      ? String(body.user_prompt)
      : undefined;

  if (title !== undefined) {
    db.prepare("UPDATE images SET title = ? WHERE id = ?").run(title, id);
  }
  if (description !== undefined) {
    db.prepare("UPDATE images SET description = ? WHERE id = ?").run(
      description,
      id,
    );
  }
  if (userPrompt !== undefined) {
    db.prepare("UPDATE images SET user_prompt = ? WHERE id = ?").run(
      userPrompt,
      id,
    );
  }

  const updated = maybeCompleteProcessing(Number(id));
  return NextResponse.json(updated);
}

export async function DELETE(_: Request, { params }: Params) {
  const { id } = await params;
  db.prepare("DELETE FROM images WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
