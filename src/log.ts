import { createMiddleware } from "hono/factory";

/** Writes one line, or several for a failure's details. */
export type Log = (line: string) => void;

/**
 * Logs each request's method, path, status and duration. Queries and form
 * contents are left out: they may hold what a visitor entered.
 */
export function logRequests(log: Log) {
  return createMiddleware(async (c, next) => {
    const start = performance.now();
    await next();
    const duration = Math.round(performance.now() - start);
    // As the browser sent it, so an encoded line break stays encoded.
    const { pathname } = new URL(c.req.url);
    log(`${c.req.method} ${pathname} ${c.res.status} ${duration} ms`);
  });
}
