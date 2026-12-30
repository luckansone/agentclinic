# Hello, clinic: validation

How to know that phase 1 meets its [requirements](requirements.md) and can be merged into `main`. Every box must be ticked.

## 1. Automated checks

Run these on Node.js 26, starting from a clean install.

- [ ] `node --version` starts with `v26`.
- [ ] `npm ci` finishes without errors.
- [ ] `npm test` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm run build` passes.

The tests cover:

- [ ] `/`: status 200, the name and the mission line.
- [ ] An unknown address: status 404, "Page not found" and a link to `/`.
- [ ] `/health`: status 200 and the text `OK`.
- [ ] The port: the default, accepted values and refused values.

## 2. The built server

Run these after `npm run build`.

| Done | Command | Expected result |
| --- | --- | --- |
| [ ] | `npm start` | Prints the local address, on port 3000, and keeps running |
| [ ] | `curl -i localhost:3000/health` | Status 200 and `OK` |
| [ ] | `curl -i localhost:3000/nope` | Status 404 and an HTML page |
| [ ] | `PORT=8080 npm start` | Listens on port 8080 |
| [ ] | `PORT=abc npm start` | Prints a message naming `PORT` and `abc`, then exits with a non-zero code |

- [ ] `npm run dev` also starts the server, and saving a source file restarts it.

## 3. In the browser

- [ ] `http://localhost:3000/` shows "AgentClinic" as the heading and in the tab, with the mission line below.
- [ ] `http://localhost:3000/nope` shows "Page not found", and its link leads back to the home page.
- [ ] Both pages are readable at phone width without zooming or sideways scrolling.
- [ ] The browser console shows no errors from the page. A missing `favicon.ico` is acceptable in this phase.

The pages will look plain. That is expected, since styling is phase 2.

## 4. Ready to merge

- [ ] Nothing listed as out of scope has been added.
- [ ] The only new runtime dependencies are `hono` and `@hono/node-server`.
- [ ] `specs/tech.md` matches the code, and phase 1 is ticked in `specs/roadmap.md`.
- [ ] Everything is committed on `phase-1-hello-clinic`, and the branch merges into `main` without conflicts.
