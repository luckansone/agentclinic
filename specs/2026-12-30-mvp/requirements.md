# MVP: requirements

Phases 6 and 7 of the [roadmap](../roadmap.md), built as one, with three additions chosen by the project owner. See also the [plan](plan.md) and [validation](validation.md).

## Goal

The first version is complete: a first-time visitor can book from the home page without help, staff can run the clinic and its records, and nothing a visitor does leads to a bare error.

## Context

- Phases 1 to 5 are merged. They meet most of the success list in [mission.md](../mission.md). "From the home page to a booked appointment without help" is not met yet: the home page has only a name and one line, and nothing on it leads to booking.
- When something fails, visitors see the plain text "Internal Server Error". A damaged form causes the same, although it is not the server's fault. The health check says `OK` even when the database cannot be read.
- Staff can change appointments but not records. The [working clinic](../2026-12-30-working-clinic/requirements.md) left that out on purpose.
- [tech.md](../tech.md) sets the rules: no browser JavaScript, responsive and accessible pages, input validated on the server, and SQL only in `src/db/`.

## In scope

### Errors and logging

- An unexpected failure shows a "Something went wrong" page with status 500, the normal layout and a link home. It never shows technical details, and it works when the database does not.
- A form that cannot be read gives status 400, and a form larger than 64 KB gives status 413. Both show a plain page.
- `/health` returns `OK` only when the database can be read, and status 503 otherwise.
- The server logs one line per request: method, path, status and duration. Unexpected failures are also logged with their details.
- Logs never contain form contents or the part of an address after `?`.
- Every existing form is checked again for missing, repeated, overlong and unexpected input.

### Past appointments

- Below the open appointments, the dashboard lists closed ones: `completed` or `cancelled`, up to 20, with no buttons. They are sorted by appointment time, the latest first, so a cancelled future appointment comes before older ones.

### Staff edit records

- From the dashboard, staff can add and edit agents, ailments and therapies.
- An agent has a name, model, current status and any number of ailments. An ailment has a name, description and any number of recommended therapies. A therapy has a name and description.
- Every text field is required, without counting spaces at either end. Names have at most 60 characters, and other text at most 300. A name can be used only once per kind of record, ignoring upper and lower case in any alphabet, and invisible characters.
- Wrong input gives status 400, or 409 when the name is in use, and shows the form again, with everything the person entered and a message at each wrong field.
- After saving, staff return to the dashboard, which confirms what was saved.
- On these pages "Dashboard" is marked in the navigation.

### Reset command

- `npm run reset` replaces everything in the database with fresh sample data, and says which file it changed. It also works while the server is running.
- If it fails, the old data stays.

### Home page

- A short introduction in the clinic's voice, then one main button, "Book an appointment", which leads to the list of agents.
- Below it, links to ailments and therapies, each with one sentence. The dashboard stays in the navigation.
- The agents page says that choosing an agent is the first step of booking.

### Audits

- Every page is checked for responsive layout, semantic HTML, keyboard use and focus, and problems found are fixed.
- `npm run accessibility` scans every page with `axe-core` in Chrome, at a phone and a desktop width, and fails if it finds an error.

## Out of scope

- Deleting records, and editing therapists or opening hours.
- Accounts and permissions. Anyone can still edit everything, so this version must not go online for real users.
- Moving an appointment, notifications, reporting, therapist profiles and an API.
- Hosting.

## Decisions

| Decision | Reason |
| --- | --- |
| The MVP is phases 6 and 7 plus a reset command, record editing and past appointments | Chosen by the project owner. Each addition is its own task group, so it can be dropped without touching the rest. |
| The home page leads to booking, with one main button | Chosen by the project owner. It is the mission's first measure of success. |
| Hardening comes first and the audits last | Chosen by the project owner. New forms then use the error handling from the start, and the audits cover finished pages. |
| Records cannot be deleted | Appointments refer to them, and history would be lost. |
| Names are unique without regard to case | "Patch" and "patch" in one list would confuse whoever is booking. |
| The reset replaces data in one step instead of deleting the file | It works while the server runs, and a failure cannot leave a half-empty clinic. |
| The reset asks for no confirmation | It is a separate command with one purpose, and all data is made up. |
| The accessibility scan runs in real Chrome | Contrast and visibility cannot be judged without drawing the page. Chrome is already on the machine, so `axe-core` is the only new package. |
| Logs leave out form contents and queries | They are not needed to find a fault, and it is a good habit before real data arrives. |

## Constraints

- No new runtime dependency. `axe-core` is the only new development dependency.
- No browser JavaScript on any page. The scan adds `axe-core` only to the pages it tests.
- Existing data survives: schema changes are new numbered migrations.
