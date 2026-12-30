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
