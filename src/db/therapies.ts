import type { Database } from "./connection.js";

export type Therapy = {
  id: number;
  name: string;
  description: string;
};

export function listTherapies(db: Database): Therapy[] {
  return db
    .prepare<[], Therapy>(
      "SELECT id, name, description FROM therapies ORDER BY name COLLATE NOCASE",
    )
    .all();
}

/** The therapies recommended for an ailment. */
export function listTherapiesForAilment(
  db: Database,
  ailmentId: number,
): Therapy[] {
  return db
    .prepare<[number], Therapy>(
      `SELECT therapies.id, therapies.name, therapies.description
       FROM therapies
       JOIN ailment_therapies ON ailment_therapies.therapy_id = therapies.id
       WHERE ailment_therapies.ailment_id = ?
       ORDER BY therapies.name COLLATE NOCASE`,
    )
    .all(ailmentId);
}
