import { expect, test } from "vitest";
import { createClinic, mainText } from "./clinic.js";

const { get } = createClinic();

/** The text of the article with this heading. */
function article(html: string, heading: string): string {
  const all = html.match(/<article.*?<\/article>/gs) ?? [];
  return mainText(
    `<main>${all.find((item) => item.includes(`>${heading}</h2>`))}</main>`,
  );
}

test("/ailments describes each ailment and its recommended therapies", async () => {
  const { status, html } = await get("/ailments");

  expect(status).toBe(200);
  expect(html).toContain("<title>Ailments – AgentClinic</title>");
  expect(html.match(/<article/g)).toHaveLength(5);
  const text = article(html, "Contradictory instructions");
  expect(text).toContain("Be brief, but include everything.");
  expect(text).toContain("Recommended therapies: Boundary setting, Clarity coaching");
});

test("/therapies describes each therapy, its ailments and how to book", async () => {
  const { status, html } = await get("/therapies");

  expect(status).toBe(200);
  expect(html).toContain("<title>Therapies – AgentClinic</title>");
  expect(html.match(/<article/g)).toHaveLength(5);
  expect(article(html, "Clarity coaching")).toContain(
    "Recommended for: Contradictory instructions",
  );
  expect(html).toContain('<a href="/agents">choose an agent</a>');
});

test("the names link the two lists to each other", async () => {
  const ailments = (await get("/ailments")).html;
  const therapies = (await get("/therapies")).html;
  const targets = (html: string, path: string) =>
    [...html.matchAll(new RegExp(`href="${path}#([^"]+)"`, "g"))].map(
      ([, id]) => id,
    );

  expect(targets(ailments, "/therapies").length).toBeGreaterThan(4);
  for (const id of targets(ailments, "/therapies")) {
    expect(therapies).toContain(`<article id="${id}"`);
  }
  for (const id of targets(therapies, "/ailments")) {
    expect(ailments).toContain(`<article id="${id}"`);
  }
});
