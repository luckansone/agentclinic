# MVP: plan

How to build what is in the [requirements](requirements.md). Do the groups in order. Each one starts with failing Vitest tests and ends with `npm run validate` passing.

**Status:** groups 1 to 7 are built. Group 8 waits for the project owner.

**Before starting:** run `nvm use`, so that the work is done on Node.js 26.

## 1. Errors and logging

1. Write failing tests: a failing database gives the 500 page without details, a damaged form gives 400, a form over 64 KB gives 413, and `/health` gives 503 when the database cannot be read.
2. Write failing tests for the log: one line per request, with no query or form contents.
3. Add the error page, the size limit and the logging in `src/app.tsx`. The log's output is passed in, so tests can read it.
4. Test the booking, cancelling and dashboard forms with missing, repeated, overlong and unexpected input. Fix what fails.

## 2. Past appointments

1. Write failing tests: only closed appointments, the latest first, at most 20, and no buttons.
2. Add the query and the table to the dashboard. It becomes cards on a phone, like the open appointments.

## 3. Staff edit records

1. Write failing tests for adding and editing each kind of record: saving, links between records, every wrong input, a name already in use, an unknown record and unsafe text.
2. Add a migration that makes names unique without regard to case.
3. Add the queries. A record and its links are saved together or not at all.
4. Add one shared form component, with a label, an optional message and the entered value for each field.
5. Add the pages under `/dashboard`, with "Add" and "Edit" links on the dashboard's tables.

## 4. Reset command

1. Write failing tests: changed data is replaced, a failure keeps the old data, and an open server sees the new data.
2. Add `src/reset.ts` and `npm run reset`. Describe it in `README.md`.

## 5. Home page

1. Write failing tests: the introduction, one main button to `/agents`, the links to ailments and therapies, and the first step on the agents page.
2. Write the copy in the clinic's voice, with plain words on the button and links.

## 6. Audits

1. Add `axe-core` and `npm run accessibility`. Break a page on purpose to prove that the scan notices.
2. Check every page as described in [validation.md](validation.md). Add a test for each problem where a test can show it, then fix it.

## 7. Independent review

1. Have separate reviewers go through the whole branch for code and tests, design and accessibility, and specs and product fit.
2. Reproduce each finding, fix the important ones, and record what is left for later.

Left for later, with the reason:

- Confirm, Complete and Cancel on the dashboard show no confirmation message: not asked for in the requirements.
- The dashboard does not show an agent's ailments or any descriptions, and the booking form does not describe therapies: useful, but new features.
- 300-character texts make tall rows on the dashboard: everything stays readable.
- The scan leaves out the page for a damaged form, which a browser cannot send. It shares its layout with the scanned page for a form that is too large.
- A request with a broken `Host` header is refused before it reaches the log: browsers do not send these.

## 8. Finish

1. Update `specs/tech.md`, `specs/roadmap.md` and `README.md`, including the three additions.
2. The project owner does their checks and runs `/changelog`.
3. Mark phases 6 and 7 with ✅ in `specs/roadmap.md` last.
