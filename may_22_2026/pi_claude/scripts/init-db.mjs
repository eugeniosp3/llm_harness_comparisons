// One-shot DB bootstrap. Safe to run repeatedly.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

// Pull SQLITE_PATH from .env (manual parse so we don't need dotenv)
let dbPath = './data/app.db';
const envFile = path.join(root, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^SQLITE_PATH=(.*)$/);
    if (m) dbPath = m[1].trim();
  }
}

// Use better-sqlite3 directly to run migrations via the lib code path.
// Simplest: import the compiled lib at runtime. But this is .mjs in a TS project — call out to tsx is overkill.
// Instead, inline the same DDL here.

const Database = (await import('better-sqlite3')).default;
fs.mkdirSync(path.dirname(path.resolve(root, dbPath)), { recursive: true });
const db = new Database(path.resolve(root, dbPath));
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
try {
  const cols = db.prepare("PRAGMA table_info(comments)").all();
  if (!cols.some((c) => c.name === 'rendered_prompt')) {
    db.exec('ALTER TABLE comments ADD COLUMN rendered_prompt TEXT');
  }
} catch {}
const now = Date.now();
const row = db.prepare('SELECT user_id FROM settings WHERE user_id=?').get('guest');
if (!row) {
  db.prepare(
    `INSERT INTO settings (user_id, theme, email, phone, card_last4, card_exp, credits, telemetry_visible, updated_at)
     VALUES ('guest','dark',NULL,NULL,'4242','12/29',30,1,?)`,
  ).run(now);
}
console.log('DB ready at', dbPath);
