# Shared layout: requirements

Phase 2 of the [roadmap](../roadmap.md). See also the [plan](plan.md) and [validation](validation.md).

## Goal

Every page has the same navigation and the clinic's own look, built on Pico CSS, on a phone, a tablet and a desktop.

## Context

- Phase 1 built the layout: `Header`, `Main` and `Footer`, with one phone-first stylesheet. Its green is a placeholder, and the header holds only the clinic's name.
- [mission.md](../mission.md) says humour lives in the content, while controls stay plain. Navigation labels are therefore plain words. Steve in marketing wants an attractive site that works well in a modern browser.
- [tech.md](../tech.md) sets the rules this phase follows: no browser JavaScript, responsive design, accessible pages, and Pico CSS with one stylesheet of our own.
- The sections in the navigation are built in phase 4. This phase gives them somewhere to live.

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
- Each link is at least 44 px high.
- The clinic's name in the header still links to `/`.
- The first thing reached by keyboard is a "Skip to content" link, which is hidden until it has focus and leads to the main area.

### Placeholder pages

- `/agents`, `/ailments`, `/therapies` and `/dashboard` each return status 200 and a page with the section's name as the title and only `h1`.
- Each page says in one sentence what the section will offer, and that it is not open yet.
- Addresses below them, such as `/agents/1`, still show "Page not found".

### Pico CSS

- [Pico CSS](https://picocss.com) 2 provides the base styles for text, links, navigation and, from phase 4, forms, buttons and tables.
- It is installed from npm as `@picocss/pico`. Our own server sends its standard file, `css/pico.min.css`, at `/pico.min.css`. Nothing is loaded from another site.
- Every page links to `/pico.min.css` first and `/styles.css` second, so that our styles can adjust Pico's.
- `public/styles.css` holds only what Pico does not do: the clinic's colours and type, set through Pico's `--pico-*` custom properties, plus the header, skip link and footer.
- Pages stay light when the device prefers a dark theme.

### The clinic's look

The direction is a calm clinic: it looks like a real one, so the jokes land in the copy.

| Use | Colour | Contrast |
| --- | --- | --- |
| Page background | `#fbf7f0` warm off-white | |
| Text | `#1f2b2b` | 13.7 on the background |
| Secondary text | `#566261` | 5.9 on the background |
| Header background, links and headings | `#0f4c4a` deep teal | 9.1 on the background |
| Text on teal | `#fffdf9` | 9.6 on teal |
| Accent | `#f08a72` coral | 4.0 on teal |
| Borders | `#e3dccf` | Decoration only |

- Coral is never used for text. On teal it marks the current page; on the light background it is only decoration.
- Headings and the clinic's name use a serif. All other text uses a plain sans-serif. Both come from fonts already on the visitor's device.

## Out of scope

- The full home page copy: phase 3.
- Real content for the four sections, and the staff or agent role switch: phase 4.
- A logo, images, downloaded fonts and a dark theme: not planned yet.
- Pico's own colour themes, its Sass source, and its dropdown and modal components.

## Decisions

| Decision | Reason |
| --- | --- |
| Links lead to simple placeholder pages | Visitors never meet a broken link, and the phone layout is tried with its real content. Phase 4 replaces the pages. |
| The look is a calm clinic | Chosen over a technical and a playful direction. |
| Pico CSS is the base for styling | It styles plain semantic HTML, which these pages already use. It needs no build step or script, and gives phase 4 its forms and tables. |
| Pico comes from npm and our own server | The version is locked with the other packages, the site works offline at a conference booth, and visitors make no request to another company. |
| The standard Pico file is used, not the class-less one | It includes the `container` and `grid` classes, which phase 4's lists and dashboard can use. It is about 83 KB before compression. |
| Pages set `data-theme="light"` | Pico otherwise turns dark with the device, and the clinic's colours are only designed for light. |
| Links wrap instead of hiding behind a menu | Five short links fit in a few lines, need no script and are easier to find. |
| Fonts come from the device | Nothing to download, no new dependency and no request to another company. The exact typeface varies a little between devices. |
| Sections are listed once in the code | The navigation and the placeholder pages then cannot disagree. |
| Merging needs the project owner's approval of the look | Taste cannot be tested automatically. |

## Constraints

From [tech.md](../tech.md):

- No browser JavaScript. `@picocss/pico` is the only new dependency.
- Phone first. Our stylesheet keeps the existing `48rem` breakpoint, which matches one of Pico's. Nothing depends on hover.
- Text contrast is at least 4.5 to 1. Markers and focus outlines are at least 3 to 1.
