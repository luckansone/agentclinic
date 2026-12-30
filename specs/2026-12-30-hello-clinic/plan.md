# Hello, clinic: plan

How to build what is in the [requirements](requirements.md). Do the groups in order. Each one ends with the tests and typecheck passing.

**Status:** all nine groups are built and validated on Node.js 26.

**Before starting:** Node.js 26 must be installed, with `nvm install 26`.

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
5. Stop there: no stylesheet, navigation, images or further copy. Keep the markup in `app.tsx` for now; group 7 moves it into a layout. The home page's introduction arrives in phase 6.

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

## 7. Main layout and stylesheet

Added after groups 1 to 6 were finished. It brings forward part of phase 2.

1. Write failing tests:
   - `/` and the not-found page each have one `header`, one `main` and one `footer`, in that order, and link to `/styles.css`.
   - `/styles.css` returns 200 and CSS.
2. Create a `Layout` component in `src/views/layout.tsx`, made of three subcomponents in their own files: `Header` in `header.tsx`, `Main` in `main.tsx` and `Footer` in `footer.tsx`. `Layout` also holds the document head and takes the page title. The clinic's name moves to `src/clinic.ts`, so they can all share it.
3. Create `public/styles.css`, using custom properties for colours and type.
4. In `src/app.tsx`, import Hono's static file support to serve the stylesheet, import `Layout`, and use it for both pages in place of the `Page` component. `Layout` links to the stylesheet.
5. Work through the layout section of [validation.md](validation.md).
6. Update `specs/tech.md` and phase 2 in `specs/roadmap.md` to match what is now built.
7. Commit the work on `phase-1-hello-clinic`.

## 8. Validation with Vitest

Added after phase 1 was merged, on the `replanning` branch.

1. Add a `validate` script to `package.json` that runs the typecheck, the Vitest tests and the build.
2. Add `tests/startup.test.ts`, which starts the real server to replace checks that were only done by hand:
   - With a free port, it prints its address and `/health` answers.
   - With `PORT=abc`, it prints the message and exits with code 1.
3. Add `tests/layout.test.tsx`, which renders `Header`, `Main`, `Footer` and `Layout` on their own. It covers their content and order, the page title, escaping of unsafe text, the stylesheet link, and that no scripts are sent.
4. Describe the approach in `specs/tech.md`, and use `npm run validate` in the roadmap's definition of done and in [validation.md](validation.md).

## 9. Responsive design

Added after phase 1 was merged, on the `replanning` branch.

1. Add the responsive rules to `specs/tech.md`, and refer to them from the mission, the roadmap and this spec.
2. Write a failing test that the stylesheet's width media queries only use `min-width`, in `rem`.
3. Make `public/styles.css` phone first: smaller spacing by default, more from `48rem`, a heading that scales, wrapping for long words, images that shrink to fit, and a header link at least 44 px high.
4. Check both pages at 320, 375, 768, 1280 and 1920 px.
