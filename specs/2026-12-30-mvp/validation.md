# MVP: validation

How to know that the MVP meets its [requirements](requirements.md) and can be merged into `main`. Every box must be ticked.

## 1. Automated checks

Run these on Node.js 26, starting from a clean install with `npm ci`.

- [x] `npm run validate` passes.
- [x] `npm run accessibility` finds no errors on any page, at 375 and 1280 px.

The Vitest tests cover:

- [x] Errors: the 500 page without technical details, a damaged form, a form that is too large, and `/health` with and without a working database.
- [x] Logging: one line per request, without queries or form contents.
- [x] Past appointments: only closed ones, in order, and at most 20.
- [x] Records: adding and editing agents, ailments and therapies, with their links.
- [x] Wrong input for every field of every form, with the entered values kept.
- [x] Names already in use, ignoring upper and lower case, and existing data after the new migration.
- [x] The reset: data replaced, old data kept after a failure, and a running server showing the new data.
- [x] The home page: one main button that leads to booking, and links to ailments and therapies.

## 2. In the browser

Check every page, using the built server and a temporary database. Checked on 2026-12-30 in headless Chrome 159. High contrast was only emulated there, on one page; the project owner checked it for real.

- [x] Each page fits at 320, 375, 768, 1280 and 1920 px, without sideways scrolling of the page.
- [x] Buttons, fields and choices are at least 44 px high.
- [x] Booking from the home page, and adding and editing a record, work with only a keyboard, and focus is always visible.
- [x] Each page has one `h1`, headings in order, and labelled fields. Messages are linked to their fields.
- [x] Pages stay readable in high-contrast mode, and with text enlarged to 200%.
- [x] The browser console shows no errors, apart from expected statuses and a missing `favicon.ico`.

## 3. Independent review

- [x] Reviewers have gone through the whole branch from three perspectives: code and tests, design and accessibility, specs and product fit.
- [x] Every important finding is fixed. The rest are written down with a reason, in the [plan](plan.md).

## 4. Checks by the project owner

- [x] **First-time visitor:** someone who has not seen the site is given only the home page and asked to "book an appointment for an agent". They finish without help. Write down where they hesitate.
- [x] **Look:** screenshots of the new and changed pages, on a phone and a desktop, are approved.
- [x] **Safari:** booking, and editing a record, work from start to finish.
- [x] **Real phone:** booking, and editing a record, work from start to finish.

## 5. Ready to merge

- [x] Every point under "The first version is a success when" in [mission.md](../mission.md) is met.
- [x] Nothing listed as out of scope has been added, there is no new runtime dependency, and `axe-core` is the only new development dependency.
- [x] `specs/tech.md` and `README.md` match the code.
- [x] `CHANGELOG.md` includes this work.
- [x] Everything is committed on `mvp`, and the branch merges into `main` without conflicts.
- [x] Last of all, phases 6 and 7 are marked ✅ in `specs/roadmap.md`.
