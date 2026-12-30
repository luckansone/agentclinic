import { app } from "../src/app.js";

type Rule = {
  media: string | undefined;
  selectors: string[];
  declarations: Record<string, string>;
};

const clean = (text: string) => text.replace(/\s+/g, " ").trim();

function parseRules(css: string, media?: string): Rule[] {
  const blocks = css.matchAll(
    /@media([^{]+)\{((?:[^{}]*\{[^{}]*\})*)\s*\}|([^{}]+)\{([^{}]*)\}/g,
  );
  return [...blocks].flatMap(([, query, nested, selector, body]) => {
    if (query !== undefined) return parseRules(nested ?? "", clean(query));
    const declarations = (body ?? "")
      .split(";")
      .filter((line) => line.includes(":"))
      .map((line) => {
        const colon = line.indexOf(":");
        return [clean(line.slice(0, colon)), clean(line.slice(colon + 1))];
      });
    return {
      media,
      // Commas inside :is(...) do not separate selectors.
      selectors: (selector ?? "").split(/,(?![^(]*\))/).map(clean),
      declarations: Object.fromEntries(declarations),
    };
  });
}

const css = await (await app.request("/styles.css")).text();

export const rules = parseRules(css.replace(/\/\*.*?\*\//gs, ""));

/**
 * What the stylesheet sets for exactly this selector outside media queries.
 * Later rules win, as they do in a browser. Other selectors that match the
 * same element are not considered: only a browser can show the full result.
 */
export function styles(selector: string): Record<string, string> {
  const matching = rules.filter(
    (rule) => !rule.media && rule.selectors.includes(selector),
  );
  if (matching.length === 0) {
    throw new Error(`The stylesheet has no "${selector}" rule.`);
  }
  return Object.assign({}, ...matching.map((rule) => rule.declarations));
}
