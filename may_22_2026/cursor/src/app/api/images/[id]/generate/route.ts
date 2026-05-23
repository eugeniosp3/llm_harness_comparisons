import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  buildGenerationContext,
  deductCredits,
  getCommentsForImage,
  getCreditsBalance,
  maybeCompleteProcessing,
  refundCredits,
  startProcessing,
} from "@/lib/generation";
import { CREDITS_PER_RENDER, SYSTEM_PROMPT } from "@/lib/constants";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  const body = await request.json();
  const title = String(body.title ?? "").trim();
  const description = String(body.description ?? "").trim();
  const userPrompt = String(body.user_prompt ?? "").trim();

  if (!title || !description || !userPrompt) {
    return NextResponse.json(
      { error: "Title, description, and prompt are required" },
      { status: 400 },
    );
  }

  if (getCreditsBalance() < CREDITS_PER_RENDER) {
    return NextResponse.json(
      {
        error: `Insufficient credits (${CREDITS_PER_RENDER} required per render)`,
        credits_balance: getCreditsBalance(),
      },
      { status: 402 },
    );
  }

  const image = db.prepare("SELECT * FROM images WHERE id = ?").get(id);
  if (!image) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!deductCredits(CREDITS_PER_RENDER)) {
    return NextResponse.json({ error: "Insufficient credits" }, { status: 402 });
  }

  db.prepare(
    "UPDATE images SET title = ?, description = ?, user_prompt = ?, locked = 1 WHERE id = ?",
  ).run(title, description.slice(0, 500), userPrompt, id);

  const existing = db
    .prepare("SELECT COUNT(*) as count FROM comments WHERE image_id = ?")
    .get(id) as { count: number };

  if (existing.count === 0) {
    db.prepare(
      "INSERT INTO comments (image_id, body, version) VALUES (?, ?, 1)",
    ).run(id, userPrompt);
  }

  const comments = getCommentsForImage(Number(id));
  const generationContext = [
    `System: ${SYSTEM_PROMPT}`,
    buildGenerationContext(comments),
  ].join("\n\n");

  startProcessing(Number(id), generationContext);

  try {
    const updated = maybeCompleteProcessing(Number(id));
    return NextResponse.json({
      ...updated,
      credits_balance: getCreditsBalance(),
    });
  } catch {
    refundCredits(CREDITS_PER_RENDER);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
