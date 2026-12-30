import { serve } from "@hono/node-server";
import { createApp } from "./app.js";
import { type Database, openDatabase } from "./db/connection.js";
import { databaseFile } from "./db/file.js";
import { addSampleData } from "./db/sample-data.js";
import { checkNodeVersion } from "./node-version.js";
import { readPort } from "./port.js";

function start(): void {
  let port: number;
  let db: Database;
  try {
    checkNodeVersion(process.versions.node);
    port = readPort(process.env.PORT);
    db = openDatabase(databaseFile);
    addSampleData(db, new Date());
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
    return;
  }

  const app = createApp({ db, now: () => new Date(), log: console.log });

  serve({ fetch: app.fetch, port }, (info) => {
    console.log(`AgentClinic is running at http://localhost:${info.port}`);
  });
}

start();
