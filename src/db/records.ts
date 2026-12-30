import type { Database } from "./connection.js";

/** The kinds of record that staff can add and edit. */
export type Kind = "agents" | "ailments" | "therapies";

type Table = {
  columns: readonly string[];
  /** Another kind that each record refers to, and the table that says so. */
  link?: { kind: Kind; table: string; own: string; other: string };
};

// SQL below is built only from the names in this list, never from input.
const tables: Record<Kind, Table> = {
  agents: {
    columns: ["name", "model", "status"],
    link: {
      kind: "ailments",
      table: "agent_ailments",
      own: "agent_id",
      other: "ailment_id",
    },
  },
  ailments: {
    columns: ["name", "description"],
    link: {
      kind: "therapies",
      table: "ailment_therapies",
      own: "ailment_id",
      other: "therapy_id",
    },
  },
  therapies: { columns: ["name", "description"] },
};

export type RecordContent = {
  /** The text in each column. */
  values: Record<string, string>;
  /** The ids of the records it refers to. */
  links: number[];
};

export function findRecord(
  db: Database,
  kind: Kind,
  id: number,
): RecordContent | undefined {
  const { columns, link } = tables[kind];
  const values = db
    .prepare<[number], Record<string, string>>(
      `SELECT ${columns.join(", ")} FROM ${kind} WHERE id = ?`,
    )
    .get(id);
  if (!values) return undefined;

  const links = link
    ? db
        .prepare<[number], { id: number }>(
          `SELECT ${link.other} AS id FROM ${link.table} WHERE ${link.own} = ?`,
        )
        .all(id)
        .map((row) => row.id)
    : [];
  return { values, links };
}

/** Names with the same key look the same, or differ only in capitals. */
const nameKey = (name = "") =>
  name.normalize("NFKC").toLowerCase().replace(/\p{Cf}/gu, "");

/**
 * Adds a record, or changes the one with this id, and returns its id, or what
 * prevented it. The text and links are saved together or not at all.
 */
export function saveRecord(
  db: Database,
  kind: Kind,
  id: number | undefined,
  { values, links }: RecordContent,
): number | "name in use" | "not found" {
  const { columns, link } = tables[kind];
  const texts = columns.map((column) => values[column] ?? "");

  function saveText(): number {
    if (id !== undefined) {
      const changes = columns.map((column) => `${column} = ?`).join(", ");
      db.prepare(`UPDATE ${kind} SET ${changes} WHERE id = ?`).run(...texts, id);
      return id;
    }
    const marks = columns.map(() => "?").join(", ");
    const { lastInsertRowid } = db
      .prepare(`INSERT INTO ${kind} (${columns.join(", ")}) VALUES (${marks})`)
      .run(...texts);
    return Number(lastInsertRowid);
  }

  return db
    .transaction(() => {
      const records = db
        .prepare<[], { id: number; name: string }>(`SELECT id, name FROM ${kind}`)
        .all();
      if (id !== undefined && !records.some((record) => record.id === id)) {
        return "not found";
      }
      const key = nameKey(values.name);
      if (records.some((other) => other.id !== id && nameKey(other.name) === key)) {
        return "name in use";
      }

      const savedId = saveText();
      if (link) {
        db.prepare(`DELETE FROM ${link.table} WHERE ${link.own} = ?`).run(savedId);
        const add = db.prepare(
          `INSERT INTO ${link.table} (${link.own}, ${link.other}) VALUES (?, ?)`,
        );
        for (const other of new Set(links)) add.run(savedId, other);
      }
      return savedId;
    })
    .immediate();
}
