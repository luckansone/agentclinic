import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import SQLite from "better-sqlite3";
import { afterEach, beforeEach, expect, test } from "vitest";
import { listAgents } from "../src/db/agents.js";
import { openDatabase } from "../src/db/connection.js";
import { addSampleData } from "../src/db/sample-data.js";
import { testTime } from "./clinic.js";

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "agentclinic-"));
});
afterEach(() => rmSync(folder, { recursive: true }));

test("a new database gets its folder, and every migration once, in order", () => {
  const file = join(folder, "new", "clinic.db");
  const migrations = () => {
    const db = openDatabase(file);
    const names = db
      .prepare<[], { name: string }>("SELECT name FROM migrations ORDER BY id")
      .all()
      .map(({ name }) => name);
    db.close();
    return names;
  };

  const first = migrations();
  expect(first[0]).toBe("001-agents-and-ailments.sql");
  expect(first).toEqual([...first].sort());
  expect(migrations()).toEqual(first);
});

test("sample data is added once, and changes survive a restart", () => {
  const file = join(folder, "clinic.db");
  const first = openDatabase(file);
  addSampleData(first, testTime);
  const count = listAgents(first).length;
  first.prepare("UPDATE agents SET name = 'Renamed' WHERE id = 1").run();
  first.close();

  const second = openDatabase(file);
  addSampleData(second, testTime);
  const agents = listAgents(second);
  second.close();

  expect(count).toBeGreaterThanOrEqual(3);
  expect(agents).toHaveLength(count);
  expect(agents.map(({ name }) => name)).toContain("Renamed");
});

test.each(["agents", "ailments", "therapies"])("%s cannot differ only in capitals", (table) => {
  const db = openDatabase(":memory:");
  addSampleData(db, testTime);
  const columns = table === "agents" ? "model, status" : "description";

  expect(() =>
    db.exec(`INSERT INTO ${table} (name, ${columns})
             SELECT upper(name), ${columns} FROM ${table} WHERE id = 1`),
  ).toThrow(/UNIQUE/);
});

test("an older database keeps its data, and gets distinct names", () => {
  const file = join(folder, "older.db");
  const older = new SQLite(file);
  older.exec("CREATE TABLE migrations (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE) STRICT");
  for (const name of readdirSync("migrations").sort().slice(0, 3)) {
    older.exec(readFileSync(join("migrations", name), "utf8"));
    older.prepare("INSERT INTO migrations (name) VALUES (?)").run(name);
  }
  older.exec(`
    INSERT INTO agents (name, model, status) VALUES
      ('Mine', 'm', 's'), ('mine', 'm', 's'), ('Other', 'm', 's');
    INSERT INTO ailments (name, description) VALUES ('A', 'd'), ('a', 'd');
    INSERT INTO therapies (name, description) VALUES ('T', 'd'), ('t', 'd');
  `);
  older.close();

  const db = openDatabase(file);
  const names = (table: string) =>
    db.prepare(`SELECT name FROM ${table} ORDER BY id`).pluck().all();
  expect(names("agents")).toEqual(["Mine", "mine (2)", "Other"]);
  expect(names("ailments")).toEqual(["A", "a (2)"]);
  expect(names("therapies")).toEqual(["T", "t (2)"]);
  db.close();
});

test("links to records that do not exist are refused", () => {
  const db = openDatabase(":memory:");

  expect(() =>
    db.prepare("INSERT INTO agent_ailments VALUES (98, 99)").run(),
  ).toThrow(/FOREIGN KEY/);
});
