import { type ChildProcess, spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterAll, afterEach, expect, test } from "vitest";

const entry = fileURLToPath(new URL("../src/index.ts", import.meta.url));
const tsconfig = fileURLToPath(new URL("../tsconfig.json", import.meta.url));
const tsx = pathToFileURL(createRequire(import.meta.url).resolve("tsx")).href;
const folder = mkdtempSync(join(tmpdir(), "agentclinic-"));
let server: ChildProcess | undefined;

/** Starts the real server from another folder, so paths cannot rely on it. */
function startServer(port: string) {
  const child = spawn(process.execPath, ["--import", tsx, entry], {
    cwd: tmpdir(),
    env: {
      ...process.env,
      PORT: port,
      DATABASE_PATH: join(folder, "clinic.db"),
      TSX_TSCONFIG_PATH: tsconfig,
    },
  });
  server = child;
  return child;
}

async function findFreePort(): Promise<number> {
  const probe = createServer().listen(0);
  await once(probe, "listening");
  const address = probe.address();
  probe.close();
  await once(probe, "close");
  if (address === null || typeof address === "string") {
    throw new Error("Could not find a free port.");
  }
  return address.port;
}

afterEach(async () => {
  if (server && server.exitCode === null && server.signalCode === null) {
    const exited = once(server, "exit");
    server.kill();
    await exited;
  }
  server = undefined;
});

afterAll(() => rmSync(folder, { recursive: true }));

test("the server works from any folder, on the chosen port", async () => {
  const port = await findFreePort();
  const child = startServer(String(port));

  let errors = "";
  child.stderr.on("data", (chunk) => {
    errors += chunk;
  });
  const [output] = await Promise.race([
    once(child.stdout, "data"),
    once(child, "close").then(() => {
      throw new Error(`The server stopped: ${errors}`);
    }),
  ]);
  expect(String(output)).toContain(
    `AgentClinic is running at http://localhost:${port}`,
  );

  for (const path of ["/", "/agents/1", "/health", "/pico.min.css", "/styles.css"]) {
    const response = await fetch(`http://localhost:${port}${path}`);
    expect([path, response.status]).toEqual([path, 200]);
  }
}, 15_000);

test("an invalid PORT stops startup with a plain message", async () => {
  const child = startServer("abc");
  let errors = "";
  child.stderr.on("data", (chunk) => {
    errors += chunk;
  });

  const [exitCode] = await once(child, "close");

  expect(exitCode).toBe(1);
  expect(errors.trim()).toBe(
    'PORT must be a whole number from 1 to 65535, but it is "abc".',
  );
}, 15_000);
