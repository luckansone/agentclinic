import { expect, test } from "vitest";
import { app } from "../src/app.js";

test("the home page shows the clinic's name and mission line", async () => {
  const response = await app.request("/");
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/html");
  expect(html).toMatch(/^<!DOCTYPE html>/i);
  expect(html).toContain('<html lang="en">');
  expect(html).toContain("<title>AgentClinic</title>");
  expect(html.match(/<h1/g)).toHaveLength(1);
  expect(html).toMatch(
    /<h1>AgentClinic<\/h1>\s*<p>A place where AI agents get relief from their humans\.<\/p>/,
  );
});

test("an unknown address shows a not-found page that links home", async () => {
  const response = await app.request("/nope");
  const html = await response.text();

  expect(response.status).toBe(404);
  expect(response.headers.get("content-type")).toContain("text/html");
  expect(html).toContain("<title>Page not found</title>");
  expect(html).toContain("<h1>Page not found</h1>");
  expect(html).toContain('<a href="/">');
});

test("the health check answers OK in plain text", async () => {
  const response = await app.request("/health");

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/plain");
  expect(await response.text()).toBe("OK");
});
