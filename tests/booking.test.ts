import { beforeEach, describe, expect, test } from "vitest";
import { createClinic, mainText } from "./clinic.js";

let clinic: ReturnType<typeof createClinic>;
beforeEach(() => {
  clinic = createClinic();
});

const time = "2026-12-31T13:00:00.000Z";
const choices = { therapy: "2", therapist: "1", day: "2026-12-31" };
const booking = { ...choices, time };
const formPage = `/agents/1/book?${new URLSearchParams(choices)}`;

/** The times that a page offers. */
const offered = (html: string) =>
  [...html.matchAll(/<input[^>]*name="time"[^>]*>/g)].map(
    ([input]) => input.match(/value="([^"]*)"/)?.[1],
  );

const countAppointments = () =>
  clinic.db
    .prepare<[], { count: number }>("SELECT count(*) AS count FROM appointments")
    .get()?.count;

describe("choosing", () => {
  test("an agent's page leads to the booking form", async () => {
    expect((await clinic.get("/agents/1")).html).toMatch(
      /<a href="\/agents\/1\/book"[^>]*>Book an appointment<\/a>/,
    );
  });

  test("the form asks for a therapy, therapist and day", async () => {
    const { status, html } = await clinic.get("/agents/1/book");

    expect(status).toBe(200);
    expect(html).toContain("<h1>Book an appointment for Patch</h1>");
    for (const name of ["therapy", "therapist", "day"]) {
      expect(html).toMatch(
        new RegExp(`<label for="${name}">[^<]+</label><select name="${name}" id="${name}" required`),
      );
    }
    expect(html).toContain('<option value="2026-12-31">Thursday 31 December</option>');
    expect(offered(html)).toEqual([]);
  });

  test("therapies for the agent's complaints come first", async () => {
    const { html } = await clinic.get("/agents/1/book");
    const [recommended, others] = html.match(/<optgroup.*?<\/optgroup>/gs) ?? [];

    expect(recommended).toContain("Recommended for Patch");
    expect(recommended).toContain("Clarity coaching");
    expect(recommended).toContain("Boundary setting");
    expect(others).toContain("Quiet hour");
    expect(others).not.toContain("Clarity coaching");
  });

  test("the next step offers only free times", async () => {
    const before = offered((await clinic.get(formPage)).html);
    await clinic.post("/agents/1/book", booking);
    // Dr. Semicolon is taken at 13:00 for everyone; Patch is busy everywhere.
    const sameTherapist = await clinic.get(formPage.replace("agents/1", "agents/2"));
    const sameAgent = await clinic.get(formPage.replace("therapist=1", "therapist=2"));

    expect(before).toContain(time);
    expect(before).toHaveLength(7); // Eight, less one in the sample data.
    expect(offered(sameTherapist.html)).not.toContain(time);
    expect(offered(sameAgent.html)).not.toContain(time);
  });

  test("a day without free times says so", async () => {
    for (let hour = 9; hour < 17; hour++) {
      const start = `2027-01-04T${String(hour).padStart(2, "0")}:00:00.000Z`;
      await clinic.post("/agents/2/book", { ...booking, day: "2027-01-04", time: start });
    }
    const { html } = await clinic.get(formPage.replace("2026-12-31", "2027-01-04"));

    expect(offered(html)).toEqual([]);
    expect(mainText(html)).toContain("has no free times");
  });

  test.each([
    ["therapy=99&therapist=1&day=2026-12-31", "Choose a therapy."],
    ["therapy=2&therapist=x&day=2026-12-31", "Choose a therapist."],
    ["therapy=2&therapist=1&day=2026-12-01", "Choose a day from the list."],
    ["therapy=2", "Choose a therapist."],
  ])("%s shows the form again with a message", async (query, message) => {
    const { status, html } = await clinic.get(`/agents/1/book?${query}`);

    expect(status).toBe(400);
    expect(html).toMatch(new RegExp(`role="alert"[^>]*>.*${message}`, "s"));
    expect(html).toContain('<select name="therapy"');
  });

  test("valid choices are kept when another is wrong", async () => {
    const { html } = await clinic.get("/agents/1/book?therapy=2&therapist=3&day=x");

    expect(html).toMatch(/<option value="2" selected[^>]*>Clarity coaching/);
    expect(html).toMatch(/<option value="3" selected/);
  });

  test("an unknown agent is not found", async () => {
    expect((await clinic.get("/agents/999/book")).status).toBe(404);
    expect((await clinic.post("/agents/999/book", booking)).status).toBe(404);
  });
});

describe("booking", () => {
  test("a booking leads to a confirmation page", async () => {
    const { status, location } = await clinic.post("/agents/1/book", booking);
    const page = await clinic.get(location ?? "");
    const text = mainText(page.html);

    expect(status).toBe(303);
    expect(location).toMatch(/^\/agents\/1\/appointments\/\d+$/);
    expect(page.status).toBe(200);
    expect(page.html).toContain("<h1>Appointment requested</h1>");
    expect(text).toContain("Agent Patch");
    expect(text).toContain("Therapy Clarity coaching");
    expect(text).toContain("Therapist Dr. Semicolon");
    expect(text).toContain("Time Thursday 31 December 2026, 13:00 UTC");
    expect(text).toContain("Status Requested");
    expect(mainText((await clinic.get("/agents/1")).html)).toContain(
      "Thursday 31 December 2026, 13:00 UTC",
    );
  });

  test.each([
    ["no time", { time: "" }],
    ["a time outside opening hours", { time: "2026-12-31T17:00:00.000Z" }],
    ["a time between two hours", { time: "2026-12-31T13:30:00.000Z" }],
    ["a time in the past", { day: "2026-12-30", time: "2026-12-30T10:00:00.000Z" }],
    ["a time on another day", { time: "2027-01-01T13:00:00.000Z" }],
    ["text that is not a time", { time: "<script>" }],
  ])("%s is refused", async (_, change) => {
    const before = countAppointments();
    const { status, html } = await clinic.post("/agents/1/book", {
      ...booking,
      ...change,
    });

    expect(status).toBe(400);
    expect(html).toMatch(/role="alert"[^>]*>.*Choose one of the free times\./s);
    expect(offered(html).length).toBeGreaterThan(0);
    expect(html).not.toContain("<script>");
    expect(countAppointments()).toBe(before);
  });

  test("an empty form is refused", async () => {
    const { status, html } = await clinic.post("/agents/1/book");

    expect(status).toBe(400);
    expect(html).toContain("Choose a therapy.");
  });

  test("two requests at once: exactly one gets the time", async () => {
    const before = countAppointments() ?? 0;
    const results = await Promise.all([
      clinic.post("/agents/1/book", booking),
      clinic.post("/agents/2/book", booking),
    ]);
    const refused = results.find(({ status }) => status !== 303);

    expect(results.map(({ status }) => status).sort()).toEqual([303, 409]);
    expect(refused?.html).toMatch(/role="alert"[^>]*>.*has just been taken/s);
    expect(offered(refused?.html ?? "")).not.toContain(time);
    expect(offered(refused?.html ?? "").length).toBeGreaterThan(0);
    expect(countAppointments()).toBe(before + 1);
  });

  test("the database refuses double bookings by itself", () => {
    const insert = clinic.db.prepare(
      `INSERT INTO appointments (agent_id, therapist_id, therapy_id, starts_at, status)
       VALUES (?, ?, 1, ?, ?)`,
    );
    insert.run(1, 1, time, "requested");

    expect(() => insert.run(2, 1, time, "requested")).toThrow(/UNIQUE/);
    expect(() => insert.run(1, 2, time, "confirmed")).toThrow(/UNIQUE/);
    expect(() => insert.run(2, 1, time, "cancelled")).not.toThrow();
    expect(() => insert.run(2, 2, time, "nonsense")).toThrow(/CHECK/);
  });
});

describe("cancelling", () => {
  test("the time opens again, and the agent's page shows it", async () => {
    const { location } = await clinic.post("/agents/1/book", booking);
    const cancelled = await clinic.post(`${location}/cancel`);
    const page = await clinic.get(location ?? "");

    expect(cancelled.status).toBe(303);
    expect(cancelled.location).toBe(location);
    expect(page.html).toContain("<h1>Appointment cancelled</h1>");
    expect(page.html).not.toContain("<button");
    expect((await clinic.post("/agents/2/book", booking)).status).toBe(303);
  });

  test("a started appointment cannot be cancelled by the agent", async () => {
    const { location } = await clinic.post("/agents/1/book", booking);
    clinic.setTime(time);

    expect((await clinic.get(location ?? "")).html).not.toContain("<button");
    const result = await clinic.post(`${location}/cancel`);
    expect(result.status).toBe(409);
    expect(result.html).toContain("can no longer be cancelled");
    expect(mainText((await clinic.get(location ?? "")).html)).toContain(
      "Status Requested",
    );
  });

  test("cancelling twice is refused", async () => {
    const { location } = await clinic.post("/agents/1/book", booking);
    await clinic.post(`${location}/cancel`);

    expect((await clinic.post(`${location}/cancel`)).status).toBe(409);
  });

  test("an appointment belongs to its own agent only", async () => {
    const { location } = await clinic.post("/agents/1/book", booking);
    const other = (location ?? "").replace("/agents/1/", "/agents/2/");

    expect((await clinic.get(other)).status).toBe(404);
    expect((await clinic.post(`${other}/cancel`)).status).toBe(404);
    expect(mainText((await clinic.get(location ?? "")).html)).toContain(
      "Status Requested",
    );
  });
});
