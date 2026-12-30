import { beforeEach, describe, expect, test } from "vitest";
import { createClinic, mainText } from "./clinic.js";

let clinic: ReturnType<typeof createClinic>;
beforeEach(() => {
  clinic = createClinic();
});

describe("an unexpected failure", () => {
  test.each(["/agents", "/agents/1/book", "/dashboard"])(
    "on %s shows a plain page without technical details",
    async (path) => {
      clinic.db.close();
      const { status, html } = await clinic.get(path);

      expect(status).toBe(500);
      expect(html).toContain("<title>Something went wrong – AgentClinic</title>");
      expect(html).toContain("<h1>Something went wrong</h1>");
      expect(mainText(html)).toContain("Go to the home page");
      expect(html).toContain('<nav aria-label="Main">');
      expect(html).not.toMatch(/database|TypeError|\.ts|node_modules/);
    },
  );

  test("is logged with its details", async () => {
    clinic.db.close();
    await clinic.get("/agents");

    expect(clinic.log.join("\n")).toMatch(/database connection is not open[^]*\n\s+at /);
  });
});

describe("a form that cannot be used", () => {
  const send = (body: string, type: string) =>
    clinic.app.request("/agents/1/book", {
      method: "POST",
      body,
      headers: { "content-type": type },
    });

  test("a damaged form gives 400 and a plain page", async () => {
    const response = await send("{bad", "multipart/form-data");
    const html = await response.text();

    expect(response.status).toBe(400);
    expect(html).toContain("<h1>This form could not be read</h1>");
    expect(mainText(html)).toContain("Go back and try again.");
  });

  test.each([
    ["exactly 64 KB is read", 64 * 1024, 400, "Choose a therapy."],
    ["more than 64 KB is refused", 64 * 1024 + 1, 413, "This form is too large"],
  ])("%s", async (_, size, status, text) => {
    const body = "therapy=".padEnd(size, "x");
    const response = await send(body, "application/x-www-form-urlencoded");

    expect(response.status).toBe(status);
    expect(await response.text()).toContain(text);
  });
});

test("the size limit covers every form", async () => {
  const response = await clinic.post("/dashboard/agents/new", {
    name: "x".repeat(64 * 1024),
  });

  expect(response.status).toBe(413);
});

test("a visitor who leaves while sending is not a failure", async () => {
  const body = new ReadableStream({
    start: (stream) => stream.enqueue(new Uint8Array(1024)),
    pull: (stream) => stream.error(new Error("aborted")),
  });
  const response = await clinic.app.request("/agents/1/book", {
    method: "POST",
    body,
    headers: { "content-type": "application/x-www-form-urlencoded" },
    duplex: "half",
  } as RequestInit);

  expect(response.status).toBe(400);
  expect(clinic.log).toHaveLength(1);
});

describe("the health check", () => {
  test("is OK while the database can be read", async () => {
    expect(await clinic.get("/health")).toEqual({ status: 200, html: "OK" });
  });

  test("gives 503 when the database cannot be read", async () => {
    clinic.db.close();
    const { status, html } = await clinic.get("/health");

    expect(status).toBe(503);
    expect(html).toBe("The database cannot be read");
    expect(clinic.log.join()).toContain("database connection is not open");
  });
});

describe("the log", () => {
  test("has one line per request: method, path, status and duration", async () => {
    await clinic.get("/agents");
    await clinic.get("/nope");
    await clinic.get("/styles.css");

    expect(clinic.log).toHaveLength(3);
    expect(clinic.log[0]).toMatch(/^GET \/agents 200 \d+ ms$/);
    expect(clinic.log[1]).toMatch(/^GET \/nope 404 \d+ ms$/);
    expect(clinic.log[2]).toMatch(/^GET \/styles\.css 200 \d+ ms$/);
  });

  test("a failure still has its line", async () => {
    clinic.db.close();
    await clinic.get("/agents");

    expect(clinic.log.at(-1)).toMatch(/^GET \/agents 500 \d+ ms$/);
  });

  test("never has form contents or queries", async () => {
    await clinic.get("/agents/1/book?therapy=secret");
    await clinic.get("/agents/?name=secret");
    await clinic.post("/agents/1/book", { therapy: "secret" });
    clinic.db.close();
    await clinic.get("/agents/1/book?therapy=secret");
    await clinic.post("/agents/1/book", { therapy: "secret" });

    expect(clinic.log.length).toBeGreaterThanOrEqual(5);
    expect(clinic.log.join("\n")).not.toContain("secret");
  });

  test("an address cannot add a line of its own", async () => {
    await clinic.get("/nope%0AGET%20/fake%20200");

    expect(clinic.log).toHaveLength(1);
    expect(clinic.log[0]).not.toContain("\n");
  });
});
