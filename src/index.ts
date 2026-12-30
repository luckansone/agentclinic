import { serve } from "@hono/node-server";
import { app } from "./app.js";
import { readPort } from "./port.js";

function start(): void {
  let port: number;
  try {
    port = readPort(process.env.PORT);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
    return;
  }

  serve({ fetch: app.fetch, port }, (info) => {
    console.log(`AgentClinic is running at http://localhost:${info.port}`);
  });
}

start();
