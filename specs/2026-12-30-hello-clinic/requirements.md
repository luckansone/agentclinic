# Hello, clinic: requirements

Phase 1 of the [roadmap](../roadmap.md). See also the [plan](plan.md) and [validation](validation.md).

## Goal

Opening `/` in a browser shows a page with the clinic's name, served by Hono on Node.js 26. Every page shares one layout and stylesheet.

## Context

- Before this phase the project was only a scaffold: `src/index.ts` printed a startup message and exited. There was no web server.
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

### Main layout

- Every HTML page uses one layout made of a header, a main area and a footer.
- The header shows the clinic's name and links to `/`. The footer says that all data is made up.
- Every page links to one stylesheet, `/styles.css`, which sets the colours, type and spacing. The colours are placeholders until phase 2.
- Links show a visible outline when reached by keyboard, and text contrast is at least 4.5 to 1.

### Responsive design

- Both pages follow [Responsive design](../tech.md#responsive-design) and work from 320 px wide upward.
- Spacing and heading size grow with the screen, and content stops widening at 60rem. (Phase 2 [replaced this limit](../2026-12-30-shared-layout/requirements.md#decisions).)
- Long words and wide images never make the page scroll sideways.
- The header link is at least 44 px high.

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

- Navigation, and the clinic's final colours and type: phase 2.
- The home page's introduction: phase 6.
- The database: phase 2.
- Hosting, continuous integration and graceful shutdown: not planned yet.

## Decisions

| Decision | Reason |
| --- | --- |
| The displayed name is "AgentClinic" | It is the spelling used in the README and the mission. The package name stays `agentclinic`. |
| The page includes the mission line | The page says what the place is, without starting on the introduction. |
| The 404 page is part of this phase | tech.md asks every phase to test what happens when input is wrong. |
| The health check is included now | Chosen for this phase, although hosting is not planned yet. |
| The layout and stylesheet are included now | Requested after the first six task groups were finished. Phase 2 builds on them. |
| The stylesheet is a static file that pages link to | Node.js cannot import a CSS file as a bundler does, and the project has no bundler. Hono serves the file from `public/`. |
| The `public/` folder is found relative to the code | The stylesheet then loads whichever folder the server is started from. |
| A bad `PORT` stops startup | Falling back to 3000 would hide the mistake. |
| The stylesheet is phone first, with one breakpoint at 48rem | It is a product rule in tech.md, and two simple pages need no more than one. |
| Vitest tests are the main validation | They are repeatable, and `npm run validate` runs them with the typecheck and build. The browser is still used to check how pages look. |
| Node.js 26 is installed with nvm | The development machine had only versions 16 to 22. Version 26.15.1 was installed and used for validation. |

## Constraints

From [tech.md](../tech.md):

- Pages work without browser JavaScript, so this phase sends none.
- Pages use semantic HTML and set the page language.
- The only new runtime dependencies are `hono` and `@hono/node-server`, which tech.md already justifies.
