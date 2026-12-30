# Changelog

## 2026-12-30

- Set up the TypeScript project, with Vitest for tests.
- Add the project specs: mission, tech choices, roadmap and stakeholder input.
- Add a web server built with Hono, and require Node.js 26.
- Add a home page at `/` that shows the clinic's name and mission line.
- Add a "Page not found" page for unknown addresses, and a health check at `/health`.
- Add a `PORT` setting. The server uses port 3000 by default and refuses to start if the value is invalid.
- Add a shared layout with a header, main area and footer, and one stylesheet for every page.
- Make the pages responsive, from small phones to wide desktops, and make this a rule for all future pages.
- Add `npm run validate`, which runs the typecheck, tests and build, and require it to pass before merging.
- Add tests for server startup and the layout components.
- Add the spec for phase 1, "Hello, clinic", and mark the phase as done.
- Change the roadmap to five phases by combining agents, ailments and therapies, booking and the staff dashboard into one.
- Add navigation to every page, with links to Home, Agents, Ailments, Therapies and Dashboard. The current page is marked, and the links wrap on a phone.
- Add placeholder pages for the four sections, which say what each one will offer.
- Give the site the clinic's own look, with teal, coral and warm off-white colours and serif headings, built on Pico CSS.
- Add a "Skip to content" link and clear focus outlines for keyboard users.
- Limit the length of text lines on wide screens, and print pages without the navigation.
- Add the clinic's name to page titles, such as "Agents – AgentClinic".
- Redirect addresses with a trailing slash, such as `/agents/`, to the same address without it.
- Let browsers keep the stylesheets and download them again only when they have changed.
- Add tests for the navigation, the placeholder pages, colour contrast and the main style rules.
- Add the spec for the shared layout, which is now part 1 of phase 2.
- Change the roadmap to seven phases, with agents and ailments next, followed by therapies, booking and the staff dashboard.
- Change the booking plan: agents book a therapist at a set time from their own page, and there is no staff or agent switch.
- Add a database that keeps the clinic's data between restarts. The first start creates it and fills it with sample data.
- Replace the placeholder pages: `/agents`, `/ailments` and `/therapies` list real records that link to each other, and each agent has its own page.
- Add booking from an agent's page: choose a therapy, therapist and day, then one of the free times. The clinic is open every day from 09:00 to 17:00 UTC.
- Prevent double bookings, even when two requests arrive at the same moment.
- Let agents cancel an appointment until it starts, which frees the time again.
- Add a staff dashboard at `/dashboard` with counts and every open appointment, where staff confirm, complete or cancel each one.
- Mark the section in the navigation on the pages below it, such as an agent's page.
- Stop with a clear message when the server is started on a Node.js version older than 26.
- Add tests for the database, opening hours, booking, cancelling and the dashboard.
- Add the spec for the working clinic, which covers the rest of phase 2 and phases 3 to 5, and explain in the README how to run the project.
