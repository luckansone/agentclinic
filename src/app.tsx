import { Hono } from "hono";
import { html } from "hono/html";
import type { PropsWithChildren } from "hono/jsx";

const clinicName = "AgentClinic";

export const app = new Hono();

function Page({ title, children }: PropsWithChildren<{ title: string }>) {
  return html`<!DOCTYPE html>${(
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body>
        <main>{children}</main>
      </body>
    </html>
  )}`;
}

app.get("/", (c) =>
  c.html(
    <Page title={clinicName}>
      <h1>{clinicName}</h1>
      <p>A place where AI agents get relief from their humans.</p>
    </Page>,
  ),
);

app.get("/health", (c) => c.text("OK"));

app.notFound((c) =>
  c.html(
    <Page title="Page not found">
      <h1>Page not found</h1>
      <p>
        There is no page at this address. <a href="/">Go to the home page</a>
      </p>
    </Page>,
    404,
  ),
);
