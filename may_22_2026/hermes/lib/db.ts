import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const configuredPath = process.env.SQLITE_PATH;
export const dbPath = configuredPath && path.isAbsolute(configuredPath)
  ? configuredPath
  : path.join(process.cwd(), 'data', configuredPath ? path.basename(configuredPath) : 'app.sqlite');

function q(value: unknown): string {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'NULL';
  if (typeof value === 'boolean') return value ? '1' : '0';
  return `'${String(value).replace(/'/g, "''")}'`;
}

export function initDb() {
  mkdirSync(path.dirname(dbPath), { recursive: true });
  execFileSync('sqlite3', [dbPath, `
PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS waitlist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  intended_use TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  icon TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS assets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  video_url TEXT,
  initial_prompt TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'processing',
  prompt_locked INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_id INTEGER NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  version INTEGER NOT NULL,
  is_initial INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`]);
}

export function run(sql: string) { initDb(); execFileSync('sqlite3', [dbPath, sql]); }
export function all<T=any>(sql: string): T[] {
  initDb();
  const out = execFileSync('sqlite3', ['-json', dbPath, sql], { encoding: 'utf8' }).trim();
  return out ? JSON.parse(out) : [];
}
export function one<T=any>(sql: string): T | null { return all<T>(sql)[0] || null; }
export function insert(table: string, data: Record<string, unknown>) {
  const keys = Object.keys(data);
  run(`INSERT INTO ${table} (${keys.join(',')}) VALUES (${keys.map(k => q(data[k])).join(',')});`);
  return one<{ id:number }>(`SELECT COALESCE(MAX(id), 0) as id FROM ${table};`)!;
}
export function quote(value: unknown) { return q(value); }
export function clampText(value: unknown, max: number) { return String(value || '').trim().slice(0, max); }
export function parseId(value: unknown): number | null {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
