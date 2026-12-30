const firstHour = 9;
const lastHour = 16; // The last appointment ends at 17:00.
const daysAhead = 7; // Including today.

const hour = 60 * 60 * 1000;
const day = 24 * hour;

/** The days that still have a time to book, such as "2026-12-31". */
export function bookableDays(now: Date): string[] {
  return nextDays(now).filter((date) => bookableTimes(date, now).length > 0);
}

/** The start times on a day that are still to come. Other days have none. */
export function bookableTimes(date: string, now: Date): string[] {
  if (!nextDays(now).includes(date)) return [];

  const midnight = Date.parse(`${date}T00:00:00.000Z`);
  const times: string[] = [];
  for (let start = firstHour; start <= lastHour; start++) {
    const time = new Date(midnight + start * hour);
    if (time > now) times.push(time.toISOString());
  }
  return times;
}

function nextDays(now: Date): string[] {
  return Array.from({ length: daysAhead }, (_, index) =>
    new Date(now.getTime() + index * day).toISOString().slice(0, 10),
  );
}
