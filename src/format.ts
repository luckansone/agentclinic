function format(options: Intl.DateTimeFormatOptions) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    ...options,
    timeZone: "UTC",
  });
  // Some versions put a comma after the weekday.
  return (time: string) => formatter.format(new Date(time)).replace(",", "");
}

const longDay = format({
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** "Thursday 31 December" */
export const formatDay = format({
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** "13:00" */
export const formatTime = format({ hour: "2-digit", minute: "2-digit" });

/** "Thursday 31 December 2026, 13:00 UTC" */
export function formatDayAndTime(time: string): string {
  return `${longDay(time)}, ${formatTime(time)} UTC`;
}
