import { beforeEach, expect, test } from "vitest";
import { createClinic } from "./clinic.js";

let clinic: ReturnType<typeof createClinic>;
beforeEach(() => {
  clinic = createClinic();
});

const day = "2026-12-31";
const good = { therapy: "2", therapist: "1", day, time: `${day}T13:00:00.000Z` };
const long = "9".repeat(5000);
const appointments = () =>
  clinic.db.prepare("SELECT * FROM appointments ORDER BY id").all();

test.each([
  ["therapy", ""],
  ["therapy", " 2"],
  ["therapy", "2.0"],
  ["therapy", "02"],
  ["therapy", "2 OR 1=1"],
  ["therapy", long],
  ["therapist", "-1"],
  ["therapist", long],
  ["day", "2026-12-31T00:00"],
  ["day", long],
  ["time", "2026-12-31T13:00:00Z"],
  ["time", "13:00"],
  ["time", long],
])("booking refuses %s = %.30s", async (name, value) => {
  const before = appointments();
  const { status, html } = await clinic.post("/agents/1/book", {
    ...good,
    [name]: value,
  });

  expect(status).toBe(400);
  expect(html).toContain('role="alert"');
  expect(appointments()).toEqual(before);
});

test.each(["therapy", "therapist", "day", "time"])(
  "booking refuses a form without %s",
  async (name) => {
    const fields = Object.entries(good).filter(([key]) => key !== name);

    const { status } = await clinic.post(
      "/agents/1/book",
      Object.fromEntries(fields),
    );
    expect(status).toBe(400);
  },
);

test("each missing choice has its own message, linked to its field", async () => {
  const { status, html } = await clinic.get("/agents/1/book?therapy=1");

  expect(status).toBe(400);
  expect(html).toContain("<title>Error: Book an appointment for Patch");
  expect(html).not.toContain('id="therapy-error"');
  for (const name of ["therapist", "day"]) {
    expect(html).toMatch(
      new RegExp(`<select name="${name}"[^>]*aria-invalid="true" aria-describedby="${name}-error"`),
    );
    expect(html).toMatch(new RegExp(`id="${name}-error"[^>]*>Choose a `));
  }
});

test("a problem with the time is linked to the times", async () => {
  const { html } = await clinic.post("/agents/1/book", { ...good, time: "" });

  expect(html).toMatch(/role="alert"[^>]*id="time-error"/);
  expect(html).toContain('<fieldset aria-describedby="time-error">');
});

test("booking refuses a file where text belongs", async () => {
  const body = new FormData();
  for (const [name, value] of Object.entries(good)) body.append(name, value);
  body.set("therapy", new File(["2"], "2"));
  const response = await clinic.app.request("/agents/1/book", {
    method: "POST",
    body,
  });

  expect(response.status).toBe(400);
});

test("repeated and unknown fields make one booking, with offered choices", async () => {
  const before = appointments().length;
  const body = new URLSearchParams({ ...good, status: "completed", id: "1" });
  body.append("therapy", "1");
  body.append("__proto__", "x");
  const response = await clinic.app.request("/agents/1/book", {
    method: "POST",
    body,
  });

  expect(response.status).toBe(303);
  expect(appointments()).toHaveLength(before + 1);
  expect(appointments().at(-1)).toMatchObject({ status: "requested" });
});

test.each([
  "/agents/%zz",
  "/agents/1/book/extra",
  "/agents/1/appointments/x/cancel",
  `/agents/${long}`,
  `/agents/1/appointments/${long}`,
])("%.40s is not found, not a failure", async (path) => {
  expect((await clinic.get(path)).status).toBe(404);
});

test("changing an appointment ignores anything the form adds", async () => {
  const { location } = await clinic.post("/agents/1/book", good);
  const id = location?.split("/").pop();
  await clinic.post(`/dashboard/appointments/${id}/confirm`, {
    status: "completed",
    action: "complete",
  });

  expect(appointments().at(-1)).toMatchObject({ status: "confirmed" });
});
