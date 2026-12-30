import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import SQLite from "better-sqlite3";

export type Database = SQLite.Database;

// Resolved from this file, so it works from src/, dist/ and any start folder.
const migrationsFolder = fileURLToPath(
  new URL("../../migrations", import.meta.url),
);

/** Opens the database, creating it if needed, and brings it up to date. */
export function openDatabase(file: string): Database {
  if (file !== ":memory:") mkdirSync(dirname(file), { recursive: true });

  const db = new SQLite(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  return db;
}

/** Throws when the database cannot be read. */
export function checkDatabase(db: Database): void {
  db.prepare("SELECT 1 FROM agents LIMIT 1").get();
}

/** Runs the numbered SQL files that this database has not had yet, in order. */
function migrate(db: Database): void {
  db.exec(
    "CREATE TABLE IF NOT EXISTS migrations (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE) STRICT",
  );
  const files = readdirSync(migrationsFolder)
    .filter((name) => name.endsWith(".sql"))
    .sort();
  const isDone = db.prepare("SELECT 1 FROM migrations WHERE name = ?");
  const markDone = db.prepare("INSERT INTO migrations (name) VALUES (?)");

  // Immediate: two servers starting at once must not run the same migration.
  db.transaction(() => {
    for (const name of files) {
      if (isDone.get(name)) continue;
      db.exec(readFileSync(join(migrationsFolder, name), "utf8"));
      markDone.run(name);
    }
  }).immediate();
}
