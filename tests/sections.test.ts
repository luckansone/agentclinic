import { expect, test } from "vitest";
import { app, createClinic } from "./clinic.js";

test.each([
  ["/agents", "Agents"],
  ["/ailments", "Ailments"],
  ["/therapies", "Therapies"],
  ["/dashboard", "Dashboard"],
])("%s is a page with one heading: %s", async (path, name) => {
  const { status, html } = await createClinic().get(path);

  expect(status).toBe(200);
  expect(html).toContain(`<title>${name} – AgentClinic</title>`);
  expect(html.match(/<h1/g)).toHaveLength(1);
  expect(html).toContain(`<h1>${name}</h1>`);
  expect(html).not.toContain("not open yet");
});

test.each(["/agents", "/ailments", "/therapies", "/dashboard"])(
  "%s also works before there is any data",
  async (path) => {
    const { status, html } = await createClinic({ sampleData: false }).get(path);

    expect(status).toBe(200);
    expect(html).toMatch(/No [a-z ]+ yet\./);
  },
);

test("a trailing slash leads to the page without it", async () => {
  const response = await app.request("/agents/?from=email");

  expect(response.status).toBe(301);
  expect(new URL(response.headers.get("location") ?? "").pathname).toBe(
    "/agents",
  );
});

test("an unknown address with a trailing slash is still not found", async () => {
  const response = await app.request("/nope/");
  const target = response.headers.get("location");

  expect((await app.request(target ?? "/nope/")).status).toBe(404);
});

test("sending a form to a section is not found, and marks no link", async () => {
  const response = await app.request("/agents", { method: "POST" });

  expect(response.status).toBe(404);
  expect(await response.text()).not.toContain("aria-current");
});
