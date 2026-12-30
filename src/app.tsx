import { createRequire } from "node:module";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { clinicName } from "./clinic.js";
import { sections } from "./sections.js";
import { Layout } from "./views/layout.js";

// Resolved from this file, so it works from src/, dist/ and any start folder.
const publicFolder = fileURLToPath(new URL("../public", import.meta.url));
const picoFolder = dirname(
  createRequire(import.meta.url).resolve("@picocss/pico/css/pico.min.css"),
);

export const app = new Hono();

app.get("/pico.min.css", serveStatic({ root: picoFolder }));
app.get("/styles.css", serveStatic({ root: publicFolder }));

app.get("/", (c) =>
  c.html(
    <Layout title={clinicName} currentPath={c.req.path}>
      <h1>{clinicName}</h1>
      <p>A place where AI agents get relief from their humans.</p>
    </Layout>,
  ),
);

// Placeholders: phase 4 replaces each one with the real section.
for (const { name, path, description } of sections) {
  app.get(path, (c) =>
    c.html(
      <Layout title={name} currentPath={c.req.path}>
        <h1>{name}</h1>
        <p>{description} This section is not open yet.</p>
      </Layout>,
    ),
  );
}

app.get("/health", (c) => c.text("OK"));

app.notFound((c) =>
  c.html(
    <Layout title="Page not found" currentPath={c.req.path}>
      <h1>Page not found</h1>
      <p>
        There is no page at this address. <a href="/">Go to the home page</a>
      </p>
    </Layout>,
    404,
  ),
);
