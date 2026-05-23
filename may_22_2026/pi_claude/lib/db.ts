import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const DB_PATH = process.env.SQLITE_PATH || './data/app.db';

let _db: Database.Database | null = null;

function ensureDir(p: string) {
  const dir = path.dirname(p);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function migrate(db: Database.Database) {
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS waitlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      use_case TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      user_id TEXT PRIMARY KEY,
      theme TEXT NOT NULL DEFAULT 'dark',
      email TEXT,
      phone TEXT,
      card_last4 TEXT,
      card_exp TEXT,
      credits INTEGER NOT NULL DEFAULT 30,
      telemetry_visible INTEGER NOT NULL DEFAULT 1,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL DEFAULT 'guest',
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      icon TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS images (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      source_path TEXT NOT NULL,
      video_path TEXT,
      current_version_id TEXT,
      status TEXT NOT NULL DEFAULT 'idle',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      image_id TEXT NOT NULL,
      body TEXT NOT NULL,
      is_initial INTEGER NOT NULL DEFAULT 0,
      version_label TEXT NOT NULL,
      video_path TEXT,
      rendered_prompt TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (image_id) REFERENCES images(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id TEXT PRIMARY KEY,
      image_id TEXT NOT NULL,
      comment_id TEXT NOT NULL,
      status TEXT NOT NULL,
      started_at INTEGER,
      finished_at INTEGER,
      error TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (image_id) REFERENCES images(id) ON DELETE CASCADE,
      FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_images_project ON images(project_id);
    CREATE INDEX IF NOT EXISTS idx_comments_image ON comments(image_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
  `);

  // Forward-compatible: add column if missing (older DBs)
  try {
    const cols = db.prepare("PRAGMA table_info(comments)").all() as Array<{ name: string }>;
    if (!cols.some((c) => c.name === 'rendered_prompt')) {
      db.exec('ALTER TABLE comments ADD COLUMN rendered_prompt TEXT');
    }
  } catch {}

  // Seed guest settings if missing
  const now = Date.now();
  const row = db.prepare('SELECT user_id FROM settings WHERE user_id=?').get('guest');
  if (!row) {
    db.prepare(
      `INSERT INTO settings (user_id, theme, email, phone, card_last4, card_exp, credits, telemetry_visible, updated_at)
       VALUES ('guest', 'dark', NULL, NULL, '4242', '12/29', 30, 1, ?)`,
    ).run(now);
  }
}

export function getDb(): Database.Database {
  if (_db) return _db;
  ensureDir(DB_PATH);
  _db = new Database(DB_PATH);
  migrate(_db);
  return _db;
}

export type Project = {
  id: string;
  user_id: string;
  title: string;
  category: string;
  description: string | null;
  icon: string;
  created_at: number;
  updated_at: number;
};

export type Image = {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  source_path: string;
  video_path: string | null;
  current_version_id: string | null;
  status: 'idle' | 'queued' | 'processing' | 'done' | 'failed';
  created_at: number;
  updated_at: number;
};

export type Comment = {
  id: string;
  image_id: string;
  body: string;
  is_initial: number;
  version_label: string;
  video_path: string | null;
  rendered_prompt: string | null;
  created_at: number;
};

export type Job = {
  id: string;
  image_id: string;
  comment_id: string;
  status: 'queued' | 'processing' | 'done' | 'failed';
  started_at: number | null;
  finished_at: number | null;
  error: string | null;
  created_at: number;
};
