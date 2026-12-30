import SQLite from "better-sqlite3";
import type { Database } from "./connection.js";

export type Therapist = { id: number; name: string };

export type Status = "requested" | "confirmed" | "completed" | "cancelled";
export type Action = "confirm" | "complete" | "cancel";

export type Appointment = {
  id: number;
  agentId: number;
  agent: string;
  therapist: string;
  therapy: string;
  /** UTC, such as "2026-12-31T09:00:00.000Z". */
  startsAt: string;
  status: Status;
};

export type Booking = {
  agentId: number;
  therapistId: number;
  therapyId: number;
  startsAt: string;
};

const resultOf: Record<Action, Status> = {
  confirm: "confirmed",
  complete: "completed",
  cancel: "cancelled",
};

const selectAppointments = `
  SELECT appointments.id, agents.id AS agentId, agents.name AS agent,
         therapists.name AS therapist, therapies.name AS therapy,
         appointments.starts_at AS startsAt, appointments.status
  FROM appointments
  JOIN agents ON agents.id = appointments.agent_id
  JOIN therapists ON therapists.id = appointments.therapist_id
  JOIN therapies ON therapies.id = appointments.therapy_id`;

export function listTherapists(db: Database): Therapist[] {
  return db
    .prepare<[], Therapist>("SELECT id, name FROM therapists ORDER BY name COLLATE NOCASE")
    .all();
}

/** What staff may do with an appointment now. */
export function staffActions(
  { status, startsAt }: Appointment,
  now: Date,
): Action[] {
  if (status === "requested") return ["confirm", "cancel"];
  if (status !== "confirmed") return [];
  return hasStarted(startsAt, now) ? ["complete", "cancel"] : ["cancel"];
}

/** What an agent may do with its own appointment now. */
export function agentActions(
  { status, startsAt }: Appointment,
  now: Date,
): Action[] {
  const isOpen = status === "requested" || status === "confirmed";
  return isOpen && !hasStarted(startsAt, now) ? ["cancel"] : [];
}

function hasStarted(startsAt: string, now: Date): boolean {
  return new Date(startsAt) <= now;
}

export function findAppointment(
  db: Database,
  id: number,
): Appointment | undefined {
  return db
    .prepare<[number], Appointment>(
      `${selectAppointments} WHERE appointments.id = ?`,
    )
    .get(id);
}

/** An agent's appointments, the latest first. */
export function listAppointmentsOfAgent(
  db: Database,
  agentId: number,
): Appointment[] {
  return db
    .prepare<[number], Appointment>(
      `${selectAppointments} WHERE appointments.agent_id = ?
       ORDER BY startsAt DESC, appointments.id DESC`,
    )
    .all(agentId);
}

/** Every requested or confirmed appointment, the earliest first. */
export function listOpenAppointments(db: Database): Appointment[] {
  return db
    .prepare<[], Appointment>(
      `${selectAppointments}
       WHERE appointments.status IN ('requested', 'confirmed')
       ORDER BY startsAt, appointments.id`,
    )
    .all();
}

/** Completed and cancelled appointments, the latest first. */
export function listClosedAppointments(
  db: Database,
  limit: number,
): Appointment[] {
  return db
    .prepare<[number], Appointment>(
      `${selectAppointments}
       WHERE appointments.status IN ('completed', 'cancelled')
       ORDER BY startsAt DESC, appointments.id DESC
       LIMIT ?`,
    )
    .all(limit);
}

/** How many different ailments the agents with open appointments have. */
export function countAilmentsBeingTreated(db: Database): number {
  const row = db
    .prepare<[], { count: number }>(
      `SELECT count(DISTINCT agent_ailments.ailment_id) AS count
       FROM agent_ailments
       JOIN appointments ON appointments.agent_id = agent_ailments.agent_id
       WHERE appointments.status IN ('requested', 'confirmed')`,
    )
    .get();
  return row?.count ?? 0;
}

/** The times at which the therapist or the agent already has an appointment. */
export function listTakenTimes(
  db: Database,
  therapistId: number,
  agentId: number,
): string[] {
  return db
    .prepare<[number, number], { startsAt: string }>(
      `SELECT starts_at AS startsAt FROM appointments
       WHERE status <> 'cancelled' AND (therapist_id = ? OR agent_id = ?)`,
    )
    .all(therapistId, agentId)
    .map(({ startsAt }) => startsAt);
}

/**
 * Requests an appointment and returns its id, or undefined if the time is
 * taken. The database decides, so two requests at once cannot both succeed.
 */
export function bookAppointment(
  db: Database,
  { agentId, therapistId, therapyId, startsAt }: Booking,
): number | undefined {
  try {
    const { lastInsertRowid } = db
      .prepare<[number, number, number, string]>(
        `INSERT INTO appointments
           (agent_id, therapist_id, therapy_id, starts_at, status)
         VALUES (?, ?, ?, ?, 'requested')`,
      )
      .run(agentId, therapistId, therapyId, startsAt);
    return Number(lastInsertRowid);
  } catch (error) {
    const isTaken =
      error instanceof SQLite.SqliteError &&
      error.code === "SQLITE_CONSTRAINT_UNIQUE";
    if (isTaken) return undefined;
    throw error;
  }
}

/**
 * Changes an appointment's status if the action is allowed now, and returns
 * whether it did. Checking and saving are one step, so that two people cannot
 * change the same appointment at once.
 */
export function changeAppointment(
  db: Database,
  id: number,
  action: Action,
  allowedActions: typeof staffActions,
  now: Date,
): boolean {
  return db
    .transaction(() => {
      const appointment = findAppointment(db, id);
      if (!appointment || !allowedActions(appointment, now).includes(action)) {
        return false;
      }
      db.prepare<[Status, number]>(
        "UPDATE appointments SET status = ? WHERE id = ?",
      ).run(resultOf[action], id);
      return true;
    })
    .immediate();
}
