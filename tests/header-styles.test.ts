import { expect, test } from "vitest";
import { app } from "../src/app.js";

const css = await (await app.request("/styles.css")).text();

/** The declarations of the first rule with exactly this selector. */
function rule(selector: string): string {
  const start = css.indexOf(`\n${selector} {`);
  if (start === -1) throw new Error(`The stylesheet has no "${selector}" rule.`);
  return css.slice(start, css.indexOf("}", start));
}

test("the navigation wraps instead of widening the page", () => {
  expect(rule(".site-header nav ul")).toContain("flex-wrap: wrap;");
});

test("the current page has a coral bar and heavier text", () => {
  const current = rule('.site-header nav a[aria-current="page"]');

  expect(current).toContain("var(--color-coral)");
  expect(current).toContain("font-weight: 700;");
});

test("the skip link is off screen until it has focus", () => {
  expect(rule(".skip-link")).toContain("transform: translateY(-200%);");
  expect(rule(".skip-link:focus")).toContain("transform: none;");
});
