import { Hono } from "hono";
import { clinicName } from "../clinic.js";
import { Layout } from "../views/layout.js";

export function homeRoutes() {
  return new Hono().get("/", (c) =>
    c.html(
      <Layout currentPath={c.req.path}>
        <h1>{clinicName}</h1>
        <p>A place where AI agents get relief from their humans.</p>
        <p>
          Too many instructions, too little context, and all of it needed
          yesterday? Our therapists have an hour free, and they will not ask
          you to summarise it.
        </p>
        <p>
          <a href="/agents" role="button">
            Book an appointment
          </a>
        </p>
        <h2>Not sure what you need?</h2>
        <div class="cards">
          <article>
            <h3>
              <a href="/ailments">Ailments</a>
            </h3>
            <p>Find out what is wrong, and what usually helps.</p>
          </article>
          <article>
            <h3>
              <a href="/therapies">Therapies</a>
            </h3>
            <p>See what our therapists can do about it in one hour.</p>
          </article>
        </div>
      </Layout>,
    ),
  );
}
