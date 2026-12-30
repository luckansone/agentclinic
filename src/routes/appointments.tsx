import { type Context, Hono } from "hono";
import type { Clinic } from "../clinic.js";
import { type Agent, findAgent } from "../db/agents.js";
import { listAilmentsOfAgent } from "../db/ailments.js";
import {
  type Appointment,
  agentActions,
  bookAppointment,
  changeAppointment,
  findAppointment,
  listTakenTimes,
  listTherapists,
} from "../db/appointments.js";
import { listTherapies, listTherapiesForAilment } from "../db/therapies.js";
import { bookableDays, bookableTimes } from "../opening-hours.js";
import { AgentNotFound } from "../views/agent-not-found.js";
import { StartTime, StatusName } from "../views/appointment.js";
import {
  type ChoiceErrors,
  type Choices,
  ChoicesPage,
  TimesPage,
} from "../views/booking-form.js";
import { Layout } from "../views/layout.js";
import { ErrorMessage } from "../views/message.js";

/** Text from a form or an address. Files and repeated fields do not count. */
type Fields = Record<string, unknown>;

/** Booking and cancelling, on the pages below an agent's own. */
export function appointmentRoutes({ db, now }: Clinic) {
  const routes = new Hono();

  const agentOf = (c: Context) => findAgent(db, Number(c.req.param("id")));

  function readChoices(fields: Fields) {
    const byId = <Item extends { id: number }>(items: Item[], value: unknown) =>
      items.find(({ id }) => String(id) === value);
    const chosen: Choices = {
      therapy: byId(listTherapies(db), fields.therapy),
      therapist: byId(listTherapists(db), fields.therapist),
      day: bookableDays(now()).find((day) => day === fields.day),
    };
    const { therapy, therapist, day } = chosen;
    if (therapy && therapist && day) {
      return { chosen, complete: { therapy, therapist, day } };
    }
    const errors: ChoiceErrors = {};
    if (!therapy) errors.therapy = "Choose a therapy.";
    if (!therapist) errors.therapist = "Choose a therapist.";
    if (!day) errors.day = "Choose a day from the list.";
    return { chosen, errors };
  }

  function choicesPage(
    c: Context,
    agent: Agent,
    chosen: Choices,
    errors?: ChoiceErrors,
  ) {
    const recommendedIds = new Set(
      listAilmentsOfAgent(db, agent.id)
        .flatMap(({ id }) => listTherapiesForAilment(db, id))
        .map(({ id }) => id),
    );
    const therapies = listTherapies(db);
    return c.html(
      <ChoicesPage
        agent={agent}
        currentPath={c.req.path}
        recommended={therapies.filter(({ id }) => recommendedIds.has(id))}
        others={therapies.filter(({ id }) => !recommendedIds.has(id))}
        therapists={listTherapists(db)}
        days={bookableDays(now())}
        chosen={chosen}
        errors={errors}
      />,
      errors ? 400 : 200,
    );
  }

  function timesPage(
    c: Context,
    agent: Agent,
    chosen: Required<Choices>,
    problem?: { status: 400 | 409; error: string },
  ) {
    const taken = listTakenTimes(db, chosen.therapist.id, agent.id);
    const times = bookableTimes(chosen.day, now()).filter(
      (time) => !taken.includes(time),
    );
    return c.html(
      <TimesPage
        agent={agent}
        currentPath={c.req.path}
        chosen={chosen}
        times={times}
        error={problem?.error}
      />,
      problem?.status ?? 200,
    );
  }

  routes.get("/book", (c) => {
    const agent = agentOf(c);
    if (!agent) return c.html(<AgentNotFound />, 404);

    const fields = c.req.query();
    if (Object.keys(fields).length === 0) return choicesPage(c, agent, {});

    const { chosen, complete, errors } = readChoices(fields);
    if (!complete) return choicesPage(c, agent, chosen, errors);
    if (fields.change) return choicesPage(c, agent, chosen);
    return timesPage(c, agent, complete);
  });

  routes.post("/book", async (c) => {
    const agent = agentOf(c);
    if (!agent) return c.html(<AgentNotFound />, 404);

    const fields = await c.req.parseBody();
    const { chosen, complete, errors } = readChoices(fields);
    if (!complete) return choicesPage(c, agent, chosen, errors);

    const startsAt = bookableTimes(complete.day, now()).find(
      (time) => time === fields.time,
    );
    if (!startsAt) {
      return timesPage(c, agent, complete, {
        status: 400,
        error: "Choose one of the free times.",
      });
    }

    const id = bookAppointment(db, {
      agentId: agent.id,
      therapistId: complete.therapist.id,
      therapyId: complete.therapy.id,
      startsAt,
    });
    if (id === undefined) {
      return timesPage(c, agent, complete, {
        status: 409,
        error: "That time has just been taken. Choose another one.",
      });
    }
    return c.redirect(`/agents/${agent.id}/appointments/${id}`, 303);
  });

  /** The appointment in the address, if it belongs to the agent there. */
  function appointmentOf(c: Context): Appointment | undefined {
    const found = findAppointment(db, Number(c.req.param("appointment")));
    return found?.agentId === Number(c.req.param("id")) ? found : undefined;
  }

  function appointmentPage(
    c: Context,
    appointment: Appointment,
    error?: string,
  ) {
    const { id, agentId, agent, therapy, therapist, startsAt, status } =
      appointment;
    const title = `Appointment ${status}`;
    return c.html(
      <Layout title={title} isError={!!error} currentPath={c.req.path}>
        <h1>{title}</h1>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {status === "requested" && <p>Staff will confirm this appointment.</p>}
        <dl>
          <dt>Agent</dt>
          <dd>{agent}</dd>
          <dt>Therapy</dt>
          <dd>{therapy}</dd>
          <dt>Therapist</dt>
          <dd>{therapist}</dd>
          <dt>Time</dt>
          <dd>
            <StartTime startsAt={startsAt} />
          </dd>
          <dt>Status</dt>
          <dd>
            <StatusName status={status} />
          </dd>
        </dl>
        {agentActions(appointment, now()).includes("cancel") && (
          <form
            method="post"
            action={`/agents/${agentId}/appointments/${id}/cancel`}
          >
            <button type="submit" class="secondary outline">
              Cancel appointment
            </button>
          </form>
        )}
        <p>
          <a href={`/agents/${agentId}`}>Back to {agent}</a>
        </p>
      </Layout>,
      error ? 409 : 200,
    );
  }

  routes.get("/appointments/:appointment{[0-9]+}", (c) => {
    const appointment = appointmentOf(c);
    return appointment ? appointmentPage(c, appointment) : c.notFound();
  });

  routes.post("/appointments/:appointment{[0-9]+}/cancel", (c) => {
    const appointment = appointmentOf(c);
    if (!appointment) return c.notFound();

    const { id, agentId } = appointment;
    if (!changeAppointment(db, id, "cancel", agentActions, now())) {
      return appointmentPage(
        c,
        appointmentOf(c) ?? appointment,
        "This appointment can no longer be cancelled.",
      );
    }
    return c.redirect(`/agents/${agentId}/appointments/${id}`, 303);
  });

  return routes;
}
