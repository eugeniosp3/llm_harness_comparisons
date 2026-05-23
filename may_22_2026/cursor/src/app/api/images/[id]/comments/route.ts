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

export async function GET(_: Request, { params }: Params) {
  const { id } = await params;
  maybeCompleteProcessing(Number(id));
  const comments = getCommentsForImage(Number(id));
  return NextResponse.json(comments);
}

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  const { body: text, confirmed } = await request.json();

  if (!confirmed) {
    return NextResponse.json(
      { error: "Confirmation required to re-render" },
      { status: 400 },
    );
  }

  const prompt = String(text ?? "").trim();
  if (!prompt) {
    return NextResponse.json({ error: "Comment required" }, { status: 400 });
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

  const maxVersion = db
    .prepare("SELECT COALESCE(MAX(version), 0) as v FROM comments WHERE image_id = ?")
    .get(id) as { v: number };

  const nextVersion = maxVersion.v + 1;
  db.prepare(
    "INSERT INTO comments (image_id, body, version) VALUES (?, ?, ?)",
  ).run(id, prompt, nextVersion);

  const comments = getCommentsForImage(Number(id));
  const generationContext = [
    `System: ${SYSTEM_PROMPT}`,
    buildGenerationContext(comments),
  ].join("\n\n");

  startProcessing(Number(id), generationContext);

  try {
    maybeCompleteProcessing(Number(id));
    return NextResponse.json(
      { comments, credits_balance: getCreditsBalance() },
      { status: 201 },
    );
  } catch {
    refundCredits(CREDITS_PER_RENDER);
    db.prepare("DELETE FROM comments WHERE image_id = ? AND version = ?").run(
      id,
      nextVersion,
    );
    return NextResponse.json({ error: "Re-render failed" }, { status: 500 });
  }
}
