import { execFile } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { afterEach, beforeEach, expect, test } from "vitest";
import { listAgents } from "../src/db/agents.js";
import { listOpenAppointments } from "../src/db/appointments.js";
import { type Database, openDatabase } from "../src/db/connection.js";
import { addSampleData, resetToSampleData } from "../src/db/sample-data.js";
import { testTime } from "./clinic.js";

let folder: string;
let db: Database;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "agentclinic-"));
  db = openDatabase(join(folder, "clinic.db"));
  addSampleData(db, testTime);
  db.exec("UPDATE agents SET name = 'Changed' WHERE id = 1");
  db.exec("UPDATE appointments SET status = 'cancelled'");
});
afterEach(() => {
  db.close();
  rmSync(folder, { recursive: true });
});

const names = () => listAgents(db).map(({ name }) => name);

test("everything is replaced by fresh sample data, with the same addresses", () => {
  resetToSampleData(db, new Date("2027-03-01T12:00:00Z"));

  expect(names()).toHaveLength(5);
  expect(listAgents(db).find(({ id }) => id === 1)?.name).toBe("Patch");
  expect(listOpenAppointments(db)).toHaveLength(4);
  expect(listOpenAppointments(db).at(-1)?.startsAt).toMatch(/^2027-03-03/);
});

test("a failure keeps the old data", () => {
  db.exec(
    "CREATE TRIGGER fail BEFORE INSERT ON appointments BEGIN SELECT RAISE(ABORT, 'no'); END",
  );

  expect(() => resetToSampleData(db, testTime)).toThrow("no");
  expect(names()).toContain("Changed");
});

const reset = (file: string) =>
  promisify(execFile)("npm", ["run", "--silent", "reset"], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env: { ...process.env, DATABASE_PATH: file },
  });

test("npm run reset reports a failure plainly", async () => {
  await expect(reset(folder)).rejects.toMatchObject({
    code: 1,
    stderr: expect.not.stringContaining("    at "),
  });
}, 15_000);

test("npm run reset works while the database is in use, and names the file", async () => {
  const file = join(folder, "clinic.db");
  const { stdout } = await reset(file);

  expect(stdout).toContain(`Replaced everything in ${file} with sample data.`);
  expect(names()).toContain("Patch");
}, 15_000);
