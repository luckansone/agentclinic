import type { PropsWithChildren } from "hono/jsx";

type TableScrollProps = PropsWithChildren<{
  /** The id of the table's heading. */
  labelledBy: string;
}>;

/** A box in which a wide table scrolls, also with the keyboard. */
export function TableScroll({ labelledBy, children }: TableScrollProps) {
  return (
    <div
      class="table-scroll"
      role="region"
      aria-labelledby={labelledBy}
      tabindex={0}
    >
      {children}
    </div>
  );
}
