import type { Database } from "./db/connection.js";

export const clinicName = "AgentClinic";

/** What the pages need from outside: tests bring their own. */
export type Clinic = {
  db: Database;
  now: () => Date;
};
