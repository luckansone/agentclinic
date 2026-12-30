import type { Database } from "./connection.js";

export type Agent = {
  id: number;
  name: string;
  model: string;
  status: string;
};

export function listAgents(db: Database): Agent[] {
  return db
    .prepare<[], Agent>("SELECT id, name, model, status FROM agents ORDER BY name COLLATE NOCASE")
    .all();
}

export function findAgent(db: Database, id: number): Agent | undefined {
  return db
    .prepare<[number], Agent>(
      "SELECT id, name, model, status FROM agents WHERE id = ?",
    )
    .get(id);
}
