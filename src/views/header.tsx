import { clinicName } from "../clinic.js";

export function Header() {
  return (
    <header class="site-header">
      <a href="/">{clinicName}</a>
    </header>
  );
}
