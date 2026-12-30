import { describe, expect, test } from "vitest";
import { rules, styles } from "./stylesheet.js";

const page = styles(':root[data-theme="light"]');
const header = styles(".site-header");
const footer = styles(".site-footer");
const skipLink = styles(".skip-link");
const currentLink = styles(".site-header nav a[aria-current]");

/** Follows var() to the hex colour in a declaration. */
function colour(value: string | undefined): string {
  const variable = value?.match(/var\((--[\w-]+)\)/)?.[1];
  if (variable) return colour(page[variable]);
  const hex = value?.match(/#[0-9a-f]{6}\b/i)?.[0];
  if (!hex) throw new Error(`"${value}" does not lead to a colour.`);
  return hex;
}

/** Relative luminance, as defined by WCAG 2. */
function luminance(hex: string): number {
  const channel = (start: number) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(first: string | undefined, second: string | undefined) {
  const a = luminance(colour(first));
  const b = luminance(colour(second));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const pageBackground = page["--pico-background-color"];

describe("text has a contrast of at least 4.5 to 1", () => {
  test.each([
    ["body text", page["--pico-color"], pageBackground],
    ["muted text", page["--pico-muted-color"], pageBackground],
    ["links", page["--pico-primary"], pageBackground],
    ["hovered links", page["--pico-primary-hover"], pageBackground],
    ...[1, 2, 3, 4, 5, 6].map((level) => [
      `level ${level} headings`,
      page[`--pico-h${level}-color`],
      pageBackground,
    ]),
    ["footer text", footer.color, pageBackground],
    ["the skip link", page["--pico-primary"], skipLink.background],
    ["header links", header["--pico-primary"], header.background],
    ["hovered header links", header["--pico-primary-hover"], header.background],
    [
      "button labels",
      page["--pico-primary-inverse"],
      page["--pico-primary-background"],
    ],
    [
      "hovered button labels",
      page["--pico-primary-inverse"],
      page["--pico-primary-hover-background"],
    ],
    ["secondary button labels", page["--pico-secondary"], pageBackground],
    [
      "hovered secondary button labels",
      page["--pico-secondary-hover"],
      pageBackground,
    ],
    ["text on cards", page["--pico-color"], page["--pico-card-background-color"]],
    [
      "text in fields",
      page["--pico-form-element-color"],
      page["--pico-form-element-background-color"],
    ],
    ["success messages", styles(".success-message").color, pageBackground],
    ["messages at a field", styles(".field-error").color, pageBackground],
    ["error messages", styles(".error-message").color, pageBackground],
  ])("%s", (_, text, background) => {
    expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("markers have a contrast of at least 3 to 1", () => {
  test.each([
    ["the current page's bar", currentLink["border-bottom"], header.background],
    [
      "field borders on the page",
      page["--pico-form-element-border-color"],
      pageBackground,
    ],
    [
      "field borders inside the field",
      page["--pico-form-element-border-color"],
      page["--pico-form-element-background-color"],
    ],
    ["focus outlines on the page", page["--focus-color"], pageBackground],
    ["focus outlines in the header", header["--focus-color"], header.background],
  ])("%s", (_, marker, background) => {
    expect(contrast(marker, background)).toBeGreaterThanOrEqual(3);
  });
});

test("coral is never a text colour", () => {
  const coral = colour(page["--color-coral"]);
  const isTextColour = (name: string) =>
    /^(color|--pico-(.+-)?color|--pico-primary(-hover|-inverse)?)$/.test(name) &&
    !/background|border|selection/.test(name);

  for (const { declarations } of rules) {
    for (const [name, value] of Object.entries(declarations)) {
      if (isTextColour(name) && value !== "inherit") {
        expect(colour(value)).not.toBe(coral);
      }
    }
  }
});

test("no media query changes the palette", () => {
  for (const { media, declarations } of rules) {
    if (!media) continue;
    const names = Object.keys(declarations);
    expect(names.filter((name) => /^--(color|pico|focus)/.test(name))).toEqual(
      [],
    );
  }
});
