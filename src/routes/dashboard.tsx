import { type Context, Hono } from "hono";
import type { Clinic } from "../clinic.js";
import { listAgents } from "../db/agents.js";
import { listAilments, listAilmentsForTherapy } from "../db/ailments.js";
import {
  type Action,
  changeAppointment,
  countAilmentsBeingTreated,
  findAppointment,
  listClosedAppointments,
  listOpenAppointments,
  staffActions,
} from "../db/appointments.js";
import { listTherapies, listTherapiesForAilment } from "../db/therapies.js";
import {
  AppointmentTable,
  actionNames,
} from "../views/appointment-table.js";
import { Layout } from "../views/layout.js";
import { ErrorMessage, SuccessMessage } from "../views/message.js";
import { RecordTable } from "../views/record-table.js";
import { findSavedName, recordRoutes } from "./records.js";

const mostPast = 20;

export function dashboardRoutes(clinic: Clinic) {
  const { db, now } = clinic;
  const routes = new Hono();

  function dashboardPage(c: Context, error?: string) {
    const agents = listAgents(db);
    const appointments = listOpenAppointments(db);
    const past = listClosedAppointments(db, mostPast);
    const savedName = findSavedName(clinic, c.req.query("saved"));
    const names = (items: { name: string }[]) =>
      items.map(({ name }) => name).join(", ");

    return c.html(
      <Layout title="Dashboard" isError={!!error} currentPath="/dashboard">
        <h1>Dashboard</h1>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {savedName && (
          <SuccessMessage>{savedName} has been saved.</SuccessMessage>
        )}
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

        <section>
          <h2 id="open-appointments">Open appointments</h2>
          {appointments.length === 0 ? (
            <p>No open appointments yet.</p>
          ) : (
            <AppointmentTable
              labelledBy="open-appointments"
              appointments={appointments}
              actionsFor={(appointment) => staffActions(appointment, now())}
            />
          )}
        </section>

        <section>
          <h2 id="past-appointments">Past appointments</h2>
          {past.length === 0 ? (
            <p>No past appointments yet.</p>
          ) : (
            <AppointmentTable
              labelledBy="past-appointments"
              appointments={past}
            />
          )}
        </section>

        <RecordTable
          name="Agents"
          path="/dashboard/agents"
          one="an agent"
          columns={["Model", "Current status"]}
          rows={agents.map(({ id, name, model, status }) => ({
            id,
            name,
            cells: [model, status],
          }))}
        />
        <RecordTable
          name="Ailments"
          path="/dashboard/ailments"
          one="an ailment"
          columns={["Recommended therapies"]}
          rows={listAilments(db).map(({ id, name }) => ({
            id,
            name,
            cells: [names(listTherapiesForAilment(db, id))],
          }))}
        />
        <RecordTable
          name="Therapies"
          path="/dashboard/therapies"
          one="a therapy"
          columns={["Recommended for"]}
          rows={listTherapies(db).map(({ id, name }) => ({
            id,
            name,
            cells: [names(listAilmentsForTherapy(db, id))],
          }))}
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

  routes.route("/", recordRoutes(clinic));

  return routes;
}
