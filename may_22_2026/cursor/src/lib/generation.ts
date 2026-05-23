import { CREDITS_PER_RENDER } from "./constants";
import { db, type CommentRow, type ImageRow } from "./db";
import { renderVideoFromImage } from "./video-render";

export const GENERATION_DELAY_MS = 2800;

export function buildGenerationContext(comments: CommentRow[]): string {
  if (!comments.length) return "";
  return comments
    .map((c) => `Version ${c.version}: ${c.body}`)
    .join("\n\n");
}

function finalizeVideo(image: ImageRow): string {
  return renderVideoFromImage(image.id, image.image_path);
}

export function maybeCompleteProcessing(imageId: number): ImageRow | undefined {
  const image = db
    .prepare("SELECT * FROM images WHERE id = ?")
    .get(imageId) as ImageRow | undefined;

  if (!image || image.status !== "processing" || !image.processing_until) {
    return image;
  }

  const due = Date.parse(image.processing_until);
  if (Number.isNaN(due) || Date.now() < due) {
    return image;
  }

  const videoPath = finalizeVideo(image);

  db.prepare(
    "UPDATE images SET status = 'ready', video_path = ?, processing_until = NULL WHERE id = ?",
  ).run(videoPath, imageId);

  return db.prepare("SELECT * FROM images WHERE id = ?").get(imageId) as ImageRow;
}

export function startProcessing(imageId: number, generationContext: string) {
  const due = new Date(Date.now() + GENERATION_DELAY_MS).toISOString();

  db.prepare(
    `UPDATE images
     SET status = 'processing',
         video_path = NULL,
         processing_until = ?,
         generation_context = ?
     WHERE id = ?`,
  ).run(due, generationContext, imageId);
}

export function getCommentsForImage(imageId: number): CommentRow[] {
  return db
    .prepare(
      "SELECT * FROM comments WHERE image_id = ? ORDER BY version ASC, id ASC",
    )
    .all(imageId) as CommentRow[];
}

export function getCreditsBalance(): number {
  const row = db
    .prepare("SELECT credits_balance FROM user_settings WHERE id = 1")
    .get() as { credits_balance: number };
  return row?.credits_balance ?? 0;
}

export function deductCredits(amount: number = CREDITS_PER_RENDER): boolean {
  const balance = getCreditsBalance();
  if (balance < amount) return false;
  db.prepare(
    "UPDATE user_settings SET credits_balance = credits_balance - ? WHERE id = 1",
  ).run(amount);
  return true;
}

export function refundCredits(amount: number = CREDITS_PER_RENDER) {
  db.prepare(
    "UPDATE user_settings SET credits_balance = credits_balance + ? WHERE id = 1",
  ).run(amount);
}
