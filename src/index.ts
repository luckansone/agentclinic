import { fileURLToPath } from "node:url";
import { serve } from "@hono/node-server";
import { createApp } from "./app.js";
import { openDatabase } from "./db/connection.js";
import { addSampleData } from "./db/sample-data.js";
import { checkNodeVersion } from "./node-version.js";
import { readPort } from "./port.js";

const databaseFile =
  process.env.DATABASE_PATH ??
  fileURLToPath(new URL("../data/agentclinic.db", import.meta.url));

function start(): void {
  let port: number;
  try {
    checkNodeVersion(process.versions.node);
    port = readPort(process.env.PORT);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
    return;
  }

  const db = openDatabase(databaseFile);
  addSampleData(db, new Date());
  const app = createApp({ db, now: () => new Date() });

  serve({ fetch: app.fetch, port }, (info) => {
    console.log(`AgentClinic is running at http://localhost:${info.port}`);
  });
}

start();
