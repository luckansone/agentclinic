# Roadmap

Phases are intentionally focused — each one is a shippable slice of work, independently reviewable and testable. Do them in order, one at a time.

A phase, or a part of one, is done when:

- its result works in the browser at every width in [Responsive design](tech.md#responsive-design);
- its behaviour is covered by Vitest tests, and `npm run validate` passes;
- every box in its `validation.md` is ticked, and it is committed.

Mark it ✅ here last. See [Validation](tech.md#validation).

---

## Phase 1 — Hello Hono ✅

- Install and configure Hono with `tsx` dev server
- Single `/` route showing the clinic's name and mission line
- Confirm TypeScript types work end-to-end

## Phase 2 — Agents & Ailments ✅

Built and merged in two parts.

### Part 1: Shared layout ✅

- Server-side JSX layout component (header, nav, main, footer)
- Basic CSS (custom properties, reset, typography)
- All routes render inside the shared layout
- Placeholder pages for the sections that are not built yet

### Part 2: Agents and ailments ✅

Built together with phases 3 to 5: see the [working clinic](2026-12-30-working-clinic/requirements.md).

- SQLite database + first migration (`agents` table)
- Seed a handful of fictional agents
- `/agents` page listing all agents
- `/agents/:id` page showing a single agent's profile (name, model type, current status, presenting complaints)
- `ailments` table + seed data (e.g., "context-window claustrophobia", "prompt fatigue")
- `/ailments` list page
- Link agents to one or more ailments
- Replace the `/agents` and `/ailments` placeholders

## Phase 3 — Therapies Catalog ✅

- `therapies` table + seed data
- `/therapies` list page
- Map ailments → recommended therapies
- Replace the `/therapies` placeholder

## Phase 4 — Appointment Booking ✅

- `therapists` table with names only + seed data
- `appointments` table (agent, therapist, therapy, datetime, status)
- The database refuses a second active appointment for the same therapist and time
- Form to book an appointment from an agent's detail page
- Basic validation and confirmation page
- An agent's detail page lists its appointments, and an upcoming one can be cancelled

## Phase 5 — Staff Dashboard ✅

- `/dashboard` with summary counts: agents, open appointments, ailments in-flight
- Table of upcoming appointments, where staff confirm, complete or cancel each one
- Simple table views for staff to manage records
- Replace the `/dashboard` placeholder
- Mary's dashboard is now real

## Phase 6 — Polish & Accessibility ✅

Built together with phase 7, record editing, past appointments and a reset command: see the [MVP](2026-12-30-mvp/requirements.md).

- Responsive layout audit across all pages (mobile-first foundation established in Phase 1; Phase 6 ensures every new page and component follows the pattern)
- Semantic HTML audit
- Keyboard navigation and focus styles audit
- A short introduction on the home page, leading visitors to the agents, ailments and therapies

## Phase 7 — Hardening ✅

- Error page for 500 (the 404 page was built in Phase 1)
- Audit of input validation on all forms (each form is validated in the phase that builds it)
- Basic logging middleware

---

Later phases (not yet planned): auth, email notifications, therapist profiles, reporting.
