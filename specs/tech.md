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

The clinic's coral is too light for text. Use it only as a marker on teal, or as decoration. A test checks the contrast of every text colour.

## Structure

This is the target. Folders appear when a phase first needs them.

```text
src/
  index.ts       starts the server
  app.tsx        creates the Hono app and connects the routes
  clinic.ts      the clinic's name, shared by all pages
  sections.ts    the clinic's sections, used by the navigation and their pages
  port.ts        reads and checks the PORT setting
  routes/        one file per area: agents, ailments, therapies, appointments, dashboard
  views/         layout, header, navigation, main, footer and other shared page components
  db/            connection, migrations, sample data and queries
public/          our own stylesheet and images
tests/           Vitest tests
specs/           this constitution
```

## Data

| Record | Holds |
| --- | --- |
| Agent | Name, model, short bio |
| Ailment | Name, description |
| Therapy | Name, description, duration |
| Ailment–therapy link | Which therapies treat which ailments |
| Slot | Therapy, start time |
| Appointment | Agent, ailment, slot, status |

An appointment is `requested`, `confirmed`, `completed` or `cancelled`. Times are stored in UTC.

## Rules

- **Pages work without browser JavaScript.** Use links and forms first. Add a script only when a phase needs one.
- **The database protects bookings.** A database constraint allows only one active appointment per slot; a check in code is not enough.
- **Input is validated on the server.** Queries always use parameters, never text joined into SQL.
- **SQL stays in `src/db/`.** Routes call named functions, which keeps a later move to Postgres contained.
- **Schema changes are migrations.** They are numbered SQL files that run in order.
- **Every phase includes tests** for its new behaviour, including what happens when input is wrong.
- **Pages are responsive.** Every page follows [Responsive design](#responsive-design).
- **Pages are accessible:** semantic HTML, labelled fields, keyboard use and readable contrast.
- **New dependencies need a reason,** written down in this file.

## Responsive design

Every page works from 320 px wide upward, with the same content and features at every width.

- **Phone first.** Base styles suit the narrowest screen. Media queries in our stylesheet only use `min-width`, in `rem`, to add to them.
- **One breakpoint of our own so far:** `48rem` (768 px), for tablets and wider, which is also one of Pico's. Add another only when the content needs it.
- **Fluid sizes.** Use relative units, `clamp()`, flexbox and grid instead of fixed widths. Pico's `container` class limits the page width.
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

- Tests live in `tests/` and are named `*.test.ts`, or `*.test.tsx` when they render components.
- Shared components have their own tests, which render them without a page or server.
- Page tests call the Hono app directly, without starting a server. Only the startup tests start one, on a free port.
- `npm run validate` must pass on Node.js 26 before a phase is merged.
- Tests do not show how a page looks, so each phase is also checked in a browser at the widths listed under [Responsive design](#responsive-design).

## Access in the first version

A switch in the header chooses agent or staff, and which agent. The choice is kept in a cookie. This is a convenience, not security: anyone can choose any role. Real sign-in must come before the site goes online for real users.
