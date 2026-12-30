# Hello, clinic: validation

How to know that phase 1 meets its [requirements](requirements.md) and can be merged into `main`. Every box must be ticked.

## 1. Automated checks

Run these on Node.js 26, starting from a clean install.

- [x] `node --version` starts with `v26`.
- [x] `npm ci` finishes without errors.
- [x] `npm test` passes.
- [x] `npm run typecheck` passes.
- [x] `npm run build` passes.

The tests cover:

- [x] `/`: status 200, the name and the mission line.
- [x] An unknown address: status 404, "Page not found" and a link to `/`.
- [x] `/health`: status 200 and the text `OK`.
- [x] The port: the default, accepted values and refused values.

## 2. The built server

Run these after `npm run build`.

| Done | Command | Expected result |
| --- | --- | --- |
| [x] | `npm start` | Prints the local address, on port 3000, and keeps running |
| [x] | `curl -i localhost:3000/health` | Status 200 and `OK` |
| [x] | `curl -i localhost:3000/nope` | Status 404 and an HTML page |
| [x] | `PORT=8080 npm start` | Listens on port 8080 |
| [x] | `PORT=abc npm start` | Prints a message naming `PORT` and `abc`, then exits with a non-zero code |

- [x] `npm run dev` also starts the server, and saving a source file restarts it.

## 3. In the browser

- [x] `http://localhost:3000/` shows "AgentClinic" as the heading and in the tab, with the mission line below.
- [x] `http://localhost:3000/nope` shows "Page not found", and its link leads back to the home page.
- [x] Both pages are readable at phone width without zooming or sideways scrolling.
- [x] The browser console shows no errors from the page. A missing `favicon.ico` is acceptable in this phase.

## 4. Layout and stylesheet

- [x] The tests cover the header, main and footer on both pages, and the stylesheet.
- [x] `/styles.css` is served by the built server, even when it is started from another folder.
- [x] Both pages show the header, main area and footer with the stylesheet applied, on a phone and a desktop.
- [x] The header link leads to the home page and shows a visible focus outline when reached by keyboard.
- [x] Text contrast is at least 4.5 to 1.

## 5. Ready to merge

- [x] Nothing listed as out of scope has been added.
- [x] The only new runtime dependencies are `hono` and `@hono/node-server`.
- [x] `specs/tech.md` matches the code, and phase 1 is ticked in `specs/roadmap.md`.
- [x] Everything is committed on `phase-1-hello-clinic`, and the branch merges into `main` without conflicts.
