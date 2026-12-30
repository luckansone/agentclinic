import { describe, expect, test } from "vitest";
import { Footer } from "../src/views/footer.js";
import { Header } from "../src/views/header.js";
import { Layout } from "../src/views/layout.js";
import { Main } from "../src/views/main.js";

async function render(element: unknown): Promise<string> {
  return String(await element);
}

describe("Header", () => {
  test("shows the clinic's name as a link to the home page", async () => {
    const html = await render(<Header currentPath="/" />);

    expect(html).toMatch(/^<header[ >].*<\/header>$/s);
    expect(html).toContain('<a href="/">AgentClinic</a>');
  });
});

describe("Main", () => {
  test("wraps the page's content", async () => {
    const html = await render(
      <Main>
        <h1>Ailments</h1>
        <p>Two to choose from.</p>
      </Main>,
    );

    expect(html).toMatch(
      /^<main[^>]*><h1>Ailments<\/h1><p>Two to choose from\.<\/p><\/main>$/,
    );
  });

  test("escapes text, so content cannot add markup", async () => {
    const html = await render(<Main>{"<script>alert(1)</script>"}</Main>);

    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });
});

describe("Footer", () => {
  test("says that all data is made up", async () => {
    const html = await render(<Footer />);

    expect(html).toMatch(/^<footer[ >].*<\/footer>$/s);
    expect(html).toContain("All data is made up.");
  });
});

describe("Layout", () => {
  const renderPage = (title = "Ailments") =>
    render(
      <Layout title={title} currentPath="/ailments">
        <h1>Page content</h1>
      </Layout>,
    );

  test("returns a complete English page that fits a phone", async () => {
    const html = await renderPage();

    expect(html).toMatch(/^<!DOCTYPE html><html lang="en" data-theme="light">.*<\/html>$/s);
    expect(html).toContain('<meta charset="utf-8"/>');
    expect(html).toContain(
      '<meta name="viewport" content="width=device-width, initial-scale=1"/>',
    );
  });

  test("uses only the clinic's name when it has no title", async () => {
    const html = await render(<Layout>Welcome</Layout>);

    expect(html).toContain("<title>AgentClinic</title>");
    expect(html).not.toContain("aria-current");
  });

  test("puts the page's title before the clinic's name", async () => {
    expect(await renderPage("Therapies")).toContain(
      "<title>Therapies – AgentClinic</title>",
    );
  });

  test("escapes the title", async () => {
    const html = await renderPage("</title><script>alert(1)</script>");

    expect(html).not.toContain("<script>");
    expect(html.match(/<\/title>/g)).toHaveLength(1);
  });

  test("puts the content in main, between the header and footer", async () => {
    expect(await renderPage()).toMatch(
      /<header.*<\/header><main[^>]*><h1>Page content<\/h1><\/main><footer.*<\/footer><\/body>/s,
    );
  });

  test("starts with a link that skips to the main area", async () => {
    const html = await renderPage();

    expect(html.match(/<a .*?<\/a>/)?.[0]).toBe(
      '<a class="skip-link" href="#content">Skip to content</a>',
    );
    expect(html).toMatch(/<main id="content" tabindex="-1"[ >]/);
  });

  test("links to Pico, then our stylesheet", async () => {
    const html = await renderPage();

    expect(html).toContain(
      '<link rel="stylesheet" href="/pico.min.css"/><link rel="stylesheet" href="/styles.css"/>',
    );
  });
});
