import { clinicName } from "../clinic.js";
import { Navigation } from "./navigation.js";

type HeaderProps = {
  currentPath?: string;
};

export function Header({ currentPath }: HeaderProps) {
  return (
    <header class="site-header">
      <div class="container">
        <a href="/">{clinicName}</a>
        <Navigation currentPath={currentPath} />
      </div>
    </header>
  );
}
