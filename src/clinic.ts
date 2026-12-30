import type { Database } from "./db/connection.js";
import type { Log } from "./log.js";

export const clinicName = "AgentClinic";

/** What the pages need from outside: tests bring their own. */
export type Clinic = {
  db: Database;
  now: () => Date;
  log: Log;
};
