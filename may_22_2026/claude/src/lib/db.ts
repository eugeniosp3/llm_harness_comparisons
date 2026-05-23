import Database from "better-sqlite3";
import { mkdirSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";

declare global {
  // eslint-disable-next-line no-var
  var __reelDb: Database.Database | undefined;
}

function open(): Database.Database {
  const dbPath = resolve(
    process.cwd(),
    process.env.DATABASE_URL || "./data/reel.sqlite"
  );
  const dir = dirname(dbPath);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  ensureSchema(db);
  return db;
}

function ensureSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS waitlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      source TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      name TEXT,
      theme TEXT NOT NULL DEFAULT 'dark',
      card_last4 TEXT,
      contact_phone TEXT,
      credits INTEGER NOT NULL DEFAULT 40,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL DEFAULT 'sparkles',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      title TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      file_path TEXT NOT NULL,
      user_prompt TEXT NOT NULL DEFAULT '',
      current_take_id INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS takes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      image_id INTEGER NOT NULL REFERENCES images(id) ON DELETE CASCADE,
      parent_take_id INTEGER REFERENCES takes(id) ON DELETE SET NULL,
      user_comment TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      video_path TEXT,
      credits_cost INTEGER NOT NULL DEFAULT 4,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      ready_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_images_project ON images(project_id);
    CREATE INDEX IF NOT EXISTS idx_takes_image ON takes(image_id);
  `);

  const row = db.prepare("SELECT id FROM users LIMIT 1").get();
  if (!row) {
    db.prepare(
      "INSERT INTO users (email, name, theme, card_last4, contact_phone, credits) VALUES (?, ?, ?, ?, ?, ?)"
    ).run("you@reel.app", "You", "dark", "4242", "", 40);
  }
}

/**
 * Generation runs via in-process setTimeout — anything in `pending` or
 * `processing` at boot is orphaned (the timer died with the previous
 * process). Mark them failed so the UI stops shimmer-spinning forever.
 * Called once per process when the DB is first opened.
 */
function recoverStuckTakes(db: Database.Database) {
  db.prepare(
    "UPDATE takes SET status='failed' WHERE status IN ('pending','processing')"
  ).run();
}

export function getDb(): Database.Database {
  if (!global.__reelDb) {
    global.__reelDb = open();
    recoverStuckTakes(global.__reelDb);
  }
  return global.__reelDb;
}

// Type-safe row shapes (kept loose — we use raw SQL throughout).
export type WaitlistRow = {
  id: number;
  email: string;
  source: string | null;
  created_at: string;
};
export type UserRow = {
  id: number;
  email: string;
  name: string | null;
  theme: "light" | "dark";
  card_last4: string | null;
  contact_phone: string | null;
  credits: number;
  created_at: string;
};
export type ProjectRow = {
  id: number;
  title: string;
  description: string;
  category: string;
  icon: string;
  created_at: string;
};
export type ImageRow = {
  id: number;
  project_id: number;
  title: string;
  description: string;
  file_path: string;
  user_prompt: string;
  current_take_id: number | null;
  created_at: string;
};
export type TakeStatus = "pending" | "processing" | "ready" | "failed";
export type TakeRow = {
  id: number;
  image_id: number;
  parent_take_id: number | null;
  user_comment: string;
  status: TakeStatus;
  video_path: string | null;
  credits_cost: number;
  created_at: string;
  ready_at: string | null;
};
