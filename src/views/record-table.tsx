import { TableScroll } from "./table-scroll.js";

type RecordTableProps = {
  name: string;
  /** Where the pages for adding and editing are, such as "/dashboard/agents". */
  path: string;
  /** Completes "Add ...". */
  one: string;
  /** The columns after the name, and what is in them. */
  columns: string[];
  rows: { id: number; name: string; cells: string[] }[];
};

/** Records with links to edit them, beside the name so that phones show them. */
export function RecordTable(props: RecordTableProps) {
  const { name, path, one, columns, rows } = props;
  const headingId = `${name.toLowerCase()}-table`;
  return (
    <section>
      <h2 id={headingId}>{name}</h2>
      <p class="action-link">
        <a href={`${path}/new`}>Add {one}</a>
      </p>
      {rows.length === 0 ? (
        <p>No {name.toLowerCase()} yet.</p>
      ) : (
        <TableScroll labelledBy={headingId}>
          <table class="records" aria-labelledby={headingId}>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Change</th>
                {columns.map((column) => (
                  <th scope="col">{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ id, name, cells }) => (
                <tr>
                  <td>{name}</td>
                  <td class="action-link">
                    <a href={`${path}/${id}/edit`} aria-label={`Edit ${name}`}>
                      Edit
                    </a>
                  </td>
                  {cells.map((cell) => (
                    <td>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      )}
    </section>
  );
}
