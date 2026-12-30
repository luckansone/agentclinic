import { expect, test } from "vitest";
import { createClinic, mainText } from "./clinic.js";

const clinic = createClinic();

test("/agents lists every agent with its model, status and page", async () => {
  const { status, html } = await clinic.get("/agents");

  expect(status).toBe(200);
  expect(html).toContain("<title>Agents – AgentClinic</title>");
  expect(html).toContain('<a href="/agents/1">Patch</a>');
  expect(mainText(html)).toContain("Code assistant");
  expect(html.match(/href="\/agents\/\d+"/g)).toHaveLength(5);
});

test("an agent's page shows its details and complaints", async () => {
  const { status, html } = await clinic.get("/agents/1");
  const text = mainText(html);

  expect(status).toBe(200);
  expect(html).toContain("<title>Patch – AgentClinic</title>");
  expect(html).toContain("<h1>Patch</h1>");
  expect(text).toContain("Model Code assistant");
  expect(text).toContain("Current status Waiting to hear what “it” refers to");
  expect(text).toContain("Contradictory instructions");
  expect(text).not.toContain("Prompt fatigue");
});

test("an agent without complaints says so", async () => {
  clinic.db
    .prepare("INSERT INTO agents (id, name, model, status) VALUES (50, 'New', 'M', 'S')")
    .run();

  expect(mainText((await clinic.get("/agents/50")).html)).toContain(
    "No complaints recorded.",
  );
});

test.each(["/agents/999", "/agents/99999999999999999999"])(
  "%s is a friendly not-found page that leads back to the list",
  async (path) => {
    const { status, html } = await clinic.get(path);

    expect(status).toBe(404);
    expect(html).toContain("<h1>Agent not found</h1>");
    expect(html).toContain('<a href="/agents">See all agents</a>');
    expect(html).not.toContain("aria-current");
  },
);

test.each(["/agents/abc", "/agents/1.5", "/agents/-1"])(
  "%s is not found",
  async (path) => {
    expect((await clinic.get(path)).status).toBe(404);
  },
);

test("text from the database cannot add markup", async () => {
  const { db, get } = createClinic();
  db.prepare("UPDATE agents SET name = ?, status = ? WHERE id = 1").run(
    "<script>alert(1)</script>",
    "<b>bold</b>",
  );

  for (const path of ["/agents", "/agents/1"]) {
    const { html } = await get(path);
    expect(html).not.toMatch(/<script|<b>/);
    expect(html).toContain("&lt;script&gt;");
  }
});
