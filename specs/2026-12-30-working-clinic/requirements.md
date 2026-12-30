# Working clinic: requirements

Phase 2, part 2, and phases 3 to 5 of the [roadmap](../roadmap.md), built as one. See also the [plan](plan.md) and [validation](validation.md).

## Goal

An agent can go from the home page to a booked appointment, and staff can manage every open appointment on a dashboard, on a phone, a tablet and a desktop.

## Context

- The [shared layout](../2026-12-30-shared-layout/requirements.md) gave every section a placeholder page. This work replaces all four.
- Its [notes for later phases](../2026-12-30-shared-layout/requirements.md#for-later-phases) apply here: form colours, and the navigation on pages below a section.
- [mission.md](../mission.md) asks for real features with humour in the content only. Buttons, forms and error messages stay plain.
- [tech.md](../tech.md) chooses SQLite through `better-sqlite3`, numbered SQL migrations, and pages without browser JavaScript.

## In scope

### Database

- Starting the server creates the database if it is missing, runs new migrations in order, and adds sample data only when the database is empty.
- The file is `data/agentclinic.db` in the project, and is not committed. `DATABASE_PATH` can name another file.
- On a Node.js version older than 26 the server stops with a plain message, because the database would otherwise crash without one.
- Restarting keeps all bookings. Deleting the `data` folder while the server is stopped starts again from the sample data.

### Agents and ailments

- `/agents` lists the agents with their model and current status, linking to each agent's page.
- `/agents/1` shows one agent: name, model, current status, presenting complaints and appointments, with a link to book.
- `/ailments` lists the ailments with a description and the therapies recommended for each.
- An unknown agent gets a "not found" page with status 404 that links back to the list.
- On an agent's pages, "Agents" is marked in the navigation with `aria-current="true"`, because the link is not that exact page.

### Therapies

- `/therapies` lists the therapies with a description and the ailments each is recommended for, and says how to book.

### Booking

- From an agent's page, a form asks for a therapy, a therapist and a day. Therapies recommended for that agent's complaints come first.
- The next step offers only the free times that day, and books the chosen one.
- The clinic is open every day from 09:00 to 17:00 UTC. Appointments start on the hour and last one hour. They can be booked for the rest of today and the six days after.
- A new appointment is `requested`. A confirmation page shows the agent, therapy, therapist, time and status.
- Missing or wrong input gives status 400, and a time that has just been taken gives status 409. Both show the form again with a plain message and keep the other choices.
- An agent can cancel its own appointment until it starts. The time can then be booked again.

### Staff dashboard

- `/dashboard` shows three counts: agents, open appointments, and the different ailments of agents who have an open appointment.
- A table lists every open appointment in time order. Open means `requested` or `confirmed`, including those whose time has passed.
- Staff can confirm a requested appointment, complete a confirmed one once it has started, and cancel any open one. Each change is refused with status 409 if the appointment has changed in the meantime.
- Agents, ailments and therapies are shown in tables that cannot be edited.

## Out of scope

- Adding or editing agents, ailments, therapies and therapists.
- Therapist profiles, moving an appointment to another time, and therapies of different lengths.
- The home page's introduction (phase 6), and the 500 page and logging (phase 7).
- Accounts and permissions. Anyone can open every page.

## Decisions

| Decision | Reason |
| --- | --- |
| Four roadmap steps are built as one | Chosen by the project owner. Phases 3 to 5 need the database, agents and ailments from phase 2, part 2. |
| Appointments start on the hour and last one hour | Bookings can never overlap, so one simple database rule is enough. Therapies need no duration. |
| The database refuses a second active booking for a therapist and time | A check in code alone could let two requests through at once. |
| The same rule applies to an agent and a time | An agent cannot be in two places at once either. |
| Times are shown in UTC, and say so | Pages have no script to find the visitor's time zone, and agents have none. |
| Booking takes two steps | A single list of every therapist, day and hour would be far too long, and free times cannot update without a script. |
| Staff can complete an appointment only after it starts | Otherwise the record would say something that has not happened. |
| Staff can change appointments only | Chosen by the project owner. |
| Appointments stack as cards on a phone | A sideways scrolling table would hide the buttons. |

## Constraints

- `better-sqlite3` is the only new runtime dependency, with `@types/better-sqlite3` for development. `tech.md` already gives the reason.
- No browser JavaScript, and every page follows [Responsive design](../tech.md#responsive-design).
- SQL stays in `src/db/` and always uses parameters.
