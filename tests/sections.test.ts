import { expect, test } from "vitest";
import { app } from "../src/app.js";

test.each([
  ["/agents", "Agents"],
  ["/ailments", "Ailments"],
  ["/therapies", "Therapies"],
  ["/dashboard", "Dashboard"],
])("%s is a placeholder page called %s", async (path, name) => {
  const response = await app.request(path);
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toContain(`<title>${name}</title>`);
  expect(html.match(/<h1/g)).toHaveLength(1);
  expect(html).toContain(`<h1>${name}</h1>`);
  expect(html).toContain("This section is not open yet.");
});

test("an address below a section is not found", async () => {
  expect((await app.request("/agents/1")).status).toBe(404);
});
