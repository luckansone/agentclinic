import type { Status } from "../db/appointments.js";
import { formatDayAndTime } from "../format.js";

const statusNames: Record<Status, string> = {
  requested: "Requested",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

type StatusNameProps = { status: Status };

export function StatusName({ status }: StatusNameProps) {
  return <>{statusNames[status]}</>;
}

type StartTimeProps = { startsAt: string };

export function StartTime({ startsAt }: StartTimeProps) {
  return <time datetime={startsAt}>{formatDayAndTime(startsAt)}</time>;
}
