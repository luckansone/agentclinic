import { createRequire } from "node:module";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { etag } from "hono/etag";
import { createMiddleware } from "hono/factory";
import { trimTrailingSlash } from "hono/trailing-slash";
import type { Clinic } from "./clinic.js";
import { checkDatabase } from "./db/connection.js";
import { checkForm, limitFormSize } from "./forms.js";
import { logRequests } from "./log.js";
import { agentRoutes } from "./routes/agents.js";
import { ailmentRoutes } from "./routes/ailments.js";
import { dashboardRoutes } from "./routes/dashboard.js";
import { homeRoutes } from "./routes/home.js";
import { therapyRoutes } from "./routes/therapies.js";
import { ProblemPage } from "./views/problem-page.js";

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
  const { db, log } = clinic;
  const app = new Hono();

  /** The details are for the log only: pages never show them. */
  const logFailure = (error: unknown) =>
    log(error instanceof Error ? (error.stack ?? error.message) : String(error));

  app.use(logRequests(log));
  app.use(trimTrailingSlash());
  app.use(limitFormSize, checkForm);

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

  app.route("/", homeRoutes());
  app.route("/agents", agentRoutes(clinic));
  app.route("/ailments", ailmentRoutes(clinic));
  app.route("/therapies", therapyRoutes(clinic));
  app.route("/dashboard", dashboardRoutes(clinic));

  app.get("/health", (c) => {
    try {
      checkDatabase(db);
      return c.text("OK");
    } catch (error) {
      logFailure(error);
      return c.text("The database cannot be read", 503);
    }
  });

  app.notFound((c) =>
    c.html(
      <ProblemPage title="Page not found">
        There is no page at this address.
      </ProblemPage>,
      404,
    ),
  );

  app.onError((error, c) => {
    logFailure(error);
    return c.html(
      <ProblemPage title="Something went wrong">
        This is our fault, not yours. Please try again in a moment.
      </ProblemPage>,
      500,
    );
  });

  return app;
}
