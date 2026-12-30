# Shared layout: validation

How to know that phase 2, part 1 meets its [requirements](requirements.md) and can be merged into `main`. Every box must be ticked.

## 1. Automated checks

Run these on Node.js 26, starting from a clean install with `npm ci`.

- [x] `npm run validate` passes.

The Vitest tests cover:

- [x] Pico CSS: served by our own server, linked before `/styles.css` on every page, with the light theme set.
- [x] The four placeholder pages: status 200, title, only `h1`, the "not open yet" message and what the section will offer.
- [x] An address below a section, such as `/agents/1`: status 404.
- [x] The navigation on every page, including "Page not found": five links in order, inside a labelled `nav`.
- [x] The current page: marked on its own link only, and no link marked on "Page not found", even when a form is sent to a section's address.
- [x] A trailing slash: redirects to the address without it.
- [x] Both stylesheets: browsers can check whether their copy is current.
- [x] The server: serves its pages and stylesheets when started from another folder.
- [x] The skip link: first in the page, and pointing to the main area.
- [x] The colours: each text and background pair listed in `tests/colours.test.ts` is at least 4.5 to 1, and each marker and focus outline at least 3 to 1.
- [x] The stylesheet: it has the rules for wrapping links, their height, the current page's marker, the skip link, focus outlines and line length.
- [x] The layout and navigation send no scripts.

The style tests read the stylesheet; they do not draw the page. They cannot show that a page looks right, so the checks below are still needed.

## 2. In the browser

Check all six pages: Home, the four sections and "Page not found".

Last checked on 2026-12-30 in Chrome 159 and the Claude desktop app's browser, using the built server.

- [x] Each page fits at 320, 375, 768, 1280 and 1920 px, without sideways scrolling.
- [x] Every navigation link is visible and at least 44 px high at each width.
- [x] Every link leads to the right page, and the current page is marked.
- [x] The marker can be recognised without colour: the current link is bolder and is the only one with a bar. This also holds in high-contrast mode (Chrome DevTools: Rendering > Emulate CSS media feature `forced-colors`).
- [x] Lines of text stay short on wide screens.
- [x] With text enlarged to 200%, the clinic's name and the links do not touch.
- [x] When printed, the clinic's name is teal and the navigation is left out.
- [x] The pages stay light, with the clinic's colours, when the device prefers a dark theme.
- [x] No Pico blue is left on links, headings or focus outlines: DevTools shows only the clinic's colours for them.
- [x] The browser loads nothing from another site.
- [x] The browser console shows no errors, apart from the expected 404 status and a missing `favicon.ico`.

## 3. Keyboard

- [x] The first Tab shows "Skip to content", and Return moves to the main area.
- [x] Tab then reaches the clinic's name and the five links, in the order they appear.
- [x] The focus outline is clearly visible on both the header and the page background, and around a trial button added in DevTools.

## 4. Checks by the project owner

- [x] **Look:** screenshots of the home page and one section, on a phone and a desktop, are approved.
- [x] **Second browser:** the site looks and works the same in Safari on a Mac.
- [x] **Real phone:** every navigation link is easy to tap and read. With the phone on the same Wi-Fi as the Mac, run `npm start` and open `http://<the Mac's address>:3000` on the phone. `ipconfig getifaddr en0` usually shows the address. macOS may ask whether to allow incoming connections.

## 5. Ready to merge

- [x] Nothing listed as out of scope has been added, and `@picocss/pico` is the only new dependency.
- [x] `specs/tech.md` matches the code.
- [x] `CHANGELOG.md` includes this phase.
- [x] Everything is committed on `phase-2-shared-layout`, and the branch merges into `main` without conflicts.
- [x] Last of all, phase 2, part 1 is marked ✅ in `specs/roadmap.md`.
