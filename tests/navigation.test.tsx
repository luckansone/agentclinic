import { describe, expect, test } from "vitest";
import { app } from "./clinic.js";
import { Navigation } from "../src/views/navigation.js";

const links = [
  ["/", "Home"],
  ["/agents", "Agents"],
  ["/ailments", "Ailments"],
  ["/therapies", "Therapies"],
  ["/dashboard", "Dashboard"],
] as const;

/** Finds the main navigation in a page and reads its links. */
function readNavigation(html: string) {
  const nav = html.match(/<nav aria-label="Main"><ul>(.*?)<\/ul><\/nav>/s)?.[1];
  const items = [...(nav ?? "").matchAll(/<li><a ([^>]*)>([^<]*)<\/a><\/li>/g)];
  return items.map(([, attributes = "", name]) => ({
    path: attributes.match(/href="([^"]*)"/)?.[1],
    name,
    current: attributes.includes('aria-current="page"'),
  }));
}

function expectedLinks(currentPath: string) {
  return links.map(([path, name]) => ({
    path,
    name,
    current: path === currentPath,
  }));
}

describe("Navigation", () => {
  test.each(links)("marks only the current page: %s", async (path) => {
    const html = String(await (<Navigation currentPath={path} />));

    expect(readNavigation(html)).toEqual(expectedLinks(path));
  });

  test.each(["/agents/1", "/agents/1/book"])(
    "marks the section that %s belongs to, but not as this page",
    async (path) => {
      const html = String(await (<Navigation currentPath={path} />));

      expect(html).toContain('<a href="/agents" aria-current="true">');
      expect(html.match(/aria-current/g)).toHaveLength(1);
    },
  );

  test.each(["/nope", "/agentsmith"])("marks no link for %s", async (path) => {
    const html = String(await (<Navigation currentPath={path} />));

    expect(readNavigation(html)).toEqual(expectedLinks("none"));
    expect(html).not.toContain("aria-current");
  });
});

describe("every page", () => {
  test.each([...links.map(([path]) => path), "/nope"])(
    "%s has the navigation in its header and sends no scripts",
    async (path) => {
      const html = await (await app.request(path)).text();
      const header = html.match(/<header.*<\/header>/s)?.[0] ?? "";

      expect(readNavigation(header)).toEqual(expectedLinks(path));
      expect(html).not.toContain("<script");
    },
  );
});
