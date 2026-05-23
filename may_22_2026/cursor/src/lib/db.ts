import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

const dbPath =
  process.env.DATABASE_PATH ??
  path.join(process.cwd(), "data", "app.db");

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const globalForDb = globalThis as unknown as { __db?: Database.Database };

function createDb() {
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS waitlist_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL DEFAULT 'Sparkles',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL,
      title TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      user_prompt TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft',
      image_path TEXT NOT NULL,
      video_path TEXT,
      locked INTEGER NOT NULL DEFAULT 0,
      processing_until TEXT,
      generation_context TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      image_id INTEGER NOT NULL,
      body TEXT NOT NULL,
      version INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (image_id) REFERENCES images(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      email TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      theme TEXT NOT NULL DEFAULT 'dark',
      card_last4 TEXT NOT NULL DEFAULT '',
      credits_balance INTEGER NOT NULL DEFAULT 200,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    INSERT OR IGNORE INTO user_settings (id) VALUES (1);
  `);

  const imageCols = db.prepare("PRAGMA table_info(images)").all() as Array<{
    name: string;
  }>;
  const names = new Set(imageCols.map((c) => c.name));
  if (!names.has("processing_until")) {
    db.exec("ALTER TABLE images ADD COLUMN processing_until TEXT");
  }
  if (!names.has("generation_context")) {
    db.exec(
      "ALTER TABLE images ADD COLUMN generation_context TEXT NOT NULL DEFAULT ''",
    );
  }

  const settingsCols = db.prepare("PRAGMA table_info(user_settings)").all() as Array<{
    name: string;
  }>;
  const settingsNames = new Set(settingsCols.map((c) => c.name));
  if (!settingsNames.has("credits_balance")) {
    try {
      db.exec(
        "ALTER TABLE user_settings ADD COLUMN credits_balance INTEGER NOT NULL DEFAULT 200",
      );
    } catch {
      /* column may exist from parallel init */
    }
  }

  return db;
}

export const db = globalForDb.__db ?? createDb();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__db = db;
}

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
  user_prompt: string;
  status: "draft" | "processing" | "ready";
  image_path: string;
  video_path: string | null;
  locked: number;
  processing_until: string | null;
  generation_context: string;
  created_at: string;
};

export type CommentRow = {
  id: number;
  image_id: number;
  body: string;
  version: number;
  created_at: string;
};

export type SettingsRow = {
  id: number;
  email: string;
  phone: string;
  theme: "light" | "dark";
  card_last4: string;
  credits_balance: number;
  updated_at: string;
};
