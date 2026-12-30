import { expect, test } from "vitest";
import { app } from "../src/app.js";

const css = await (await app.request("/styles.css")).text();

function colour(name: string): string {
  const value = css.match(new RegExp(`--color-${name}: (#[0-9a-f]{6});`))?.[1];
  if (!value) throw new Error(`The stylesheet does not set --color-${name}.`);
  return value;
}

/** Relative luminance, as defined by WCAG 2. */
function luminance(hex: string): number {
  const channel = (start: number) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(first: string, second: string): number {
  const a = luminance(colour(first));
  const b = luminance(colour(second));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

test.each([
  ["text", "background"],
  ["muted", "background"],
  ["teal", "background"],
  ["teal-dark", "background"],
  ["on-teal", "teal"],
])("%s text is readable on %s", (text, background) => {
  expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
});

test("the coral marker stands out on teal", () => {
  expect(contrast("coral", "teal")).toBeGreaterThanOrEqual(3);
});

test("coral is never a text colour", () => {
  expect(css).not.toMatch(/(^|[\s;{])color:\s*var\(--color-coral\)/);
  expect(css).not.toMatch(
    /--pico-(color|primary|primary-hover|muted-color|h\d-color):\s*var\(--color-coral\)/,
  );
});
