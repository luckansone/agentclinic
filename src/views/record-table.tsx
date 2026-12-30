type RecordTableProps = {
  name: string;
  columns: string[];
  rows: string[][];
};

/** Records that are only shown. A wide table scrolls inside its own box. */
export function RecordTable({ name, columns, rows }: RecordTableProps) {
  const id = `${name.toLowerCase()}-table`;
  return (
    <section>
      <h2 id={id}>{name}</h2>
      {rows.length === 0 ? (
        <p>No {name.toLowerCase()} yet.</p>
      ) : (
        <div
          class="table-scroll"
          role="region"
          aria-labelledby={id}
          tabindex={0}
        >
          <table>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th scope="col">{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((cells) => (
                <tr>
                  {cells.map((cell) => (
                    <td>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
