# Shared layout: validation

How to know that phase 2 meets its [requirements](requirements.md) and can be merged into `main`. Every box must be ticked.

## 1. Automated checks

Run these on Node.js 26, starting from a clean install with `npm ci`.

- [ ] `npm run validate` passes.

The Vitest tests cover:

- [ ] Pico CSS: served by our own server, linked before `/styles.css` on every page, with the light theme set.
- [ ] The four placeholder pages: status 200, title, only `h1` and the "not open yet" message.
- [ ] An address below a section, such as `/agents/1`: status 404.
- [ ] The navigation on every page, including "Page not found": five links in order, inside a labelled `nav`.
- [ ] The current page: marked on its own link only, and no link marked on "Page not found".
- [ ] The skip link: first in the page, and pointing to the main area.
- [ ] The colours: every text pair is at least 4.5 to 1, and every marker pair at least 3 to 1.
- [ ] No page sends any scripts.

## 2. In the browser

Check all six pages: Home, the four sections and "Page not found".

- [ ] Each page fits at 320, 375, 768, 1280 and 1920 px, without sideways scrolling.
- [ ] Every navigation link is visible and at least 44 px high at each width.
- [ ] Every link leads to the right page, and the current page is marked.
- [ ] The marker can be recognised without colour.
- [ ] The pages stay light, with the clinic's colours, when the device prefers a dark theme.
- [ ] No Pico blue is left on links, headings or focus outlines.
- [ ] The browser loads nothing from another site.
- [ ] The browser console shows no errors, apart from the expected 404 status and a missing `favicon.ico`.

## 3. Keyboard

- [ ] The first Tab shows "Skip to content", and Return moves to the main area.
- [ ] Tab then reaches the clinic's name and the five links, in the order they appear.
- [ ] The focus outline is clearly visible on both the header and the page background.

## 4. Checks by the project owner

- [ ] **Look:** screenshots of the home page and one section, on a phone and a desktop, are approved.
- [ ] **Second browser:** the site looks and works the same in Safari on a Mac.
- [ ] **Real phone:** every navigation link is easy to tap and read. With the phone on the same Wi-Fi as the Mac, run `npm start` and open `http://<the Mac's address>:3000` on the phone. `ipconfig getifaddr en0` usually shows the address. macOS may ask whether to allow incoming connections.

## 5. Ready to merge

- [ ] Nothing listed as out of scope has been added, and `@picocss/pico` is the only new dependency.
- [ ] `specs/tech.md` matches the code, and phase 2 is ticked in `specs/roadmap.md`.
- [ ] `CHANGELOG.md` includes this phase.
- [ ] Everything is committed on `phase-2-shared-layout`, and the branch merges into `main` without conflicts.
