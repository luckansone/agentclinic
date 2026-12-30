import { clinicName } from "../clinic.js";

export function Footer() {
  return (
    <footer class="site-footer">
      <div class="container">
        <p>{clinicName} is a demo. All data is made up.</p>
      </div>
    </footer>
  );
}
