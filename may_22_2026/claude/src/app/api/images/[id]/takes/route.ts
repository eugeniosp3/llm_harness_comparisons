import { NextResponse } from "next/server";
import { getDb, TakeRow, ImageRow } from "@/lib/db";
import { startGenerationForTake } from "@/lib/generate";

const COMMENT_MAX = 1500;
const TAKE_COST = 4;

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  let body: { user_comment?: string; seed?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const imageId = Number(params.id);
  const comment = (body.user_comment || "").trim().slice(0, COMMENT_MAX);

  const db = getDb();
  const image = db.prepare("SELECT * FROM images WHERE id=?").get(imageId) as
    | ImageRow
    | undefined;
  if (!image)
    return NextResponse.json({ error: "Image not found." }, { status: 404 });

  // Compute parent take (most recent) for version threading.
  const parent = db
    .prepare(
      "SELECT id FROM takes WHERE image_id=? ORDER BY created_at DESC LIMIT 1"
    )
    .get(imageId) as { id: number } | undefined;

  const isSeed = !parent || !!body.seed;

  // Brief: each comment triggers a re-do. A non-seed take MUST carry a
  // non-empty user comment — otherwise users could trigger free rerolls.
  if (!isSeed && !comment) {
    return NextResponse.json(
      { error: "Comment required to re-render." },
      { status: 400 }
    );
  }

  // Seed takes inherit the locked seed prompt. Re-takes carry the comment.
  const seedText = isSeed ? image.user_prompt : comment;

  if (isSeed && !image.user_prompt.trim()) {
    return NextResponse.json(
      { error: "Seed prompt is empty — fill the prompt before rendering." },
      { status: 400 }
    );
  }

  // Brief: pricing is metered/credits. Enforce balance server-side; the
  // client gates this too, but never trust the client.
  const me = db
    .prepare("SELECT id, credits FROM users ORDER BY id LIMIT 1")
    .get() as { id: number; credits: number } | undefined;
  if (!me) {
    return NextResponse.json({ error: "No user." }, { status: 500 });
  }
  if (me.credits < TAKE_COST) {
    return NextResponse.json(
      {
        error: `Not enough frames. You have ${me.credits}, this take costs ${TAKE_COST}.`,
        credits: me.credits,
      },
      { status: 402 }
    );
  }

  // Single transaction: deduct frames + insert take. Either both happen
  // or neither does — no orphaned charges, no free rerolls.
  const insert = db.transaction((): TakeRow => {
    db.prepare("UPDATE users SET credits = credits - ? WHERE id = ?").run(
      TAKE_COST,
      me.id
    );
    const r = db
      .prepare(
        `INSERT INTO takes (image_id, parent_take_id, user_comment, status, credits_cost)
         VALUES (?, ?, ?, 'pending', ?)`
      )
      .run(imageId, parent?.id ?? null, seedText, TAKE_COST);
    return db
      .prepare("SELECT * FROM takes WHERE id=?")
      .get(r.lastInsertRowid as number) as TakeRow;
  });

  const take = insert();

  // Kick the generation seam OUTSIDE the transaction so a stalled timer
  // doesn't hold a write lock.
  startGenerationForTake(take.id);

  return NextResponse.json(take);
}
