import { beforeEach, describe, expect, test } from "vitest";
import { createClinic, mainText } from "./clinic.js";

let clinic: ReturnType<typeof createClinic>;
beforeEach(() => {
  clinic = createClinic();
});

const future = "2026-12-31T13:00:00.000Z";

function addAppointment(status: string, startsAt = future): number {
  const { lastInsertRowid } = clinic.db
    .prepare(
      `INSERT INTO appointments (agent_id, therapist_id, therapy_id, starts_at, status)
       VALUES (1, 1, 1, ?, ?)`,
    )
    .run(startsAt, status);
  return Number(lastInsertRowid);
}

const statusOf = (id: number) =>
  clinic.db
    .prepare<[number], { status: string }>(
      "SELECT status FROM appointments WHERE id = ?",
    )
    .get(id)?.status;

const row = (html: string, id: number) =>
  html.match(new RegExp(`<tr[^>]*id="appointment-${id}".*?</tr>`, "s"))?.[0] ?? "";

const buttons = (html: string) =>
  [...html.matchAll(/<button[^>]*>([^<]*)/g)].map(([, label]) => label);

test("the counts cover agents, open appointments and their ailments", async () => {
  const text = mainText((await clinic.get("/dashboard")).html);

  // Sample data: Echo has two ailments, Atlas shares one, Tilly and Margin one.
  expect(text).toContain("Agents 5");
  expect(text).toContain("Open appointments 4");
  expect(text).toContain("Ailments being treated 4");
});

test("the table has only open appointments, in time order", async () => {
  const cancelled = addAppointment("cancelled");
  const completed = addAppointment("completed");
  const { html } = await clinic.get("/dashboard");
  const times = [...html.matchAll(/<time datetime="([^"]*)"/g)].map(([, t]) => t);

  expect(times).toHaveLength(4);
  expect(times).toEqual([...times].sort());
  expect(row(html, cancelled) + row(html, completed)).toBe("");
});

test("each row names the agent and offers only what is allowed now", async () => {
  const requested = addAppointment("requested");
  const { html } = await clinic.get("/dashboard");
  expect(row(html, requested)).toContain('<a href="/agents/1">Patch</a>');
  expect(buttons(row(html, requested))).toEqual(["Confirm", "Cancel"]);

  await clinic.post(`/dashboard/appointments/${requested}/confirm`);
  const confirmed = await clinic.get("/dashboard");
  expect(buttons(row(confirmed.html, requested))).toEqual(["Cancel"]);

  clinic.setTime(future);
  const started = await clinic.get("/dashboard");
  expect(buttons(row(started.html, requested))).toEqual(["Complete", "Cancel"]);
});

test("buttons say which appointment they are for", async () => {
  const id = addAppointment("requested");
  const { html } = await clinic.get("/dashboard");

  expect(row(html, id)).toContain(
    'aria-label="Confirm Patch, Thursday 31 December 2026, 13:00 UTC"',
  );
});

test("agents, ailments and therapies have tables without forms", async () => {
  const { html } = await clinic.get("/dashboard");

  for (const name of ["Agents", "Ailments", "Therapies"]) {
    const section = html.match(
      new RegExp(`<h2[^>]*>${name}</h2>.*?</table>`, "s"),
    )?.[0];
    expect(section).toContain("<table");
    expect(section).not.toContain("<form");
  }
});

describe("changing the status", () => {
  const past = "2026-12-29T09:00:00.000Z";

  test.each([
    ["requested", "confirm", future, "confirmed"],
    ["requested", "cancel", future, "cancelled"],
    ["confirmed", "cancel", future, "cancelled"],
    ["requested", "cancel", past, "cancelled"],
    ["confirmed", "complete", past, "completed"],
  ])("%s, then %s", async (from, action, startsAt, to) => {
    const id = addAppointment(from, startsAt);
    const result = await clinic.post(`/dashboard/appointments/${id}/${action}`);

    expect(result.status).toBe(303);
    expect(result.location).toBe("/dashboard");
    expect(statusOf(id)).toBe(to);
  });

  test.each([
    ["confirmed", "confirm", future],
    ["completed", "confirm", past],
    ["cancelled", "confirm", future],
    ["requested", "complete", past],
    ["confirmed", "complete", future],
    ["cancelled", "complete", past],
    ["completed", "cancel", past],
    ["cancelled", "cancel", future],
  ])("%s refuses %s", async (from, action, startsAt) => {
    const id = addAppointment(from, startsAt);
    const result = await clinic.post(`/dashboard/appointments/${id}/${action}`);

    expect(result.status).toBe(409);
    expect(result.html).toMatch(/role="alert"/);
    expect(result.html).toContain("<h1>Dashboard</h1>");
    expect(statusOf(id)).toBe(from);
  });

  test("unknown appointments and actions are not found", async () => {
    const id = addAppointment("requested");

    for (const path of ["999999/confirm", `${id}/explode`, "x/confirm"]) {
      const { status } = await clinic.post(`/dashboard/appointments/${path}`);
      expect(status).toBe(404);
    }
  });
});
