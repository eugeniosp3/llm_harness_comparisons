import "server-only";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

export type StudioProject = {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
};

export type StudioImage = {
  id: string;
  projectId: string;
  title: string;
  description: string;
  sourceUrl: string;
  submitted: boolean;
  prompt: string;
  versions: StudioVersion[];
};

export type StudioVersion = {
  id: string;
  version: number;
  instruction: string;
  status: "not_generated" | "processing" | "ready" | "failed" | "deleted";
  videoUrl?: string;
  creditCost: number;
  createdAt: string;
  isCurrent: boolean;
};

export type StudioSettings = {
  email: string;
  contact: string;
  company: string;
  card: string;
  theme: "dark" | "light";
};

const dbPath = resolve(process.cwd(), process.env.SQLITE_PATH ?? "./data/codex_cli.sqlite");
let db: DatabaseSync | undefined;

function id(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.round(Math.random() * 100000)}`;
}

function getDb() {
  if (!db) {
    mkdirSync(dirname(dbPath), { recursive: true });
    db = new DatabaseSync(dbPath);
    db.exec(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL,
        icon TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS images (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        source_url TEXT NOT NULL,
        submitted INTEGER NOT NULL DEFAULT 0,
        prompt TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS video_versions (
        id TEXT PRIMARY KEY,
        image_id TEXT NOT NULL REFERENCES images(id) ON DELETE CASCADE,
        version_number INTEGER NOT NULL,
        instruction TEXT NOT NULL,
        status TEXT NOT NULL,
        video_url TEXT,
        credit_cost INTEGER NOT NULL,
        is_current INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS generation_jobs (
        id TEXT PRIMARY KEY,
        video_version_id TEXT NOT NULL REFERENCES video_versions(id) ON DELETE CASCADE,
        policy_version TEXT NOT NULL,
        status TEXT NOT NULL,
        credit_cost INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        email TEXT NOT NULL DEFAULT 'demo@codex-cli.local',
        contact_name TEXT NOT NULL DEFAULT 'Creative Operator',
        company TEXT NOT NULL DEFAULT 'Invite Preview',
        card_last4 TEXT NOT NULL DEFAULT '4242',
        theme TEXT NOT NULL DEFAULT 'dark',
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
    seedIfEmpty(db);
  }

  return db;
}

function seedIfEmpty(database: DatabaseSync) {
  const projectCount = database.prepare("SELECT COUNT(*) AS count FROM projects").get() as { count: number };

  if (!database.prepare("SELECT id FROM settings WHERE id = 1").get()) {
    database
      .prepare(
        "INSERT INTO settings (id, email, contact_name, company, card_last4, theme) VALUES (1, ?, ?, ?, ?, ?)"
      )
      .run("demo@codex-cli.local", "Creative Operator", "Invite Preview", "4242", "dark");
  }

  if (projectCount.count > 0) {
    return;
  }

  database
    .prepare("INSERT INTO projects (id, title, description, category, icon) VALUES (?, ?, ?, ?, ?)")
    .run(
      "p1",
      "Alpine Content Set",
      "Cinematic vertical backgrounds for launch reels, app motion studies, and paid social.",
      "Launch Assets",
      "film"
    );
  database
    .prepare("INSERT INTO projects (id, title, description, category, icon) VALUES (?, ?, ?, ?, ?)")
    .run(
      "p2",
      "Product Texture Lab",
      "Motion tests for product detail pages and premium brand transitions.",
      "Product",
      "luxury"
    );
  database
    .prepare(
      "INSERT INTO images (id, project_id, title, description, source_url, submitted, prompt) VALUES (?, ?, ?, ?, ?, ?, ?)"
    )
    .run(
      "i1",
      "p1",
      "Mountain Train",
      "A monochrome illustrated mountain pass with a small river accent and steam train.",
      "/media/source_image.jpeg",
      1,
      "Animate the clouds, river shimmer, and train smoke while preserving the black and white illustration style."
    );
  database
    .prepare(
      "INSERT INTO video_versions (id, image_id, version_number, instruction, status, video_url, credit_cost, is_current, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )
    .run(
      "v1",
      "i1",
      1,
      "Initial generation: animate the scene with restrained parallax, smoke drift, and water shimmer.",
      "ready",
      "/media/videomp_.mp4",
      18,
      1,
      "Today"
    );
}

export function getStudioState() {
  const database = getDb();
  const projects = database.prepare("SELECT id, title, description, category, icon FROM projects ORDER BY created_at DESC").all() as StudioProject[];
  const imageRows = database
    .prepare("SELECT id, project_id AS projectId, title, description, source_url AS sourceUrl, submitted, prompt FROM images ORDER BY created_at DESC")
    .all() as Array<Omit<StudioImage, "submitted" | "versions"> & { submitted: number }>;
  const versionRows = database
    .prepare(
      "SELECT id, image_id AS imageId, version_number AS version, instruction, status, video_url AS videoUrl, credit_cost AS creditCost, created_at AS createdAt, is_current AS isCurrent FROM video_versions ORDER BY created_at DESC"
    )
    .all() as Array<Omit<StudioVersion, "isCurrent"> & { imageId: string; isCurrent: number }>;
  const settingsRow = database.prepare("SELECT email, contact_name AS contact, company, card_last4 AS card, theme FROM settings WHERE id = 1").get() as StudioSettings;

  const images = imageRows.map((image) => ({
    ...image,
    submitted: Boolean(image.submitted),
    versions: versionRows
      .filter((version) => version.imageId === image.id)
      .map((version) => ({
        id: version.id,
        version: version.version,
        instruction: version.instruction,
        status: version.status,
        videoUrl: version.videoUrl,
        creditCost: version.creditCost,
        createdAt: version.createdAt,
        isCurrent: Boolean(version.isCurrent)
      }))
  }));

  return {
    projects,
    images,
    settings: settingsRow
  };
}

export function createProject(input: Pick<StudioProject, "title" | "description" | "category" | "icon">) {
  const project: StudioProject = { id: id("project"), ...input };
  getDb()
    .prepare("INSERT INTO projects (id, title, description, category, icon) VALUES (?, ?, ?, ?, ?)")
    .run(project.id, project.title, project.description, project.category, project.icon);
  return project;
}

export function deleteProject(projectId: string) {
  const database = getDb();
  database.exec("BEGIN");
  try {
    database
      .prepare(
        "DELETE FROM generation_jobs WHERE video_version_id IN (SELECT id FROM video_versions WHERE image_id IN (SELECT id FROM images WHERE project_id = ?))"
      )
      .run(projectId);
    database
      .prepare("DELETE FROM video_versions WHERE image_id IN (SELECT id FROM images WHERE project_id = ?)")
      .run(projectId);
    database.prepare("DELETE FROM images WHERE project_id = ?").run(projectId);
    database.prepare("DELETE FROM projects WHERE id = ?").run(projectId);
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

export function createImage(input: Pick<StudioImage, "projectId" | "title" | "description" | "sourceUrl">) {
  const image: StudioImage = {
    id: id("image"),
    projectId: input.projectId,
    title: input.title,
    description: input.description,
    sourceUrl: input.sourceUrl,
    submitted: false,
    prompt: "",
    versions: []
  };

  getDb()
    .prepare("INSERT INTO images (id, project_id, title, description, source_url) VALUES (?, ?, ?, ?, ?)")
    .run(image.id, image.projectId, image.title, image.description, image.sourceUrl);
  return image;
}

export function updateImageMeta(imageId: string, input: Pick<StudioImage, "title" | "description">) {
  getDb().prepare("UPDATE images SET title = ?, description = ? WHERE id = ?").run(input.title, input.description, imageId);
}

export function deleteImage(imageId: string) {
  const database = getDb();
  database.exec("BEGIN");
  try {
    database
      .prepare("DELETE FROM generation_jobs WHERE video_version_id IN (SELECT id FROM video_versions WHERE image_id = ?)")
      .run(imageId);
    database.prepare("DELETE FROM video_versions WHERE image_id = ?").run(imageId);
    database.prepare("DELETE FROM images WHERE id = ?").run(imageId);
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

export function createInitialVersion(imageId: string, prompt: string, policyVersion: string) {
  const database = getDb();
  const versionId = id("version");
  const jobId = id("job");

  database.exec("BEGIN");
  try {
    database.prepare("UPDATE images SET submitted = 1, prompt = ? WHERE id = ?").run(prompt, imageId);
    database.prepare("UPDATE video_versions SET is_current = 0 WHERE image_id = ?").run(imageId);
    database
      .prepare(
        "INSERT INTO video_versions (id, image_id, version_number, instruction, status, credit_cost, is_current, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      )
      .run(versionId, imageId, 1, `Initial prompt: ${prompt}`, "processing", 18, 1, "Just now");
    database
      .prepare("INSERT INTO generation_jobs (id, video_version_id, policy_version, status, credit_cost) VALUES (?, ?, ?, ?, ?)")
      .run(jobId, versionId, policyVersion, "processing", 18);
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }

  return {
    id: versionId,
    version: 1,
    instruction: `Initial prompt: ${prompt}`,
    status: "processing" as const,
    creditCost: 18,
    createdAt: "Just now",
    isCurrent: true
  };
}

export function createRevisionVersion(imageId: string, instruction: string, policyVersion: string) {
  const database = getDb();
  const row = database.prepare("SELECT COALESCE(MAX(version_number), 0) + 1 AS nextVersion FROM video_versions WHERE image_id = ?").get(imageId) as { nextVersion: number };
  const versionId = id("version");
  const jobId = id("job");

  database.exec("BEGIN");
  try {
    database.prepare("UPDATE video_versions SET is_current = 0 WHERE image_id = ?").run(imageId);
    database
      .prepare(
        "INSERT INTO video_versions (id, image_id, version_number, instruction, status, credit_cost, is_current, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      )
      .run(versionId, imageId, row.nextVersion, instruction, "processing", 12, 1, "Just now");
    database
      .prepare("INSERT INTO generation_jobs (id, video_version_id, policy_version, status, credit_cost) VALUES (?, ?, ?, ?, ?)")
      .run(jobId, versionId, policyVersion, "processing", 12);
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }

  return {
    id: versionId,
    version: row.nextVersion,
    instruction,
    status: "processing" as const,
    creditCost: 12,
    createdAt: "Just now",
    isCurrent: true
  };
}

export function completeVersion(versionId: string) {
  getDb()
    .prepare("UPDATE video_versions SET status = 'ready', video_url = ? WHERE id = ?")
    .run("/media/videomp_.mp4", versionId);
  getDb().prepare("UPDATE generation_jobs SET status = 'ready' WHERE video_version_id = ?").run(versionId);
}

export function updateSettings(input: StudioSettings) {
  getDb()
    .prepare(
      "UPDATE settings SET email = ?, contact_name = ?, company = ?, card_last4 = ?, theme = ?, updated_at = datetime('now') WHERE id = 1"
    )
    .run(input.email, input.contact, input.company, input.card.slice(-4), input.theme);
}
