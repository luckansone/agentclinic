import { type Context, Hono } from "hono";
import type { Clinic } from "../clinic.js";
import { listAilments } from "../db/ailments.js";
import { findRecord, type Kind, saveRecord } from "../db/records.js";
import { listTherapies } from "../db/therapies.js";
import { Checkboxes, TextField } from "../views/fields.js";
import { Layout } from "../views/layout.js";
import { ErrorMessage } from "../views/message.js";

type Field = {
  name: string;
  label: string;
  /** Completes the message "Enter ...". */
  what: string;
  maxLength: number;
  multiline?: boolean;
};

const name: Field = { name: "name", label: "Name", what: "a name", maxLength: 60 };
const description: Field = {
  name: "description",
  label: "Description",
  what: "a description",
  maxLength: 300,
  multiline: true,
};

type Form = {
  /** Completes "Add ...". */
  one: string;
  fields: Field[];
  links?: { name: "ailments" | "therapies"; label: string };
};

const forms: Record<Kind, Form> = {
  agents: {
    one: "an agent",
    fields: [
      name,
      { name: "model", label: "Model", what: "a model", maxLength: 300 },
      {
        name: "status",
        label: "Current status",
        what: "a current status",
        maxLength: 300,
      },
    ],
    links: { name: "ailments", label: "Presenting complaints" },
  },
  ailments: {
    one: "an ailment",
    fields: [name, description],
    links: { name: "therapies", label: "Recommended therapies" },
  },
  therapies: { one: "a therapy", fields: [name, description] },
};

/** What a form holds: text by field, and the ticked values. */
type Entered = { values: Record<string, string>; chosen: string[] };
type Errors = Record<string, string>;

/** Removes stray spaces and invisible characters. Descriptions keep lines. */
function tidy(text: string, multiline = false): string {
  const visible = text
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[^\P{Cc}\s]|[\u200b\u2060\ufeff]/gu, "");
  return (multiline ? visible : visible.replace(/\s+/g, " ")).trim();
}

function checkText({ what, label, maxLength }: Field, value: string) {
  if (!/[\p{L}\p{N}\p{P}\p{S}]/u.test(value)) return `Enter ${what}.`;
  const { length } = [...value]; // Counts an emoji once.
  if (length > maxLength) {
    return `${label} can have at most ${maxLength} characters. This has ${length}.`;
  }
  return undefined;
}

/** The pages where staff add and edit records, below the dashboard. */
export function recordRoutes({ db }: Clinic) {
  const routes = new Hono();
  const kinds = Object.keys(forms).join("|");
  const kindOf = (c: Context) => c.req.param("kind") as Kind;

  function optionsFor({ links }: Form) {
    if (!links) return [];
    return links.name === "ailments" ? listAilments(db) : listTherapies(db);
  }

  async function readForm(c: Context, form: Form): Promise<Entered> {
    const body = await c.req.parseBody({ all: true });
    const texts = (field: string) =>
      [body[field]].flat().filter((value) => typeof value === "string");
    return {
      values: Object.fromEntries(
        form.fields.map((field) => [
          field.name,
          tidy(texts(field.name).at(-1) ?? "", field.multiline),
        ]),
      ),
      chosen: form.links ? texts(form.links.name) : [],
    };
  }

  function check(form: Form, { values, chosen }: Entered): Errors {
    const errors: Errors = {};
    for (const field of form.fields) {
      const error = checkText(field, values[field.name] ?? "");
      if (error) errors[field.name] = error;
    }
    const known = optionsFor(form).map(({ id }) => String(id));
    if (form.links && !chosen.every((value) => known.includes(value))) {
      errors[form.links.name] = `Choose ${form.links.name} from the list.`;
    }
    return errors;
  }

  function formPage(
    c: Context,
    title: string,
    form: Form,
    entered: Entered,
    problem?: { status: 400 | 409; errors: Errors },
  ) {
    const errors = problem?.errors ?? {};
    return c.html(
      <Layout title={title} isError={!!problem} currentPath={c.req.path}>
        <h1>{title}</h1>
        {problem && (
          <ErrorMessage>Nothing was saved. Check the marked fields.</ErrorMessage>
        )}
        {/* The server checks everything, so its messages are always the same. */}
        <form method="post" action={c.req.path} class="narrow" novalidate>
          {form.fields.map((field) => (
            <TextField
              name={field.name}
              label={field.label}
              value={entered.values[field.name] ?? ""}
              multiline={field.multiline}
              error={errors[field.name]}
            />
          ))}
          {form.links && (
            <Checkboxes
              name={form.links.name}
              label={form.links.label}
              options={optionsFor(form)}
              chosen={entered.chosen}
              error={errors[form.links.name]}
            />
          )}
          <button type="submit">Save</button>
        </form>
        <p>
          <a href="/dashboard">Back to the dashboard without saving</a>
        </p>
      </Layout>,
      problem?.status ?? 200,
    );
  }

  async function save(c: Context, title: string, id?: number) {
    const kind = kindOf(c);
    const form = forms[kind];
    const entered = await readForm(c, form);
    const errors = check(form, entered);
    if (Object.keys(errors).length > 0) {
      return formPage(c, title, form, entered, { status: 400, errors });
    }

    const savedId = saveRecord(db, kind, id, {
      values: entered.values,
      links: entered.chosen.map(Number),
    });
    if (savedId === "not found") return c.notFound();
    if (savedId === "name in use") {
      return formPage(c, title, form, entered, {
        status: 409,
        errors: { name: "This name is already in use." },
      });
    }
    return c.redirect(`/dashboard?saved=${kind}-${savedId}`, 303);
  }

  const addPath = `/:kind{${kinds}}/new`;
  const addTitle = (c: Context) => `Add ${forms[kindOf(c)].one}`;

  routes.get(addPath, (c) =>
    formPage(c, addTitle(c), forms[kindOf(c)], { values: {}, chosen: [] }),
  );
  routes.post(addPath, (c) => save(c, addTitle(c)));

  const editPath = `/:kind{${kinds}}/:id{[0-9]+}/edit`;

  routes.get(editPath, (c) => {
    const record = findRecord(db, kindOf(c), Number(c.req.param("id")));
    if (!record) return c.notFound();
    return formPage(c, `Edit ${record.values.name}`, forms[kindOf(c)], {
      values: record.values,
      chosen: record.links.map(String),
    });
  });
  routes.post(editPath, (c) => {
    const id = Number(c.req.param("id"));
    const record = findRecord(db, kindOf(c), id);
    if (!record) return c.notFound();
    return save(c, `Edit ${record.values.name}`, id);
  });

  return routes;
}

/** The name of the record in an address such as "/dashboard?saved=agents-6". */
export function findSavedName({ db }: Clinic, saved = ""): string | undefined {
  const [, kind, id] = saved.match(/^([a-z]+)-(\d+)$/) ?? [];
  if (!kind || !Object.hasOwn(forms, kind)) return undefined;
  return findRecord(db, kind as Kind, Number(id))?.values.name;
}
