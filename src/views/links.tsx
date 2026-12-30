type LinksProps = {
  /** The page with one article per item, such as "/therapies". */
  page: string;
  items: { id: number; name: string }[];
};

/** Names separated by commas, each leading to its item on a list page. */
export function Links({ page, items }: LinksProps) {
  return (
    <>
      {items.map(({ id, name }, index) => (
        <>
          {index > 0 && ", "}
          <a href={`${page}#${page.slice(1)}-${id}`}>{name}</a>
        </>
      ))}
    </>
  );
}
