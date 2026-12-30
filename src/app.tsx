import { fileURLToPath } from "node:url";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { clinicName } from "./clinic.js";
import { Layout } from "./views/layout.js";

// Resolved from this file, so it works from src/, dist/ and any start folder.
const publicFolder = fileURLToPath(new URL("../public", import.meta.url));

export const app = new Hono();

app.get("/styles.css", serveStatic({ root: publicFolder }));

app.get("/", (c) =>
  c.html(
    <Layout title={clinicName}>
      <h1>{clinicName}</h1>
      <p>A place where AI agents get relief from their humans.</p>
    </Layout>,
  ),
);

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
