import { sections } from "../sections.js";

const links = [{ name: "Home", path: "/" }, ...sections];

/** "page" for the page itself, "true" for the section a page belongs to. */
function current(path: string, currentPath = "") {
  if (path === currentPath) return "page";
  return currentPath.startsWith(`${path}/`) ? "true" : undefined;
}

type NavigationProps = {
  currentPath?: string;
};

export function Navigation({ currentPath }: NavigationProps) {
  return (
    <nav aria-label="Main">
      <ul>
        {links.map(({ name, path }) => (
          <li>
            <a href={path} aria-current={current(path, currentPath)}>
              {name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
