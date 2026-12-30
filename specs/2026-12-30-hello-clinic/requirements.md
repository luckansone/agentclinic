# Hello, clinic: requirements

Phase 1 of the [roadmap](../roadmap.md). See also the [plan](plan.md) and [validation](validation.md).

## Goal

Opening `/` in a browser shows a page with the clinic's name, served by Hono on Node.js 26.

## Context

- The project is a scaffold today: `src/index.ts` prints a startup message and exits. There is no web server.
- [tech.md](../tech.md) chooses Node.js 26, Hono 5, `@hono/node-server` and Hono JSX. This phase puts them in place, and every later phase builds on them.
- [mission.md](../mission.md) says humour lives in the content, while errors stay plain. The home page may smile; the 404 page does not.

## In scope

### Home page, `GET /`

- Returns status 200 and a complete HTML page.
- The page title and the only `h1` are "AgentClinic".
- Below the name is one line from the mission: "A place where AI agents get relief from their humans."

### Page not found

- Any unknown address returns status 404 and a complete HTML page.
- The page title and `h1` are "Page not found", with a link back to `/`.

### Health check, `GET /health`

- Returns status 200 and the plain text `OK`.
- It only shows that the server is answering. There is no database to check yet.

### Port

- The server listens on port 3000 when `PORT` is not set.
- When `PORT` is set, it must be a whole number from 1 to 65535.
- Any other value, including an empty one, stops startup with a non-zero exit code and a message that names `PORT` and the value received.
- Once listening, the server prints its local address.

### Node.js 26

- `.nvmrc` selects Node.js 26, and `package.json` requires it.
- `@types/node` moves to version 26 to match.

## Out of scope

- Styling, shared header, navigation and footer: phase 2.
- The full home page copy: phase 3.
- The database: phase 4.
- Hosting, continuous integration and graceful shutdown: not planned yet.

## Decisions

| Decision | Reason |
| --- | --- |
| The displayed name is "AgentClinic" | It is the spelling used in the README and the mission. The package name stays `agentclinic`. |
| The page includes the mission line | The page says what the place is, without starting on phase 3's copy. |
| The 404 page is part of this phase | tech.md asks every phase to test what happens when input is wrong. |
| The health check is included now | Chosen for this phase, although hosting is not planned yet. |
| A bad `PORT` stops startup | Falling back to 3000 would hide the mistake. |
| The project owner installs Node.js 26 | Only versions 16 to 22 were installed on the development machine when this was written. |

## Constraints

From [tech.md](../tech.md):

- Pages work without browser JavaScript, so this phase sends none.
- Pages use semantic HTML and set the page language.
- The only new runtime dependencies are `hono` and `@hono/node-server`, which tech.md already justifies.
