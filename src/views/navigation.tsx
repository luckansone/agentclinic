import { sections } from "../sections.js";

const links = [{ name: "Home", path: "/" }, ...sections];

type NavigationProps = {
  currentPath?: string;
};

export function Navigation({ currentPath }: NavigationProps) {
  return (
    <nav aria-label="Main">
      <ul>
        {links.map(({ name, path }) => (
          <li>
            <a
              href={path}
              aria-current={path === currentPath ? "page" : undefined}
            >
              {name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
