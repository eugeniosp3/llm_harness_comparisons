import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

export type WaitlistInput = {
  email: string;
  name?: string;
  role?: string;
  company?: string;
  useCase?: string;
};

const dbPath = resolve(process.cwd(), process.env.SQLITE_PATH ?? "./data/codex_cli.sqlite");

let db: DatabaseSync | undefined;

function getDb() {
  if (!db) {
    mkdirSync(dirname(dbPath), { recursive: true });
    db = new DatabaseSync(dbPath);
    db.exec(`
      CREATE TABLE IF NOT EXISTS waitlist_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        name TEXT,
        role TEXT,
        company TEXT,
        use_case TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
  }

  return db;
}

export function addWaitlistEntry(input: WaitlistInput) {
  const database = getDb();
  const statement = database.prepare(`
    INSERT INTO waitlist_entries (email, name, role, company, use_case)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(email) DO UPDATE SET
      name = excluded.name,
      role = excluded.role,
      company = excluded.company,
      use_case = excluded.use_case
  `);

  statement.run(
    input.email,
    input.name ?? null,
    input.role ?? null,
    input.company ?? null,
    input.useCase ?? null
  );
}
