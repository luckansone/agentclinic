import type { Action, Appointment } from "../db/appointments.js";
import { formatDayAndTime } from "../format.js";
import { StartTime, StatusName } from "./appointment.js";
import { TableScroll } from "./table-scroll.js";

export const actionNames: Record<Action, string> = {
  confirm: "Confirm",
  complete: "Complete",
  cancel: "Cancel",
};

type AppointmentRowProps = {
  appointment: Appointment;
  /** Leave out in a table that only shows appointments. */
  actions?: Action[];
};

/** The roles keep the table's meaning when phones show each row as a card. */
function AppointmentRow({ appointment, actions }: AppointmentRowProps) {
  const { id, agentId, agent, therapy, therapist, startsAt, status } =
    appointment;
  return (
    <tr role="row" id={`appointment-${id}`}>
      <td role="cell" data-label="Time">
        <StartTime startsAt={startsAt} />
      </td>
      <td role="cell" data-label="Agent">
        <a href={`/agents/${agentId}`}>{agent}</a>
      </td>
      <td role="cell" data-label="Therapy">
        {therapy}
      </td>
      <td role="cell" data-label="Therapist">
        {therapist}
      </td>
      <td role="cell" data-label="Status">
        <StatusName status={status} />
      </td>
      {actions && (
        <td role="cell" class="actions">
          {actions.map((action) => (
            <form
              method="post"
              action={`/dashboard/appointments/${id}/${action}`}
            >
              <button
                type="submit"
                class={action === "cancel" ? "secondary outline" : undefined}
                aria-label={`${actionNames[action]} ${agent}, ${formatDayAndTime(startsAt)}`}
              >
                {actionNames[action]}
              </button>
            </form>
          ))}
        </td>
      )}
    </tr>
  );
}

type AppointmentTableProps = {
  /** The id of the table's heading. */
  labelledBy: string;
  appointments: Appointment[];
  /** What can be done with each one. Leave out to only show them. */
  actionsFor?: (appointment: Appointment) => Action[];
};

export function AppointmentTable(props: AppointmentTableProps) {
  const { labelledBy, appointments, actionsFor } = props;
  const columns = ["Time", "Agent", "Therapy", "Therapist", "Status"];
  if (actionsFor) columns.push("Actions");
  return (
    <TableScroll labelledBy={labelledBy}>
      <table role="table" class="appointments" aria-labelledby={labelledBy}>
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((column) => (
              <th role="columnheader" scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {appointments.map((appointment) => (
            <AppointmentRow
              appointment={appointment}
              actions={actionsFor?.(appointment)}
            />
          ))}
        </tbody>
      </table>
    </TableScroll>
  );
}
