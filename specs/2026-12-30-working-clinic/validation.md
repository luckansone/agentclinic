# Working clinic: validation

How to know that this work meets its [requirements](requirements.md) and can be merged into `main`. Every box must be ticked.

## 1. Automated checks

Run these on Node.js 26, starting from a clean install with `npm ci`.

- [x] `npm run validate` passes.

The Vitest tests cover:

- [x] The database: migrations, sample data added once, and bookings kept after a restart.
- [x] Agents, ailments and therapies: their lists and links, and an unknown agent.
- [x] The navigation: the parent section is marked on pages below it.
- [x] Opening hours: first and last time, the rest of today, and the last bookable day.
- [x] Booking: each step, wrong or missing input, and the confirmation page.
- [x] Double booking: two requests for the same therapist and time are sent at once, and exactly one succeeds. The database refuses the second even without the app's own checks.
- [x] Cancelling: the time opens again, and started or closed appointments are refused.
- [x] The dashboard: counts, order, and every allowed and refused change of status.
- [x] Unsafe text in stored data is escaped.
- [x] The colours of form fields and buttons.

## 2. In the browser

Check the list pages, an agent's page, both booking steps, the confirmation and the dashboard, using the built server.

Last checked on 2026-12-30 in headless Chrome 159, with a temporary database.

- [x] Each page fits at 320, 375, 768, 1280 and 1920 px, without sideways scrolling of the page.
- [x] Buttons, fields and time choices are at least 44 px high.
- [x] The full journey works on a phone and a desktop width: home page, agent, therapy, time, confirmation. Then, as staff: confirm, complete and cancel.
- [x] The journey can be finished with only a keyboard, and focus is always visible.
- [x] The browser console shows no errors, apart from a missing `favicon.ico`.

## 3. Checks by the project owner

- [x] **Look:** screenshots of the new pages, on a phone and a desktop, are approved.
- [x] **Safari:** a booking works from start to finish.
- [x] **Real phone:** a booking works from start to finish.

## 4. Ready to merge

- [x] Nothing listed as out of scope has been added, and `better-sqlite3` is the only new runtime dependency.
- [x] `specs/tech.md` and `README.md` match the code.
- [x] `phase-2-shared-layout` has passed its own [validation](../2026-12-30-shared-layout/validation.md), since this branch builds on it.
- [x] `CHANGELOG.md` includes this work.
- [x] Everything is committed, and the branch merges into `main` without conflicts.
- [x] Last of all, phases 2 to 5 are marked ✅ in `specs/roadmap.md`.
