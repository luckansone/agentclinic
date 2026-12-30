import { expect, test } from "vitest";
import { bookableDays, bookableTimes } from "../src/opening-hours.js";

const at = (time: string) => new Date(`2026-12-30T${time}Z`);

test("a full day has eight times, from 09:00 to 16:00", () => {
  const times = bookableTimes("2026-12-31", at("10:30:00"));

  expect(times).toHaveLength(8);
  expect(times[0]).toBe("2026-12-31T09:00:00.000Z");
  expect(times.at(-1)).toBe("2026-12-31T16:00:00.000Z");
});

test.each([
  ["08:59:59", 8],
  ["09:00:00", 7],
  ["10:30:00", 6],
  ["15:59:59", 1],
  ["16:00:00", 0],
])("at %s, %i times are left today", (time, count) => {
  expect(bookableTimes("2026-12-30", at(time))).toHaveLength(count);
});

test("today and the six days after can be booked", () => {
  const days = bookableDays(at("10:30:00"));

  expect(days).toHaveLength(7);
  expect(days[0]).toBe("2026-12-30");
  expect(days.at(-1)).toBe("2027-01-05");
});

test("today is left out once its last time has passed", () => {
  expect(bookableDays(at("16:00:00"))[0]).toBe("2026-12-31");
});

test.each(["2026-12-29", "2027-01-06", "2026-13-45", "tomorrow", ""])(
  'there are no times on "%s"',
  (day) => {
    expect(bookableTimes(day, at("10:30:00"))).toEqual([]);
  },
);
