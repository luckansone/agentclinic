# Shared layout: requirements

Phase 2, part 1 of the [roadmap](../roadmap.md). See also the [plan](plan.md) and [validation](validation.md).

## Goal

Every page has the same navigation and the clinic's own look, built on Pico CSS, on a phone, a tablet and a desktop.

## Context

- Phase 1 built the layout: `Header`, `Main` and `Footer`, with one phone-first stylesheet. Its green is a placeholder, and the header holds only the clinic's name.
- [mission.md](../mission.md) says humour lives in the content, while controls stay plain. Navigation labels are therefore plain words. Steve in marketing wants an attractive site that works well in a modern browser.
- [tech.md](../tech.md) sets the rules this phase follows: no browser JavaScript, responsive design, accessible pages, and Pico CSS with one stylesheet of our own.
- The sections in the navigation come next: agents and ailments in part 2 of this phase, therapies in phase 3 and the dashboard in phase 5. This part gives them somewhere to live.

## In scope

### Navigation

- Every page, including "Page not found", shows the same five links in the header, in this order:

| Label | Address |
| --- | --- |
| Home | `/` |
| Agents | `/agents` |
| Ailments | `/ailments` |
| Therapies | `/therapies` |
| Dashboard | `/dashboard` |

- The links are a list inside a `nav` element labelled "Main".
- The current page's link has `aria-current="page"` and a visible marker that does not rely on colour alone. "Page not found" marks no link.
- All links are always visible. On a narrow screen they wrap onto more lines, with no menu button.
- The marker is still clear in high-contrast mode, where the browser replaces the page's colours.
- Each link is at least 44 px high.
- The clinic's name in the header still links to `/`.
- The first thing reached by keyboard is a "Skip to content" link, which is hidden until it has focus and leads to the main area.

### Placeholder pages

- `/agents`, `/ailments`, `/therapies` and `/dashboard` each return status 200 and a page with the section's name as its only `h1`.
- Each page says that the section is not open yet, and then in one sentence what it will offer.
- Addresses below them, such as `/agents/1`, still show "Page not found".

### Titles and addresses

- Every page's title ends with the clinic's name, such as "Agents – AgentClinic". The home page is titled "AgentClinic".
- An address with a trailing slash, such as `/agents/`, redirects to the same address without it.

### Pico CSS

- [Pico CSS](https://picocss.com) 2 provides the base styles for text, links, navigation and, in later phases, forms, buttons and tables.
- It is installed from npm as `@picocss/pico`. Our own server sends its standard file, `css/pico.min.css`, at `/pico.min.css`. Nothing is loaded from another site.
- Every page links to `/pico.min.css` first and `/styles.css` second, so that our styles can adjust Pico's.
- `public/styles.css` holds only what Pico does not do: the clinic's colours and type, set through Pico's `--pico-*` custom properties, plus the page's column, header, skip link, focus outlines, line length, footer and print styles.
- Pages stay light when the device prefers a dark theme.
- Browsers may keep both stylesheets, but check each time whether they have changed.

### The clinic's look

The direction is a calm clinic: it looks like a real one, so the jokes land in the copy.

| Use | Colour | Contrast |
| --- | --- | --- |
| Page background | `#fbf7f0` warm off-white | |
| Text | `#1f2b2b` | 13.7 on the background |
| Secondary text | `#566261` | 5.9 on the background |
| Header background, links and headings | `#0f4c4a` deep teal | 9.1 on the background |
| Hovered links and buttons | `#0a3735` darker teal | 12.2 on the background |
| Text on teal | `#fffdf9` | 9.6 on teal |
| Accent | `#f08a72` coral | 4.0 on teal |
| Borders | `#e3dccf` | Decoration only |

- Coral is never used for text. On teal it marks the current page; on the light background it is only decoration.
- Focus outlines are teal on the page and off-white in the header. They do not follow the text colour, which would hide them around filled buttons.
- Paragraphs and list items are at most `65ch` wide. Tables and grids may use the full width of Pico's `container`.
- Headings and the clinic's name use a serif. All other text uses a plain sans-serif. Both come from fonts already on the visitor's device.

## Out of scope

- The database, agents and ailments: phase 2, part 2.
- Real content for therapies and the dashboard: phases 3 and 5.
- The home page's introduction: phase 6.
- A logo, images, downloaded fonts and a dark theme: not planned yet.
- Pico's own colour themes, its Sass source, and its dropdown and modal components.

## Decisions

| Decision | Reason |
| --- | --- |
| Links lead to simple placeholder pages | Visitors never meet a broken link, and the phone layout is tried with its real content. Later phases replace the pages. |
| The look is a calm clinic | Chosen over a technical and a playful direction. |
| Pico CSS is the base for styling | It styles plain semantic HTML, which these pages already use. It needs no build step or script, and gives later phases their forms and tables. |
| Pico comes from npm and our own server | The version is locked with the other packages, the site works offline at a conference booth, and visitors make no request to another company. |
| The standard Pico file is used, not the class-less one | It includes the `container` and `grid` classes, which later lists and the dashboard can use. It is about 83 KB before compression. |
| Pages set `data-theme="light"` | Pico otherwise turns dark with the device, and the clinic's colours are only designed for light. |
| Links wrap instead of hiding behind a menu | Five short links fit in a few lines, need no script and are easier to find. |
| Text is limited to `65ch`, and the page to Pico's `container` | This replaces phase 1's limit of 60rem. Long lines are hard to read, but later tables need the room. |
| Fonts come from the device | Nothing to download, no new dependency and no request to another company. The exact typeface varies a little between devices. |
| Sections are listed once in the code | The navigation and the placeholder pages then cannot disagree. |
| Merging needs the project owner's approval of the look | Taste cannot be tested automatically. |

## For later phases

- **Placeholders** (phases 2, 3 and 5). When a section is built, remove its placeholder and that placeholder's tests. The first matching route wins, so a placeholder left in place hides the real page.
- **Forms** (from phase 4). Set Pico's colours for form fields and secondary buttons, which are still blue-grey. Field borders need a contrast of 3 to 1, and rows with a checkbox or radio button must be 44 px high. Add the new colour pairs to the tests.
- **To decide in phase 2, part 2: pages below a section.** Should an agent's own page mark "Agents" in the navigation? Suggested: yes, with `aria-current="true"`, since the link is not that exact page.

## Constraints

From [tech.md](../tech.md):

- No browser JavaScript. `@picocss/pico` is the only new dependency.
- Phone first. Our stylesheet keeps the existing `48rem` breakpoint, which matches one of Pico's. Nothing depends on hover.
- Text contrast is at least 4.5 to 1. Markers and focus outlines are at least 3 to 1.
