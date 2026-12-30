import type { Context } from "hono";
import { bodyLimit } from "hono/body-limit";
import { createMiddleware } from "hono/factory";
import { ProblemPage } from "./views/problem-page.js";

const largestForm = 64 * 1024;

const unreadable = (c: Context) =>
  c.html(
    <ProblemPage title="This form could not be read">
      Go back and try again.
    </ProblemPage>,
    400,
  );

const limitSize = bodyLimit({
  maxSize: largestForm,
  onError: (c) =>
    c.html(
      <ProblemPage title="This form is too large">
        Go back, shorten what you entered and try again.
      </ProblemPage>,
      413,
    ),
});

/** Refuses a form that is too large before reading all of it. */
export const limitFormSize = createMiddleware(async (c, next) => {
  try {
    return await limitSize(c, next);
  } catch {
    // The visitor left while sending. Failures in pages do not end up here.
    return unreadable(c);
  }
});

/** Refuses a damaged form, so that routes can rely on reading it. */
export const checkForm = createMiddleware(async (c, next) => {
  if (c.req.method === "POST") {
    try {
      await c.req.parseBody();
    } catch {
      return unreadable(c);
    }
  }
  await next();
});
