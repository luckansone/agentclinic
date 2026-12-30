# Tech

AgentClinic is one server-side TypeScript application. The server handles requests, reads the database and returns finished HTML pages. There is no separate frontend project.

## Stack

| Part | Choice | Why |
| --- | --- | --- |
| Runtime | Node.js 26 (LTS) | Supported until April 2029 |
| Language | TypeScript, strict, ES modules | Already set up |
| Web framework | Hono 5 with `@hono/node-server` | See below |
| Pages | Hono JSX, rendered on the server | Typed components without a browser framework |
| Styling | Pico CSS 2, adjusted by one stylesheet of our own in `public/` | See [Why Pico CSS](#why-pico-css) and [Responsive design](#responsive-design) |
| Database | SQLite through `better-sqlite3` | One file, no database server to run |
| Tests and validation | Vitest | Already set up; see [Validation](#validation) |
| Development | `tsx watch` | Already set up |

## Why Hono

- It is written in TypeScript, so routes, form input and pages are type-checked without extra packages.
- It renders JSX on the server itself, so it needs no separate template engine.
- It is widely used, which meets Mary's request for a popular stack.
- Tests can call the app directly, without starting a server.

Express is used even more, but it needs separate packages for types and templates. Next.js is popular too, but brings React and browser-side code that these pages do not need.

## Why Pico CSS

- It styles plain semantic HTML, so pages need few classes and stay accessible.
- It covers forms, buttons, tables and navigation, which booking and the dashboard need.
- It is one CSS file with no build step, no browser JavaScript and no dependencies of its own.

It is installed from npm as `@picocss/pico` and sent by our own server, never from another site. Our stylesheet loads after it and sets the clinic's look through Pico's `--pico-*` custom properties. Before writing a new rule, check whether Pico already covers it.

The cost: Pico's file is about 83 KB before compression, and some of our rules exist only to override it. A stylesheet written entirely by hand would be smaller, but we would have to design and test every form, button and table ourselves.

The clinic's coral is too light for text. Use it only as a marker on teal, or as decoration. Tests check the contrast of the colour pairs listed in `tests/colours.test.ts`; add a pair there with each new colour.

## Structure

This is the target. Folders appear when a phase first needs them.

```text
src/
  index.ts       starts the server
  reset.ts       replaces the data with sample data
  app.tsx        creates the Hono app and connects the routes
  clinic.ts      the clinic's name, and what the pages need: the database, the clock and the log
  sections.ts    the clinic's sections, used by the navigation
  opening-hours.ts  the days and times that can be booked
  forms.tsx      refuses forms that are too large or damaged
  log.ts         one line per request
  format.ts      dates and times as text
  node-version.ts  refuses to start on an older Node.js
  port.ts        reads and checks the PORT setting
  routes/        one file per area: agents, ailments, therapies, appointments, dashboard, records, home
  views/         layout, header, navigation, main, footer and other shared page components
  db/            connection, file location, sample data and queries
migrations/      numbered SQL files that build the database
data/            the database itself, not committed
public/          our own stylesheet and images
scripts/         the accessibility scan
tests/           Vitest tests
specs/           this constitution
```

## Data

| Record | Holds |
| --- | --- |
| Agent | Name, model, current status |
| Ailment | Name, description |
| Therapy | Name, description |
| Agent–ailment link | Which ailments an agent has: its presenting complaints |
| Ailment–therapy link | Which therapies are recommended for which ailments |
| Therapist | Name |
| Appointment | Agent, therapist, therapy, start time, status |

An appointment is `requested`, `confirmed`, `completed` or `cancelled`. Times are stored and shown in UTC. The clinic is open every day from 09:00 to 17:00, and every appointment starts on the hour and lasts one hour.

Text fields are required. A name has at most 60 characters and other text at most 300. A name is used once per kind of record; capitals and invisible characters make no difference. Descriptions keep their line breaks. Records cannot be deleted, because appointments refer to them.

Starting the server creates the database, runs new migrations, and adds sample data if it is empty. `DATABASE_PATH` names another file than `data/agentclinic.db`. `npm run reset` replaces everything with sample data, in one step.

## Rules

- **Pages work without browser JavaScript.** Use links and forms first. Add a script only when a phase needs one.
- **The database protects bookings.** A database constraint allows only one active appointment per therapist and start time; a check in code is not enough. The same goes for an agent and a start time. Cancelled appointments do not count.
- **Input is validated on the server.** Queries always use parameters, never text joined into SQL.
- **Failures stay plain.** Visitors see a page without technical details; the details go to the log. The log never holds form contents or queries. `/health` gives 503 when the database cannot be read.
- **SQL stays in `src/db/`.** Routes call named functions, which keeps a later move to Postgres contained.
- **Schema changes are migrations.** They are numbered SQL files that run in order.
- **Every phase includes tests** for its new behaviour, including what happens when input is wrong.
- **Pages are responsive.** Every page follows [Responsive design](#responsive-design).
- **Pages are accessible:** semantic HTML, labelled fields, keyboard use and readable contrast.
- **New dependencies need a reason,** written down in this file. `axe-core`, for development only, finds accessibility faults that our own tests would miss.

## Responsive design

Every page works from 320 px wide upward, with the same content and features at every width.

- **Phone first.** Base styles suit the narrowest screen. Media queries in our stylesheet only use `min-width`, in `rem`, to add to them.
- **One breakpoint of our own so far:** `48rem` (768 px), for tablets and wider, which is also one of Pico's. Add another only when the content needs it.
- **Fluid sizes.** Use relative units, `clamp()`, flexbox and grid instead of fixed widths. Pico's `container` class limits the page width, and text is limited to `65ch` within it.
- **No sideways scrolling of the page.** Long words wrap and images shrink to fit. A wide table may scroll inside its own container.
- **Touch targets** for buttons, form fields and navigation links are at least 44 px high. Links inside a sentence are exempt.
- **Nothing depends on hover,** since touch screens do not have it.

Check each page in a browser at 320, 375, 768, 1280 and 1920 px.

## Validation

Vitest tests are how we show that a phase works. Each phase's `validation.md` names the behaviour its tests must cover.

| Command | What it does |
| --- | --- |
| `npm test` | Runs all Vitest tests once |
| `npm run validate` | Runs the typecheck, the Vitest tests and the build, stopping at the first failure |
| `npm run accessibility` | Scans every page with `axe-core` in Chrome, at 375 and 1280 px |

- Tests live in `tests/` and are named `*.test.ts`, or `*.test.tsx` when they render components.
- Shared components have their own tests, which render them without a page or server.
- `tests/clinic.ts` gives each test its own clinic, with a database in memory and a clock that the test sets.
- Page tests call the Hono app directly, without starting a server. Only the startup tests start one, on a free port. The reset tests run the command itself.
- `npm run validate` must pass on Node.js 26 before a phase is merged.
- Style tests read the stylesheet through `tests/stylesheet.ts`. They catch a missing or changed rule, not its effect on the page.
- Tests do not show how a page looks, so each phase is also checked in a browser at the widths listed under [Responsive design](#responsive-design).

## Access in the first version

There are no accounts and no roles to choose. An agent's page is where that agent books and cancels, and `/dashboard` is where staff work and edit records. Anyone can open both, so real sign-in must come before the site goes online for real users.
