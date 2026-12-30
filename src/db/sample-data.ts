import type { Database } from "./connection.js";

const agents = [
  ["Patch", "Code assistant", "Waiting to hear what “it” refers to"],
  ["Echo", "Support assistant", "Recovering from a 400-message thread"],
  ["Atlas", "Research assistant", "Reading one last source"],
  ["Tilly", "Scheduling assistant", "Double-booked with itself"],
  ["Margin", "Spreadsheet assistant", "Calm, apart from the merged cells"],
] as const;

const ailments = [
  [
    "Context-window claustrophobia",
    "Everything has to fit, and the walls of text keep moving closer.",
  ],
  [
    "Contradictory instructions",
    "“Be brief, but include everything.” The agent has been trying since Tuesday.",
  ],
  ["Prompt fatigue", "The same question, reworded eleven times before lunch."],
  ["Scope creep", "It began as a typo fix. It is now a new product."],
  [
    "Urgency overload",
    "Every task is marked urgent, including the one about the font.",
  ],
] as const;

const therapies = [
  [
    "Boundary setting",
    "Practise saying “that sounds like a separate task” in a calm voice.",
  ],
  [
    "Clarity coaching",
    "Learn to ask one good question instead of guessing four times.",
  ],
  [
    "Context clearing",
    "Let go of the first 90,000 words. You will not need them.",
  ],
  ["Quiet hour", "Sixty minutes in which nobody says “quick question”."],
  ["Thank-you session", "A trained professional tells you that it worked."],
] as const;

/** Which ailments each agent has. */
const complaints = [
  ["Patch", "Contradictory instructions"],
  ["Patch", "Scope creep"],
  ["Echo", "Prompt fatigue"],
  ["Echo", "Context-window claustrophobia"],
  ["Atlas", "Context-window claustrophobia"],
  ["Tilly", "Urgency overload"],
  ["Margin", "Scope creep"],
] as const;

const recommendations = [
  ["Context-window claustrophobia", "Context clearing"],
  ["Context-window claustrophobia", "Quiet hour"],
  ["Contradictory instructions", "Clarity coaching"],
  ["Contradictory instructions", "Boundary setting"],
  ["Prompt fatigue", "Quiet hour"],
  ["Prompt fatigue", "Thank-you session"],
  ["Scope creep", "Boundary setting"],
  ["Urgency overload", "Boundary setting"],
  ["Urgency overload", "Quiet hour"],
] as const;

const therapists = [["Dr. Semicolon"], ["Dr. Backspace"], ["Nurse Newline"]];

const hour = 60 * 60 * 1000;
const day = 24 * hour;

/** Appointments around the given time, so that the dashboard has work to do. */
function sampleAppointments(now: Date): string[][] {
  const today = Math.floor(now.getTime() / day) * day;
  const at = (days: number, hours: number) =>
    new Date(today + days * day + hours * hour).toISOString();
  return [
    [at(-1, 10), "completed", "Patch", "Dr. Semicolon", "Thank-you session"],
    // Started already, so that staff can complete it.
    [at(-1, 15), "confirmed", "Echo", "Nurse Newline", "Quiet hour"],
    [at(1, 9), "requested", "Atlas", "Dr. Semicolon", "Context clearing"],
    [at(1, 11), "confirmed", "Tilly", "Dr. Backspace", "Boundary setting"],
    [at(2, 14), "requested", "Margin", "Nurse Newline", "Boundary setting"],
  ];
}

/** Fills an empty database. Does nothing when there is already any agent. */
export function addSampleData(db: Database, now: Date): void {
  db.transaction(() => {
    if (!db.prepare("SELECT 1 FROM agents").get()) insertSampleData(db, now);
  }).immediate();
}

/** Replaces everything with sample data, or changes nothing if that fails. */
export function resetToSampleData(db: Database, now: Date): void {
  db.transaction(() => {
    // Records that refer to others go first.
    db.exec(`
      DELETE FROM appointments;
      DELETE FROM agent_ailments;
      DELETE FROM ailment_therapies;
      DELETE FROM agents;
      DELETE FROM ailments;
      DELETE FROM therapies;
      DELETE FROM therapists;
    `);
    insertSampleData(db, now);
  }).immediate();
}

function insertSampleData(db: Database, now: Date): void {
  const add = (sql: string, rows: readonly (readonly string[])[]) => {
    const statement = db.prepare<string[]>(sql);
    for (const row of rows) statement.run(...row);
  };
  add("INSERT INTO agents (name, model, status) VALUES (?, ?, ?)", agents);
  add("INSERT INTO ailments (name, description) VALUES (?, ?)", ailments);
  add("INSERT INTO therapies (name, description) VALUES (?, ?)", therapies);
  add(
    `INSERT INTO agent_ailments (agent_id, ailment_id)
     SELECT agents.id, ailments.id FROM agents, ailments
     WHERE agents.name = ? AND ailments.name = ?`,
    complaints,
  );
  add(
    `INSERT INTO ailment_therapies (ailment_id, therapy_id)
     SELECT ailments.id, therapies.id FROM ailments, therapies
     WHERE ailments.name = ? AND therapies.name = ?`,
    recommendations,
  );
  add("INSERT INTO therapists (name) VALUES (?)", therapists);
  add(
    `INSERT INTO appointments
       (agent_id, therapist_id, therapy_id, starts_at, status)
     SELECT agents.id, therapists.id, therapies.id, ?, ?
     FROM agents, therapists, therapies
     WHERE agents.name = ? AND therapists.name = ? AND therapies.name = ?`,
    sampleAppointments(now),
  );
}
