import { createRequire } from "node:module";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { etag } from "hono/etag";
import { createMiddleware } from "hono/factory";
import { trimTrailingSlash } from "hono/trailing-slash";
import { type Clinic, clinicName } from "./clinic.js";
import { agentRoutes } from "./routes/agents.js";
import { ailmentRoutes } from "./routes/ailments.js";
import { dashboardRoutes } from "./routes/dashboard.js";
import { therapyRoutes } from "./routes/therapies.js";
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

export function createApp(clinic: Clinic) {
  const app = new Hono();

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

  app.route("/agents", agentRoutes(clinic));
  app.route("/ailments", ailmentRoutes(clinic));
  app.route("/therapies", therapyRoutes(clinic));
  app.route("/dashboard", dashboardRoutes(clinic));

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

  return app;
}
