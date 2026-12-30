# Working clinic: plan

How to build what is in the [requirements](requirements.md). Do the groups in order. Each one starts with failing Vitest tests and ends with `npm run validate` passing.

**Status:** groups 1 to 5 are built and checked. The project owner's checks, `/changelog` and the roadmap marks in group 6 are still to do.

**Before starting:** run `nvm use`, so that the work is done on Node.js 26.

## 1. Database

1. Write failing tests: migrations run once and in order, sample data is added only to an empty database, and data survives reopening the file.
2. Install `better-sqlite3` and its types.
3. Add `migrations/001-agents-and-ailments.sql` and `src/db/connection.ts`.
4. Turn the app into `createApp`, which receives the database and the clock, so that tests can use their own.
5. Open the database in `src/index.ts`, using `DATABASE_PATH` or `data/agentclinic.db`.

## 2. Agents and ailments

1. Write failing tests for `/agents`, an agent's page, an unknown agent and `/ailments`.
2. Mark the parent section in the navigation on pages below it.
3. Add the queries, routes and pages, and remove both placeholders.

## 3. Therapies

1. Write failing tests for `/therapies` and for the recommendations on `/ailments`.
2. Add `migrations/002-therapies.sql`, the queries, route and page. Remove the placeholder.

## 4. Booking

1. Write failing tests for opening hours, the database rules, each step of the form, wrong input, a taken time and cancelling.
2. Add `migrations/003-appointments.sql` with the rules for double bookings.
3. Add the opening hours, queries, booking pages, confirmation and cancelling.
4. Set Pico's form and secondary button colours, and add the pairs to the colour tests.

## 5. Staff dashboard

1. Write failing tests for the counts, the order of the table, and every allowed and refused change of status.
2. Add the dashboard. Remove the last placeholder and the code for placeholders.

## 6. Validate and finish

1. Work through [validation.md](validation.md).
2. Update `specs/tech.md` to match the code, and `README.md` with how to run the clinic.
3. The project owner does their checks and runs `/changelog`.
4. Mark phases 2 to 5 with ✅ in `specs/roadmap.md` last.
