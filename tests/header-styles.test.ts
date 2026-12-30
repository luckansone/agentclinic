import { expect, test } from "vitest";
import { rules, styles } from "./stylesheet.js";

const currentLink = '.site-header nav a[aria-current="page"]';

test("the navigation wraps instead of widening the page", () => {
  expect(styles(".site-header nav ul")).toMatchObject({ "flex-wrap": "wrap" });
});

test("header links are at least 44 px high", () => {
  expect(styles(".site-header a")).toMatchObject({
    "min-height": "var(--touch-target)",
  });
  // Pico's root font is never smaller than 16 px, so 2.75rem is at least 44 px.
  expect(styles(':root[data-theme="light"]')).toMatchObject({
    "--touch-target": "2.75rem",
  });
});

test("only the current page has a coral bar and heavier text", () => {
  expect(styles(currentLink)).toMatchObject({
    "border-bottom": "3px solid var(--color-coral)",
    "font-weight": "700",
  });
  // High-contrast mode shows transparent borders, so other links have none.
  expect(Object.keys(styles(".site-header nav a")).join()).not.toContain(
    "border-bottom",
  );
});

test("the skip link is off screen until it has focus", () => {
  expect(styles(".skip-link")).toMatchObject({
    transform: "translateY(-200%)",
  });
  expect(styles(".skip-link:focus")).toMatchObject({ transform: "none" });
});

test("keyboard focus has an outline", () => {
  expect(styles(":focus-visible")).toMatchObject({
    outline: "3px solid var(--focus-color)",
  });
});

test("nothing is hidden on screen", () => {
  for (const { media, declarations } of rules) {
    if (media === "print") continue;
    expect(declarations).not.toMatchObject({ display: "none" });
    expect(declarations).not.toMatchObject({ visibility: "hidden" });
  }
});

test("lines of text stop at a readable length", () => {
  expect(styles(".site-main :is(p, li)")).toMatchObject({
    "max-width": "65ch",
  });
});
