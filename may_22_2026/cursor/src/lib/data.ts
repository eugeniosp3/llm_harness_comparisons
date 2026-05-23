import { db, type CommentRow, type ImageRow, type ProjectRow, type SettingsRow } from "./db";
import { maybeCompleteProcessing } from "./generation";

export function getProjects(): ProjectRow[] {
  return db
    .prepare("SELECT * FROM projects ORDER BY created_at DESC")
    .all() as ProjectRow[];
}

export function getProject(id: number): ProjectRow | undefined {
  return db.prepare("SELECT * FROM projects WHERE id = ?").get(id) as
    | ProjectRow
    | undefined;
}

export function getProjectImages(projectId: number): ImageRow[] {
  return db
    .prepare(
      "SELECT * FROM images WHERE project_id = ? ORDER BY created_at DESC",
    )
    .all(projectId) as ImageRow[];
}

export function getImage(id: number): ImageRow | undefined {
  maybeCompleteProcessing(id);
  return db.prepare("SELECT * FROM images WHERE id = ?").get(id) as
    | ImageRow
    | undefined;
}

export function getImageComments(imageId: number): CommentRow[] {
  return db
    .prepare(
      "SELECT * FROM comments WHERE image_id = ? ORDER BY version ASC, id ASC",
    )
    .all(imageId) as CommentRow[];
}

export function getSettings(): SettingsRow {
  return db.prepare("SELECT * FROM user_settings WHERE id = 1").get() as SettingsRow;
}
