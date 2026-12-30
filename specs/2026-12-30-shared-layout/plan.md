# Shared layout: plan

How to build what is in the [requirements](requirements.md), which are part 1 of phase 2. Do the groups in order. Each one starts with failing Vitest tests and ends with `npm run validate` passing.

**Status:** groups 1 to 8 are built. The project owner's checks, `/changelog` and the roadmap mark in group 9 are still to do.

**Before starting:** run `nvm use`, so that the work is done on Node.js 26.

## 1. Add Pico CSS

1. Write failing tests:
   - `/pico.min.css` returns 200 and CSS.
   - Every page links to `/pico.min.css` and then `/styles.css`, and its `html` element has `data-theme="light"`.
2. Install `@picocss/pico` 2 as a runtime dependency.
3. Serve only `css/pico.min.css` from the installed package in `src/app.tsx`. Find it through the package name, so it works from `src/`, `dist/` and any start folder.
4. Add the link and the theme setting to `Layout`.
5. Remove the rules in `public/styles.css` that Pico now covers, such as box sizing, body text and image sizes. Use Pico's `container` class for the page width.

## 2. Sections and placeholder pages

1. Write failing tests:
   - `/agents`, `/ailments`, `/therapies` and `/dashboard` each return 200, with the section's name as the title and only `h1`, and say that the section is not open yet.
   - `/agents/1` returns 404.
2. Create `src/sections.ts` with one list of the four sections: name, address and a one-sentence description.
3. Add a route for each section in `src/app.tsx`, built from that list and using `Layout`.

## 3. Navigation

1. Write failing tests for a `Navigation` component:
   - It shows the five links in order, in a list inside a `nav` labelled "Main".
   - Only the current page's link has `aria-current="page"`, and an unknown address marks none.
2. Create `src/views/navigation.tsx`, using the section list plus Home.
3. Give `Layout` a `currentPath` property, passed through `Header` to `Navigation`. Pass it from every page, including "Page not found".
4. Write a failing test for every page's navigation, then connect it.

## 4. Skip link

1. Write a failing test: the first link in the page is "Skip to content", and it points to the `id` of the `main` element.
2. Add the link to `Layout`, and the `id` to `Main`. `Main` can receive focus, so that the next Tab continues from the content.

## 5. Colours and type

1. Set the colours in the [requirements](requirements.md#the-clinics-look) through Pico's custom properties in `public/styles.css`, including those for headings, links, hover and secondary text. Put them under `:root[data-theme="light"]`; Pico's own rules override a plain `:root`.
2. Set a serif font list for headings and the clinic's name, and a sans-serif list for everything else.
3. Write a test that reads the colours from the stylesheet and checks each text and marker pair against its contrast limit.

## 6. Header layout

1. Style the header phone first: the clinic's name on its own line, with the links wrapping below it. Pico keeps navigation on one line, so allow it to wrap.
2. From `48rem`, put the name and the links on one line.
3. Mark the current page with a coral bar under its link as well as heavier text.
4. Show the skip link only when it has focus, and make sure focus outlines are visible on both teal and off-white. Pico's own outline is partly transparent, so keep ours.

## 7. Validate


1. Work through [validation.md](validation.md), including the checks that need the project owner.
2. Update `specs/tech.md`: add `sections.ts` to the structure, `navigation` to the views, and the rule for using coral. Pico CSS is already described there.

## 8. Fix what the review found

Three independent reviews of the branch covered the code, the design and the specs. Each fix starts with a failing test where a test can show it.

1. Make the style tests check how colours and sizes are used, not only that they exist. Break the stylesheet on purpose to prove that the tests notice.
2. Mark no link on "Page not found", even when a form is sent to a section's address. Redirect addresses with a trailing slash.
3. Keep the current page's marker clear in high-contrast mode, and focus outlines visible around filled buttons.
4. Limit the length of text lines. Let the header wrap when text is enlarged, and print the clinic's name in teal without the navigation.
5. Add the clinic's name to page titles, and say first that a section is not open yet.
6. Let browsers keep the stylesheets, but check that they are current.
7. Start the server from another folder in the startup tests.
8. Record [what later phases need to know](requirements.md#for-later-phases).

## 9. Finish

1. The project owner does the checks in [validation.md](validation.md#4-checks-by-the-project-owner).
2. Commit the work on `phase-2-shared-layout`. The project owner then runs `/changelog`, and the result is committed.
3. Mark phase 2, part 1 with ✅ in `specs/roadmap.md` last, once every other box in `validation.md` is ticked.
