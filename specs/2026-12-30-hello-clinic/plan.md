# Hello, clinic: plan

How to build what is in the [requirements](requirements.md). Do the groups in order. Each one ends with the tests and typecheck passing.

**Before starting:** the project owner runs `nvm install 26`.

## 1. Move to Node.js 26

1. Add `.nvmrc` containing `26`.
2. In `package.json`, set `engines.node` to `>=26`.
3. Update `@types/node` to version 26.
4. Run `nvm use`, reinstall the packages, and confirm the existing test, typecheck and build still pass.

## 2. Add Hono

1. Install `hono` 5 and `@hono/node-server` 2 as runtime dependencies.
2. In `tsconfig.json`, set `jsx` to `react-jsx` and `jsxImportSource` to `hono/jsx`.

## 3. Minimal home page

1. Replace the placeholder test with a failing test that calls the app directly, without starting a server: `/` returns 200 and HTML with "AgentClinic" as the title and only `h1`, and the mission line below it.
2. Rename `src/app.ts` to `src/app.tsx`, remove the startup message, and create and export the Hono app.
3. Add the `/` route. It returns a complete HTML page: doctype, page language, character set, viewport, title, and a `main` holding the name and the mission line.
4. Change `src/index.ts` to start the server on port 3000, then open `/` in a browser to see the page.
5. Stop there: no stylesheet, navigation, images or further copy. Keep the markup in `app.tsx`; the shared layout arrives in phase 2 and the full home page in phase 3.

## 4. Not-found page and health check

1. Write failing tests:
   - An unknown address returns 404 and HTML containing "Page not found" and a link to `/`.
   - `/health` returns 200 and the text `OK`.
2. Add both responses to `src/app.tsx` until the tests pass.

## 5. Port and startup

1. Write failing tests for reading the port:
   - Not set gives 3000.
   - `8080`, `1` and `65535` are accepted.
   - An empty value, `abc`, `80.5`, `-1`, `0` and `65536` are refused with a message naming `PORT` and the value.
2. Add `src/port.ts` with a function that takes the raw value and returns the port or throws.
3. Change `src/index.ts` to use that port instead of the fixed 3000, and to print the server's address once it is listening. On a bad port, print the message without a stack trace and exit with a non-zero code.

## 6. Validate and record

1. Work through [validation.md](validation.md).
2. In `specs/tech.md`, remove the "Changes needed to the current scaffold" section, since it is now done, and add `port.ts` to the structure.
3. Tick phase 1 in `specs/roadmap.md`.
4. Commit the work on `phase-1-hello-clinic`.
