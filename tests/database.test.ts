import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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

test("links to records that do not exist are refused", () => {
  const db = openDatabase(":memory:");

  expect(() =>
    db.prepare("INSERT INTO agent_ailments VALUES (98, 99)").run(),
  ).toThrow(/FOREIGN KEY/);
});
