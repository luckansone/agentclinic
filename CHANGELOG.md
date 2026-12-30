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
