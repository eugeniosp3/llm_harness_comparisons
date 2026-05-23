// Initialize the local SQLite database for Reel.
// Run with: npm run db:init
//
// Idempotent — re-running is safe; it creates tables only if missing
// and ensures the single "me" user row exists.

import Database from "better-sqlite3";
import { mkdirSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";

const DB_PATH = resolve(process.cwd(), process.env.DATABASE_URL || "./data/reel.sqlite");
const dir = dirname(DB_PATH);
if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS waitlist (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  email       TEXT NOT NULL UNIQUE,
  source      TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS users (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  email       TEXT NOT NULL,
  name        TEXT,
  theme       TEXT NOT NULL DEFAULT 'dark',
  card_last4  TEXT,
  contact_phone TEXT,
  credits     INTEGER NOT NULL DEFAULT 40,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS projects (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category    TEXT NOT NULL DEFAULT '',
  icon        TEXT NOT NULL DEFAULT 'sparkles',
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS images (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id      INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title           TEXT NOT NULL DEFAULT '',
  description     TEXT NOT NULL DEFAULT '',
  file_path       TEXT NOT NULL,
  user_prompt     TEXT NOT NULL DEFAULT '',
  current_take_id INTEGER,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS takes (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  image_id      INTEGER NOT NULL REFERENCES images(id) ON DELETE CASCADE,
  parent_take_id INTEGER REFERENCES takes(id) ON DELETE SET NULL,
  user_comment  TEXT NOT NULL DEFAULT '',
  status        TEXT NOT NULL DEFAULT 'pending', -- pending | processing | ready | failed
  video_path    TEXT,
  credits_cost  INTEGER NOT NULL DEFAULT 4,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  ready_at      TEXT
);

CREATE INDEX IF NOT EXISTS idx_images_project ON images(project_id);
CREATE INDEX IF NOT EXISTS idx_takes_image    ON takes(image_id);
CREATE INDEX IF NOT EXISTS idx_takes_status   ON takes(status);
`);

// Ensure single "me" user (no auth yet — local-only persistence).
const row = db.prepare("SELECT id FROM users LIMIT 1").get();
if (!row) {
  db.prepare(
    "INSERT INTO users (email, name, theme, card_last4, contact_phone, credits) VALUES (?, ?, ?, ?, ?, ?)"
  ).run("you@reel.app", "You", "dark", "4242", "", 40);
  console.log("✓ Seeded default user.");
}

console.log("✓ Reel database ready at", DB_PATH);
db.close();
