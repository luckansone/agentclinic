import { expect, test } from "vitest";
import { app } from "../src/app.js";

test.each([
  ["/agents", "Agents", "meet the agents who visit the clinic"],
  ["/ailments", "Ailments", "look up what is troubling you"],
  ["/therapies", "Therapies", "compare therapies"],
  ["/dashboard", "Dashboard", "see and manage upcoming appointments"],
])("%s is a placeholder page called %s", async (path, name, offer) => {
  const response = await app.request(path);
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toContain(`<title>${name} – AgentClinic</title>`);
  expect(html.match(/<h1/g)).toHaveLength(1);
  expect(html).toContain(`<h1>${name}</h1>`);
  expect(html).toMatch(
    new RegExp(`<p>This section is not open yet\\. Soon .*${offer}`),
  );
});

test("an address below a section is not found", async () => {
  expect((await app.request("/agents/1")).status).toBe(404);
});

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
