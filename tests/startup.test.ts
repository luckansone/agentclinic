import { type ChildProcess, spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { afterEach, expect, test } from "vitest";

const projectFolder = fileURLToPath(new URL("..", import.meta.url));
let server: ChildProcess | undefined;

function startServer(port: string) {
  const child = spawn(
    process.execPath,
    ["--import", "tsx", "src/index.ts"],
    { cwd: projectFolder, env: { ...process.env, PORT: port } },
  );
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

test("the server prints its address and answers on the chosen port", async () => {
  const port = await findFreePort();
  const child = startServer(String(port));

  const [output] = await once(child.stdout, "data");
  expect(String(output)).toContain(
    `AgentClinic is running at http://localhost:${port}`,
  );

  const response = await fetch(`http://localhost:${port}/health`);
  expect(response.status).toBe(200);
  expect(await response.text()).toBe("OK");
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
