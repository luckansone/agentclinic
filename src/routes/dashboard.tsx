import { type Context, Hono } from "hono";
import type { Clinic } from "../clinic.js";
import { listAgents } from "../db/agents.js";
import { listAilments, listAilmentsForTherapy } from "../db/ailments.js";
import {
  type Action,
  type Appointment,
  changeAppointment,
  countAilmentsBeingTreated,
  findAppointment,
  listOpenAppointments,
  staffActions,
} from "../db/appointments.js";
import { listTherapies, listTherapiesForAilment } from "../db/therapies.js";
import { formatDayAndTime } from "../format.js";
import { StartTime, StatusName } from "../views/appointment.js";
import { Layout } from "../views/layout.js";
import { ErrorMessage } from "../views/message.js";
import { RecordTable } from "../views/record-table.js";

const actionNames: Record<Action, string> = {
  confirm: "Confirm",
  complete: "Complete",
  cancel: "Cancel",
};

type AppointmentRowProps = {
  appointment: Appointment;
  actions: Action[];
};

/** The roles keep the table's meaning when phones show each row as a card. */
function AppointmentRow({ appointment, actions }: AppointmentRowProps) {
  const { id, agentId, agent, therapy, therapist, startsAt, status } =
    appointment;
  return (
    <tr role="row" id={`appointment-${id}`}>
      <td role="cell" data-label="Time">
        <StartTime startsAt={startsAt} />
      </td>
      <td role="cell" data-label="Agent">
        <a href={`/agents/${agentId}`}>{agent}</a>
      </td>
      <td role="cell" data-label="Therapy">
        {therapy}
      </td>
      <td role="cell" data-label="Therapist">
        {therapist}
      </td>
      <td role="cell" data-label="Status">
        <StatusName status={status} />
      </td>
      <td role="cell" class="actions">
        {actions.map((action) => (
          <form
            method="post"
            action={`/dashboard/appointments/${id}/${action}`}
          >
            <button
              type="submit"
              class={action === "cancel" ? "secondary outline" : undefined}
              aria-label={`${actionNames[action]} ${agent}, ${formatDayAndTime(startsAt)}`}
            >
              {actionNames[action]}
            </button>
          </form>
        ))}
      </td>
    </tr>
  );
}

const columns = ["Time", "Agent", "Therapy", "Therapist", "Status", "Actions"];

export function dashboardRoutes({ db, now }: Clinic) {
  const routes = new Hono();

  function dashboardPage(c: Context, error?: string) {
    const agents = listAgents(db);
    const appointments = listOpenAppointments(db);
    const names = (items: { name: string }[]) =>
      items.map(({ name }) => name).join(", ");

    return c.html(
      <Layout title="Dashboard" currentPath="/dashboard">
        <h1>Dashboard</h1>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <dl class="counts">
          <div>
            <dt>Agents</dt>
            <dd>{agents.length}</dd>
          </div>
          <div>
            <dt>Open appointments</dt>
            <dd>{appointments.length}</dd>
          </div>
          <div>
            <dt>Ailments being treated</dt>
            <dd>{countAilmentsBeingTreated(db)}</dd>
          </div>
        </dl>

        <h2 id="open-appointments">Open appointments</h2>
        {appointments.length === 0 ? (
          <p>No open appointments yet.</p>
        ) : (
          <table
            role="table"
            class="appointments"
            aria-labelledby="open-appointments"
          >
            <thead role="rowgroup">
              <tr role="row">
                {columns.map((column) => (
                  <th role="columnheader" scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {appointments.map((appointment) => (
                <AppointmentRow
                  appointment={appointment}
                  actions={staffActions(appointment, now())}
                />
              ))}
            </tbody>
          </table>
        )}

        <RecordTable
          name="Agents"
          columns={["Name", "Model", "Current status"]}
          rows={agents.map(({ name, model, status }) => [name, model, status])}
        />
        <RecordTable
          name="Ailments"
          columns={["Name", "Recommended therapies"]}
          rows={listAilments(db).map(({ id, name }) => [
            name,
            names(listTherapiesForAilment(db, id)),
          ])}
        />
        <RecordTable
          name="Therapies"
          columns={["Name", "Recommended for"]}
          rows={listTherapies(db).map(({ id, name }) => [
            name,
            names(listAilmentsForTherapy(db, id)),
          ])}
        />
      </Layout>,
      error ? 409 : 200,
    );
  }

  routes.get("/", (c) => dashboardPage(c));

  routes.post(
    "/appointments/:id{[0-9]+}/:action{confirm|complete|cancel}",
    (c) => {
      const id = Number(c.req.param("id"));
      const action = c.req.param("action") as Action;
      if (!findAppointment(db, id)) return c.notFound();

      if (!changeAppointment(db, id, action, staffActions, now())) {
        return dashboardPage(
          c,
          `Nothing was changed: “${actionNames[action]}” is not possible for this appointment now. The table shows the latest state.`,
        );
      }
      return c.redirect("/dashboard", 303);
    },
  );

  return routes;
}
