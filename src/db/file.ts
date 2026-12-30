import { fileURLToPath } from "node:url";

/** Where the clinic's data is kept. */
export const databaseFile =
  process.env.DATABASE_PATH ??
  fileURLToPath(new URL("../../data/agentclinic.db", import.meta.url));
