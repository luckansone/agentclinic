/**
 * Scans every page with axe-core in Chrome, at a phone and a desktop width.
 * Uses its own server and data, so it never touches the real database.
 * Set CHROME_PATH if Chrome is not in its usual place.
 */
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { serve } from "@hono/node-server";
import type { AxeResults } from "axe-core";
import { createApp } from "../src/app.js";
import { type Database, openDatabase } from "../src/db/connection.js";
import { addSampleData } from "../src/db/sample-data.js";
import { bookableDays } from "../src/opening-hours.js";

const chromePlaces = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
];
const widths = [375, 1280];
const tomorrow = bookableDays(new Date())[1];
const choices = `therapy=1&therapist=1&day=${tomorrow}`;

const db = openDatabase(":memory:");
addSampleData(db, new Date());
const taken = db
  .prepare<[string], Record<string, string>>(
    `SELECT CAST(therapy_id AS TEXT) AS therapy,
            CAST(therapist_id AS TEXT) AS therapist,
            substr(starts_at, 1, 10) AS day,
            starts_at AS time
     FROM appointments
     WHERE starts_at > ? AND status IN ('requested', 'confirmed')
     ORDER BY starts_at LIMIT 1`,
  )
  .get(new Date().toISOString());
if (!taken) throw new Error("The sample data has no upcoming appointment.");

type Page = {
  path: string;
  /** A page with another status is not the one that should be scanned. */
  status: number;
  /** Fields to send, when the page is the answer to a form. */
  form?: Record<string, string>;
  /** Asks a server whose database cannot be read. */
  broken?: boolean;
};

const agent = { name: "Patch", model: "m", status: "s" }; // The name is taken.
const pages: Page[] = [
  { path: "/", status: 200 },
  { path: "/agents", status: 200 },
  { path: "/agents", status: 500, broken: true },
  { path: "/agents/1", status: 200 },
  { path: "/agents/1/book", status: 200 },
  { path: "/agents/1/book?therapy=1", status: 400 },
  { path: `/agents/1/book?${choices}`, status: 200 },
  { path: "/agents/1/book", status: 400, form: { ...taken, time: "" } },
  { path: "/agents/1/book", status: 409, form: taken },
  { path: "/agents/1/book", status: 413, form: { day: "x".repeat(70_000) } },
  { path: "/agents/1/appointments/1", status: 200 },
  { path: "/agents/1/appointments/1/cancel", status: 409, form: {} },
  { path: "/agents/3/appointments/3", status: 200 },
  { path: "/agents/999", status: 404 },
  { path: "/ailments", status: 200 },
  { path: "/therapies", status: 200 },
  { path: "/dashboard", status: 200 },
  { path: "/dashboard?saved=agents-1", status: 200 },
  { path: "/dashboard/appointments/1/confirm", status: 409, form: {} },
  { path: "/dashboard/agents/new", status: 200 },
  { path: "/dashboard/agents/new", status: 400, form: { ailments: "99" } },
  { path: "/dashboard/agents/new", status: 409, form: agent },
  { path: "/dashboard/agents/1/edit", status: 200 },
  { path: "/dashboard/ailments/new", status: 200 },
  { path: "/dashboard/ailments/new", status: 400, form: {} },
  { path: "/dashboard/ailments/1/edit", status: 200 },
  { path: "/dashboard/therapies/new", status: 200 },
  { path: "/dashboard/therapies/1/edit", status: 200 },
  { path: "/nope", status: 404 },
];

/** Code for the browser: sends a form that a page may not even offer. */
const sendForm = (path: string, fields: Record<string, string>) => `
  const form = document.createElement("form");
  form.method = "post";
  form.action = ${JSON.stringify(path)};
  for (const [name, value] of Object.entries(${JSON.stringify(fields)})) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.append(input);
  }
  document.body.append(form);
  form.submit();
`;

type Reply = { result?: unknown; error?: { message: string } };

/** A browser tab, driven through Chrome's debugging protocol. */
async function openTab(debugPort: string) {
  const response = await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, {
    method: "PUT",
  });
  const { webSocketDebuggerUrl } = (await response.json()) as {
    webSocketDebuggerUrl: string;
  };
  const socket = new WebSocket(webSocketDebuggerUrl);
  await once(socket, "open");

  let lastId = 0;
  const waiting = new Map<number, (reply: Reply) => void>();
  let onLoad = () => {};
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(String(data));
    if (message.method === "Page.loadEventFired") onLoad();
    waiting.get(message.id)?.(message);
    waiting.delete(message.id);
  });

  async function send(method: string, params: object = {}): Promise<unknown> {
    const id = ++lastId;
    const reply = await new Promise<Reply>((resolve) => {
      waiting.set(id, resolve);
      socket.send(JSON.stringify({ id, method, params }));
    });
    if (reply.error) throw new Error(`${method}: ${reply.error.message}`);
    return reply.result;
  }

  async function run<Value>(expression: string): Promise<Value> {
    const { result, exceptionDetails } = (await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })) as { result: { value: Value }; exceptionDetails?: { text: string } };
    if (exceptionDetails) throw new Error(exceptionDetails.text);
    return result.value;
  }

  /** Does something that leads to a new page, and waits for that page. */
  async function andLoad(action: () => Promise<unknown>) {
    const loaded = new Promise<void>((resolve) => {
      onLoad = resolve;
    });
    await action();
    await loaded;
  }

  async function open(url: string) {
    await andLoad(async () => {
      const { errorText } = (await send("Page.navigate", { url })) as {
        errorText?: string;
      };
      if (errorText) throw new Error(`${url}: ${errorText}`);
    });
  }

  await send("Page.enable");
  return { send, run, andLoad, open };
}

const axeFile = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const axe = readFileSync(axeFile, "utf8");

async function scan(
  debugPort: string,
  sites: { working: string; broken: string },
  width: number,
) {
  const tab = await openTab(debugPort);
  await tab.send("Emulation.setDeviceMetricsOverride", {
    width,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false,
  });

  const problems: string[] = [];
  for (const { path, status, form, broken } of pages) {
    const site = broken ? sites.broken : sites.working;
    const page = `${width} px  ${form ? "POST " : ""}${path} (${status})`;
    if (form) {
      await tab.open(site);
      await tab.andLoad(() => tab.run(sendForm(path, form)));
    } else {
      await tab.open(site + path);
    }

    const actual = await tab.run<number>(
      'performance.getEntriesByType("navigation")[0].responseStatus',
    );
    if (actual !== status) {
      problems.push(`${page}\n  The page has status ${actual}.`);
      continue;
    }
    await tab.run(`${axe}; undefined`);
    const { violations } = await tab.run<AxeResults>("axe.run()");
    for (const { id, help, nodes } of violations) {
      const where = nodes.map(({ target }) => target.join(" ")).join(", ");
      problems.push(`${page}\n  ${id}: ${help}\n  ${where}`);
    }
  }
  return problems;
}

async function startServer(database: Database) {
  const app = createApp({ db: database, now: () => new Date(), log: () => {} });
  const server = serve({ fetch: app.fetch, port: 0, hostname: "127.0.0.1" });
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;
  return { server, site: `http://127.0.0.1:${port}` };
}

const chromePath =
  process.env.CHROME_PATH ?? chromePlaces.find((path) => existsSync(path));
if (!chromePath) {
  console.error("Chrome was not found. Set CHROME_PATH to where it is.");
  process.exit(1);
}

const closed = openDatabase(":memory:");
closed.close();
const working = await startServer(db);
const broken = await startServer(closed);

const profile = mkdtempSync(join(tmpdir(), "agentclinic-chrome-"));
const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "--no-first-run",
  ],
  { stdio: ["ignore", "ignore", "pipe"] },
);

/** Without this, a browser that stops would leave the scan waiting forever. */
const failure = new Promise<never>((_, reject) => {
  chrome.once("error", reject);
  chrome.once("exit", () => reject(new Error("Chrome stopped.")));
  setTimeout(
    () => reject(new Error("The scan took more than a minute.")),
    60_000,
  ).unref();
});

async function findDebugPort(): Promise<string> {
  for await (const line of createInterface({ input: chrome.stderr })) {
    const port = line.match(/^DevTools listening on ws:\/\/[^:]+:(\d+)/)?.[1];
    if (port) return port;
  }
  throw new Error("Chrome did not start.");
}

async function scanAll() {
  const port = await findDebugPort();
  const sites = { working: working.site, broken: broken.site };
  return Promise.all(widths.map((width) => scan(port, sites, width)));
}

try {
  const problems = (await Promise.race([scanAll(), failure])).flat();
  for (const problem of problems) console.error(problem);
  console.log(
    `Scanned ${pages.length} pages at ${widths.join(" and ")} px: ${problems.length} problems.`,
  );
  if (problems.length > 0) process.exitCode = 1;
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  const isRunning =
    chrome.pid !== undefined &&
    chrome.exitCode === null &&
    chrome.signalCode === null;
  if (isRunning) {
    const exited = once(chrome, "exit");
    chrome.kill();
    await exited;
  }
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  working.server.close();
  broken.server.close();
  db.close();
}
