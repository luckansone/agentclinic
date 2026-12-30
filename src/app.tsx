import { createRequire } from "node:module";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { etag } from "hono/etag";
import { createMiddleware } from "hono/factory";
import { trimTrailingSlash } from "hono/trailing-slash";
import { clinicName } from "./clinic.js";
import { sections } from "./sections.js";
import { Layout } from "./views/layout.js";

// Resolved from this file, so it works from src/, dist/ and any start folder.
const publicFolder = fileURLToPath(new URL("../public", import.meta.url));
const picoFolder = dirname(
  createRequire(import.meta.url).resolve("@picocss/pico/css/pico.min.css"),
);

// Browsers may keep a stylesheet, but ask each time whether it has changed.
const revalidate = createMiddleware(async (c, next) => {
  await next();
  c.header("Cache-Control", "no-cache");
});

export const app = new Hono();

app.use(trimTrailingSlash());

app.get(
  "/pico.min.css",
  revalidate,
  etag(),
  serveStatic({ root: picoFolder }),
);
app.get(
  "/styles.css",
  revalidate,
  etag(),
  serveStatic({ root: publicFolder }),
);

app.get("/", (c) =>
  c.html(
    <Layout currentPath={c.req.path}>
      <h1>{clinicName}</h1>
      <p>A place where AI agents get relief from their humans.</p>
    </Layout>,
  ),
);

// Placeholders. The first matching route wins, so when a section is
// built, remove its placeholder here or the real page will never be shown.
for (const { name, path, placeholder } of sections) {
  app.get(path, (c) =>
    c.html(
      <Layout title={name} currentPath={c.req.path}>
        <h1>{name}</h1>
        <p>This section is not open yet. {placeholder}</p>
      </Layout>,
    ),
  );
}

app.get("/health", (c) => c.text("OK"));

app.notFound((c) =>
  c.html(
    <Layout title="Page not found">
      <h1>Page not found</h1>
      <p>
        There is no page at this address. <a href="/">Go to the home page</a>
      </p>
    </Layout>,
    404,
  ),
);
