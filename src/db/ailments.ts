import type { Database } from "./connection.js";

export type Ailment = {
  id: number;
  name: string;
  description: string;
};

export function listAilments(db: Database): Ailment[] {
  return db
    .prepare<[], Ailment>(
      "SELECT id, name, description FROM ailments ORDER BY name COLLATE NOCASE",
    )
    .all();
}

/** An agent's presenting complaints. */
export function listAilmentsOfAgent(db: Database, agentId: number): Ailment[] {
  return db
    .prepare<[number], Ailment>(
      `SELECT ailments.id, ailments.name, ailments.description
       FROM ailments
       JOIN agent_ailments ON agent_ailments.ailment_id = ailments.id
       WHERE agent_ailments.agent_id = ?
       ORDER BY ailments.name COLLATE NOCASE`,
    )
    .all(agentId);
}

/** The ailments that a therapy is recommended for. */
export function listAilmentsForTherapy(
  db: Database,
  therapyId: number,
): Ailment[] {
  return db
    .prepare<[number], Ailment>(
      `SELECT ailments.id, ailments.name, ailments.description
       FROM ailments
       JOIN ailment_therapies ON ailment_therapies.ailment_id = ailments.id
       WHERE ailment_therapies.therapy_id = ?
       ORDER BY ailments.name COLLATE NOCASE`,
    )
    .all(therapyId);
}
