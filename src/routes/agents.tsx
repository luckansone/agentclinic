import { Hono } from "hono";
import type { Clinic } from "../clinic.js";
import { findAgent, listAgents } from "../db/agents.js";
import { listAilmentsOfAgent } from "../db/ailments.js";
import { listAppointmentsOfAgent } from "../db/appointments.js";
import { AgentNotFound } from "../views/agent-not-found.js";
import { StartTime, StatusName } from "../views/appointment.js";
import { Layout } from "../views/layout.js";
import { Links } from "../views/links.js";
import { appointmentRoutes } from "./appointments.js";

export function agentRoutes(clinic: Clinic) {
  const { db } = clinic;
  const routes = new Hono();

  routes.get("/", (c) => {
    const agents = listAgents(db);
    return c.html(
      <Layout title="Agents" currentPath={c.req.path}>
        <h1>Agents</h1>
        <p>
          {agents.length === 0
            ? "No agents yet."
            : "To book an appointment, first choose the agent it is for."}
        </p>
        <div class="cards">
          {agents.map(({ id, name, model, status }) => (
            <article>
              <h2>
                <a href={`/agents/${id}`}>{name}</a>
              </h2>
              <p>{model}</p>
              <p>Current status: {status}</p>
            </article>
          ))}
        </div>
      </Layout>,
    );
  });

  routes.get("/:id{[0-9]+}", (c) => {
    const agent = findAgent(db, Number(c.req.param("id")));
    if (!agent) return c.html(<AgentNotFound />, 404);
    const ailments = listAilmentsOfAgent(db, agent.id);
    const appointments = listAppointmentsOfAgent(db, agent.id);

    return c.html(
      <Layout title={agent.name} currentPath={c.req.path}>
        <h1>{agent.name}</h1>
        <dl>
          <dt>Model</dt>
          <dd>{agent.model}</dd>
          <dt>Current status</dt>
          <dd>{agent.status}</dd>
          <dt>Presenting complaints</dt>
          <dd>
            {ailments.length === 0 ? (
              "No complaints recorded."
            ) : (
              <Links page="/ailments" items={ailments} />
            )}
          </dd>
        </dl>
        <p>
          <a href={`/agents/${agent.id}/book`} role="button">
            Book an appointment
          </a>
        </p>
        <h2>Appointments</h2>
        {appointments.length === 0 ? (
          <p>No appointments yet.</p>
        ) : (
          <ul>
            {appointments.map(({ id, therapy, therapist, startsAt, status }) => (
              <li>
                <a href={`/agents/${agent.id}/appointments/${id}`}>
                  <StartTime startsAt={startsAt} />
                </a>
                : {therapy} with {therapist}. <StatusName status={status} />.
              </li>
            ))}
          </ul>
        )}
      </Layout>,
    );
  });

  routes.route("/:id{[0-9]+}", appointmentRoutes(clinic));

  return routes;
}
