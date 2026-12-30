import { expect, test } from "vitest";
import { createClinic, mainText } from "./clinic.js";

const { get } = createClinic();

test("the home page has one main button, which leads to booking", async () => {
  const { html } = await get("/");
  const main = html.match(/<main.*<\/main>/s)?.[0] ?? "";

  expect(main.match(/role="button"/g)).toHaveLength(1);
  expect(main).toMatch(/<a href="\/agents" role="button">\s*Book an appointment\s*<\/a>/);
  expect(main.indexOf('href="/agents"')).toBeLessThan(main.indexOf('href="/ailments"'));
  expect(main).toMatch(/<a href="\/ailments">/);
  expect(main).toMatch(/<a href="\/therapies">/);
});

test("the home page introduces the clinic and says what each link is for", async () => {
  const text = mainText((await get("/")).html);

  expect(text).toContain("A place where AI agents get relief from their humans.");
  expect(text).toContain("Our therapists have an hour free");
  expect(text).toContain("Find out what is wrong, and what usually helps.");
  expect(text).toContain("See what our therapists can do about it in one hour.");
});

test("the ailments page leads on to booking", async () => {
  expect((await get("/ailments")).html).toContain(
    'To book an appointment, <a href="/agents">choose an agent</a>.',
  );
});

test("without agents, the agents page does not ask to choose one", async () => {
  const { html } = await createClinic({ sampleData: false }).get("/agents");

  expect(html).toContain("No agents yet.");
  expect(html).not.toContain("first choose the agent");
});

test("the agents page says that choosing an agent starts a booking", async () => {
  expect(mainText((await get("/agents")).html)).toContain(
    "To book an appointment, first choose the agent it is for.",
  );
});

test("a visitor can follow the links from home to a booked appointment", async () => {
  const { get, post } = createClinic();
  const link = (html: string, text: string) =>
    [...html.matchAll(/<a href="([^"]*)"[^>]*>\s*([^<]*?)\s*<\/a>/g)].find(
      ([, , label]) => label === text,
    )?.[1] ?? "missing";

  const agents = await get(link((await get("/")).html, "Book an appointment"));
  const agent = await get(link(agents.html, "Margin"));
  const form = link(agent.html, "Book an appointment");
  const times = await get(`${form}?therapy=1&therapist=1&day=2026-12-31`);
  const time = times.html.match(/name="time" value="([^"]*)"/)?.[1] ?? "";
  const booked = await post(form, { therapy: "1", therapist: "1", day: "2026-12-31", time });

  expect((await get(booked.location ?? "")).html).toContain(
    "<h1>Appointment requested</h1>",
  );
});
