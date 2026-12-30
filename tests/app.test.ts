import { expect, test } from "vitest";
import { app } from "../src/app.js";

test("the home page shows the clinic's name and mission line", async () => {
  const response = await app.request("/");
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/html");
  expect(html).toMatch(/^<!DOCTYPE html>/i);
  expect(html).toContain('<html lang="en" data-theme="light">');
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
  expect(html).toContain('<a href="/">Go to the home page</a>');
});

test("the health check answers OK in plain text", async () => {
  const response = await app.request("/health");

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/plain");
  expect(await response.text()).toBe("OK");
});

test.each(["/", "/nope"])("%s uses the main layout", async (path) => {
  const html = await (await app.request(path)).text();

  for (const tag of ["header", "main", "footer"]) {
    expect(html.match(new RegExp(`<${tag}[ >]`, "g"))).toHaveLength(1);
  }
  expect(html).toMatch(/<header.*<\/header><main.*<\/main><footer.*<\/footer>/s);
  expect(html).toContain('<html lang="en" data-theme="light">');
  expect(html).toContain(
    '<link rel="stylesheet" href="/pico.min.css"/><link rel="stylesheet" href="/styles.css"/>',
  );
});

test("Pico CSS is served by our own server", async () => {
  const response = await app.request("/pico.min.css");

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/css");
  expect(await response.text()).toContain("Pico CSS");
});

test("the stylesheet is served as CSS", async () => {
  const response = await app.request("/styles.css");

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/css");
  expect(await response.text()).toContain(":root");
});

test("the stylesheet is phone first: media queries only widen", async () => {
  const css = await (await app.request("/styles.css")).text();
  const widthQueries = css.match(/@media[^{]*width[^{]*/g) ?? [];

  expect(widthQueries.length).toBeGreaterThan(0);
  for (const query of widthQueries) {
    expect(query.trim()).toMatch(/^@media \(min-width: [\d.]+rem\)$/);
  }
});
