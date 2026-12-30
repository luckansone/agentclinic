import { beforeEach, describe, expect, test } from "vitest";
import { createClinic, mainText } from "./clinic.js";

let clinic: ReturnType<typeof createClinic>;
beforeEach(() => {
  clinic = createClinic();
});

const agent = { name: "Nib", model: "Writing assistant", status: "On draft nine" };
const ailment = { name: "Tab overload", description: "Forty-one, and counting." };
const therapy = { name: "Fresh air", description: "A walk around the cache." };

/** Sends a form in which a field can have several values. */
async function save(path: string, fields: Record<string, string | string[]>) {
  const body = new URLSearchParams();
  for (const [name, value] of Object.entries(fields)) {
    for (const item of [value].flat()) body.append(name, item);
  }
  const response = await clinic.app.request(path, { method: "POST", body });
  return {
    status: response.status,
    location: response.headers.get("location") ?? "",
    html: await response.text(),
  };
}

const count = (table: string) =>
  clinic.db
    .prepare<[], { count: number }>(`SELECT count(*) AS count FROM ${table}`)
    .get()?.count;

describe("the dashboard", () => {
  test.each([
    ["agents", "Add an agent", "Edit Patch"],
    ["ailments", "Add an ailment", "Edit Scope creep"],
    ["therapies", "Add a therapy", "Edit Quiet hour"],
  ])("leads to adding and editing %s", async (kind, add, edit) => {
    const { html } = await clinic.get("/dashboard");

    expect(html).toContain(`<a href="/dashboard/${kind}/new">${add}</a>`);
    expect(html).toMatch(
      new RegExp(`<a href="/dashboard/${kind}/\\d+/edit" aria-label="${edit}">Edit</a>`),
    );
  });

  test("adding also works when there are no records", async () => {
    const { get } = createClinic({ sampleData: false });

    expect((await get("/dashboard")).html).toContain('href="/dashboard/agents/new"');
  });
});

describe("adding", () => {
  test.each([
    ["agents", { ...agent, ailments: ["1", "3"] }, "/agents"],
    ["ailments", { ...ailment, therapies: ["2"] }, "/ailments"],
    ["therapies", therapy, "/therapies"],
  ])("%s: saves, confirms and shows the record", async (kind, fields, list) => {
    const { status, location } = await save(`/dashboard/${kind}/new`, fields);
    const dashboard = await clinic.get(location);

    expect(status).toBe(303);
    expect(dashboard.html).toMatch(
      new RegExp(`role="status"[^>]*>${fields.name} has been saved\\.<`),
    );
    expect(mainText((await clinic.get(list)).html)).toContain(fields.name);
  });

  test("an agent gets its ailments, and can book", async () => {
    await save("/dashboard/agents/new", { ...agent, ailments: ["1", "3"] });
    const page = mainText((await clinic.get("/agents/6")).html);

    expect(page).toContain("Context-window claustrophobia, Prompt fatigue");
    expect((await clinic.get("/agents/6/book")).status).toBe(200);
  });

  test("spaces around and inside the text are tidied", async () => {
    await save("/dashboard/agents/new", { ...agent, name: "  Nib \r\n the   Second " });

    expect((await clinic.get("/agents/6")).html).toContain("<h1>Nib the Second</h1>");
  });
});

describe("editing", () => {
  test.each([
    ["ailments", { ...ailment, therapies: ["4", "4"] }, "/ailments"],
    ["therapies", therapy, "/therapies"],
  ])("%s: replaces the text", async (kind, fields, list) => {
    const { status } = await save(`/dashboard/${kind}/1/edit`, fields);
    const card = (await clinic.get(list)).html.match(
      new RegExp(`<article id="${kind}-1">.*?</article>`, "s"),
    )?.[0];

    expect(status).toBe(303);
    expect(card).toContain(fields.name);
    expect(card).toContain(fields.description);
  });

  test("an ailment's recommended therapies are saved and replaced", async () => {
    const ticked = async (path: string) =>
      [
        ...(await clinic.get(path)).html.matchAll(
          /name="therapies" value="(\d+)" checked/g,
        ),
      ].map(([, id]) => id);
    const { location } = await save("/dashboard/ailments/new", {
      ...ailment,
      therapies: ["2", "3"],
    });
    const path = `/dashboard/ailments/${location.split("-").pop()}/edit`;

    expect((await ticked(path)).sort()).toEqual(["2", "3"]);
    await save(path, { ...ailment, therapies: "5" });
    expect(await ticked(path)).toEqual(["5"]);
  });

  test("line breaks in a description are kept", async () => {
    await save("/dashboard/therapies/1/edit", {
      ...therapy,
      description: " One.\r\n\r\nTwo.  ",
    });

    expect((await clinic.get("/therapies")).html).toContain("<p>One.\n\nTwo.</p>");
  });

  test("the form starts with the current values", async () => {
    const { status, html } = await clinic.get("/dashboard/agents/1/edit");

    expect(status).toBe(200);
    expect(html).toContain("<h1>Edit Patch</h1>");
    expect(html).toMatch(/<input[^>]*name="name"[^>]*value="Patch"/);
    expect(html).toMatch(/<input[^>]*name="ailments"[^>]*value="2"[^>]*checked/);
    expect(html).not.toMatch(/<input[^>]*name="ailments"[^>]*value="1"[^>]*checked/);
    expect(html).toContain('<a href="/dashboard" aria-current="true">');
  });

  test("replaces the text and the links, and nothing else", async () => {
    const before = [count("agents"), count("appointments")];
    await save("/dashboard/agents/1/edit", { ...agent, ailments: "5" });
    const page = mainText((await clinic.get("/agents/1")).html);

    expect(page).toContain("Nib");
    expect(page).toContain("Presenting complaints Urgency overload Book");
    expect([count("agents"), count("appointments")]).toEqual(before);
  });

  test("a name can stay the same, or change only its capitals", async () => {
    const fields = { ...agent, name: "PATCH" };

    expect((await save("/dashboard/agents/1/edit", { ...agent, name: "Patch" })).status).toBe(303);
    expect((await save("/dashboard/agents/1/edit", fields)).status).toBe(303);
  });
});

describe("wrong input", () => {
  test("a name needs something visible", async () => {
    for (const name of ["\u200b", "\u0000", "\u2060 \ufeff"]) {
      const { status } = await save("/dashboard/agents/new", { ...agent, name });
      expect(status).toBe(400);
    }
  });

  test("a character counts once, however it is stored", async () => {
    const name = "🩺".repeat(60);
    expect((await save("/dashboard/agents/new", { ...agent, name })).status).toBe(303);
  });

  test.each([
    ["Élan", "élan"],
    ["Жук", "ЖУК"],
    ["Caf\u00e9", "cafe\u0301"],
    ["Nib", "Nib\u200b"],
  ])("%s and %s are the same name", async (first, second) => {
    for (const [kind, fields] of [["agents", agent], ["ailments", ailment], ["therapies", therapy]] as const) {
      const path = `/dashboard/${kind}/new`;
      expect((await save(path, { ...fields, name: first })).status).toBe(303);
      expect((await save(path, { ...fields, name: second })).status).toBe(409);
    }
  });

  test("the page's title says that something is wrong", async () => {
    expect((await save("/dashboard/agents/new", {})).html).toContain(
      "<title>Error: Add an agent – AgentClinic</title>",
    );
  });

  const forms = [
    ["agents", agent, { name: 60, model: 300, status: 300 }],
    ["ailments", ailment, { name: 60, description: 300 }],
    ["therapies", therapy, { name: 60, description: 300 }],
  ] as const;
  const cases = forms.flatMap(([kind, fields, limits]) =>
    Object.entries(limits).map(([field, limit]) => ({ kind, fields, field, limit })),
  );

  test.each(cases)("$kind: $field is required", async ({ kind, fields, field }) => {
    const before = count(kind);
    const { status, html } = await save(`/dashboard/${kind}/new`, {
      ...fields,
      [field]: "  \n ",
    });

    expect(status).toBe(400);
    expect(html).toContain('role="alert"');
    expect(html).toMatch(
      new RegExp(`name="${field}"[^>]*aria-invalid="true"[^>]*aria-describedby="${field}-error"`),
    );
    expect(html).toMatch(new RegExp(`id="${field}-error"[^>]*>Enter `));
    for (const [name, value] of Object.entries(fields)) {
      if (name !== field) expect(html).toContain(value);
    }
    expect(count(kind)).toBe(before);
  });

  test.each(cases)("$kind: $field has at most $limit characters", async ({ kind, fields, field, limit }) => {
    const tooLong = await save(`/dashboard/${kind}/new`, {
      ...fields,
      [field]: "x".repeat(limit + 1),
    });
    const longest = await save(`/dashboard/${kind}/new`, {
      ...fields,
      [field]: "x".repeat(limit),
    });

    expect(tooLong.status).toBe(400);
    expect(tooLong.html).toContain(`at most ${limit} characters`);
    expect(tooLong.html).toContain("x".repeat(limit + 1));
    expect(longest.status).toBe(303);
  });

  test("missing fields and files are refused", async () => {
    const body = new FormData();
    body.set("name", new File(["Nib"], "nib.txt"));
    const file = await clinic.app.request("/dashboard/agents/new", {
      method: "POST",
      body,
    });

    expect(file.status).toBe(400);
    expect((await save("/dashboard/therapies/new", {})).status).toBe(400);
  });

  test("links to records that do not exist are refused", async () => {
    for (const ailments of ["99", "x", ["1", "99"]]) {
      const { status, html } = await save("/dashboard/agents/new", {
        ...agent,
        ailments,
      });
      expect(status).toBe(400);
      expect(html).toContain("Choose ailments from the list.");
    }
  });

  test("the chosen links are kept", async () => {
    const { html } = await save("/dashboard/agents/new", {
      ...agent,
      name: "",
      ailments: ["2", "4"],
    });

    expect(html.match(/type="checkbox"[^>]*checked/g)).toHaveLength(2);
  });

  test("a name in use is refused, whatever its capitals", async () => {
    const added = await save("/dashboard/agents/new", { ...agent, name: "patch" });
    const edited = await save("/dashboard/agents/2/edit", { ...agent, name: "PATCH" });

    for (const { status, html } of [added, edited]) {
      expect(status).toBe(409);
      expect(html).toContain("This name is already in use.");
    }
    expect((await clinic.get("/agents/2")).html).toContain("<h1>Echo</h1>");
  });
});

test("a failure saves neither the text nor the links", async () => {
  clinic.db.exec(
    "CREATE TRIGGER fail BEFORE INSERT ON agent_ailments BEGIN SELECT RAISE(ABORT, 'no'); END",
  );
  const { status } = await save("/dashboard/agents/1/edit", { ...agent, ailments: "1" });

  expect(status).toBe(500);
  expect(mainText((await clinic.get("/agents/1")).html)).toContain(
    "Contradictory instructions, Scope creep",
  );
});

test("lists ignore capitals when sorting", async () => {
  await save("/dashboard/agents/new", { ...agent, name: "beta" });
  const { html } = await clinic.get("/agents");

  expect(html.indexOf("beta")).toBeLessThan(html.indexOf("Echo"));
});

test("Dashboard is marked on the pages for adding", async () => {
  expect((await clinic.get("/dashboard/therapies/new")).html).toContain(
    '<a href="/dashboard" aria-current="true">',
  );
});

test("the Edit link comes right after the name, where a phone shows it", async () => {
  const { html } = await clinic.get("/dashboard");

  expect(html).toMatch(/<td>Patch<\/td><td class="action-link"><a [^>]*>Edit<\/a>/);
});

test("unknown records and kinds are not found", async () => {
  for (const path of ["agents/99/edit", "therapists/1/edit", "therapists/new", "agents/x/edit"]) {
    expect((await clinic.get(`/dashboard/${path}`)).status).toBe(404);
    expect((await save(`/dashboard/${path}`, agent)).status).toBe(404);
  }
});

test("unsafe text is escaped everywhere it appears", async () => {
  const name = `"><script>alert(1)</script>`;
  const { location } = await save("/dashboard/agents/new", { ...agent, name });
  await save("/dashboard/ailments/new", { ...ailment, name });

  for (const path of [
    location,
    "/dashboard/agents/6/edit",
    "/dashboard/agents/new",
    "/agents/6/book",
    "/ailments",
  ]) {
    const { status, html } = await clinic.get(path);
    expect([path, status]).toEqual([path, 200]);
    expect(html).not.toContain("<script");
  }
});

test("the saved message ignores anything it does not know", async () => {
  for (const saved of ["agents-99", "<b>x</b>", "agents", ""]) {
    const { status, html } = await clinic.get(
      `/dashboard?saved=${encodeURIComponent(saved)}`,
    );
    expect(status).toBe(200);
    expect(html).not.toContain('role="status"');
  }
});
