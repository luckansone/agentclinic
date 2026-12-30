# Tech

AgentClinic is one server-side TypeScript application. The server handles requests, reads the database and returns finished HTML pages. There is no separate frontend project.

## Stack

| Part | Choice | Why |
| --- | --- | --- |
| Runtime | Node.js 26 (LTS) | Supported until April 2029 |
| Language | TypeScript, strict, ES modules | Already set up |
| Web framework | Hono 5 with `@hono/node-server` | See below |
| Pages | Hono JSX, rendered on the server | Typed components without a browser framework |
| Styling | One hand-written CSS file using custom properties | No build step; modern browsers cover what we need |
| Database | SQLite through `better-sqlite3` | One file, no database server to run |
| Tests | Vitest | Already set up |
| Development | `tsx watch` | Already set up |

## Why Hono

- It is written in TypeScript, so routes, form input and pages are type-checked without extra packages.
- It renders JSX on the server itself, so it needs no separate template engine.
- It is widely used, which meets Mary's request for a popular stack.
- Tests can call the app directly, without starting a server.

Express is used even more, but it needs separate packages for types and templates. Next.js is popular too, but brings React and browser-side code that these pages do not need.

## Structure

This is the target. Folders appear when a phase first needs them.

```text
src/
  index.ts       starts the server
  app.tsx        creates the Hono app and connects the routes
  routes/        one file per area: agents, ailments, therapies, appointments, dashboard
  views/         layout and shared page components
  db/            connection, migrations, sample data and queries
public/          stylesheet and images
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
- **Pages are accessible:** semantic HTML, labelled fields, keyboard use and readable contrast.
- **New dependencies need a reason,** written down in this file.

## Access in the first version

A switch in the header chooses agent or staff, and which agent. The choice is kept in a cookie. This is a convenience, not security: anyone can choose any role. Real sign-in must come before the site goes online for real users.

## Changes needed to the current scaffold

These belong to phase 1 of the [roadmap](roadmap.md).

- Move from Node.js 20 to 26. Node.js 20 stopped receiving updates in April 2026, and Hono 5 needs 22.12 or later.
- Turn on JSX in `tsconfig.json`, using Hono's JSX runtime.
- Replace the placeholder startup message with the web server.
