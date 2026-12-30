import { createApp } from "../src/app.js";
import { openDatabase } from "../src/db/connection.js";
import { addSampleData } from "../src/db/sample-data.js";

/** A Wednesday morning, while the clinic is open. */
export const testTime = new Date("2026-12-30T10:30:00.000Z");

/** A clinic of its own for a test, in memory, at a fixed time. */
export function createClinic({ now = testTime, sampleData = true } = {}) {
  const db = openDatabase(":memory:");
  if (sampleData) addSampleData(db, now);
  const clock = { now };
  const log: string[] = [];
  const app = createApp({
    db,
    now: () => clock.now,
    log: (line) => log.push(line),
  });
  return {
    db,
    app,
    /** Every line the server has logged. */
    log,
    /** Moves the clinic's clock. */
    setTime: (time: string) => {
      clock.now = new Date(time);
    },
    get: async (path: string) => {
      const response = await app.request(path);
      return { status: response.status, html: await response.text() };
    },
    post: async (path: string, fields: Record<string, string> = {}) => {
      const response = await app.request(path, {
        method: "POST",
        body: new URLSearchParams(fields),
      });
      return {
        status: response.status,
        location: response.headers.get("location"),
        html: await response.text(),
      };
    },
  };
}

export const { app } = createClinic();

/** The readable text of a page's main area, with tags as spaces. */
export function mainText(html: string): string {
  const main = html.match(/<main.*<\/main>/s)?.[0] ?? "";
  return main.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replaceAll(" ,", ",").trim();
}
