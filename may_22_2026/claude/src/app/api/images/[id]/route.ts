import { NextResponse } from "next/server";
import { getDb, ImageRow, TakeRow } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const db = getDb();
  const id = Number(params.id);
  const image = db.prepare("SELECT * FROM images WHERE id=?").get(id) as
    | ImageRow
    | undefined;
  if (!image)
    return NextResponse.json({ error: "Not found." }, { status: 404 });

  const takes = db
    .prepare("SELECT * FROM takes WHERE image_id=? ORDER BY created_at ASC")
    .all(id) as TakeRow[];

  const current =
    image.current_take_id != null
      ? (db.prepare("SELECT * FROM takes WHERE id=?").get(image.current_take_id) as
          | TakeRow
          | undefined)
      : undefined;

  return NextResponse.json({ image, takes, current });
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  let body: Partial<ImageRow>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const id = Number(params.id);
  const allowed: (keyof ImageRow)[] = ["title", "description"];
  // NOTE: user_prompt is intentionally not editable here — per spec,
  // re-prompting happens via comments (takes), not by editing the seed.
  const updates: string[] = [];
  const values: (string | number)[] = [];
  for (const k of allowed) {
    if (k in body && body[k] !== undefined) {
      let v = String(body[k]);
      if (k === "description") v = v.slice(0, 500);
      if (k === "title") v = v.slice(0, 80);
      updates.push(`${k} = ?`);
      values.push(v);
    }
  }

  // Allow pinning a take as "current" without spending credits.
  if (typeof body.current_take_id === "number") {
    updates.push("current_take_id = ?");
    values.push(body.current_take_id);
  }

  if (!updates.length) return NextResponse.json({ ok: true, noop: true });

  values.push(id);
  const db = getDb();
  db.prepare(`UPDATE images SET ${updates.join(", ")} WHERE id=?`).run(
    ...values
  );
  const updated = db.prepare("SELECT * FROM images WHERE id=?").get(id);
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  const db = getDb();
  db.prepare("DELETE FROM images WHERE id=?").run(id);
  return NextResponse.json({ ok: true });
}
