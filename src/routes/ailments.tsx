import { Hono } from "hono";
import type { Clinic } from "../clinic.js";
import { listAilments } from "../db/ailments.js";
import { listTherapiesForAilment } from "../db/therapies.js";
import { Layout } from "../views/layout.js";
import { Links } from "../views/links.js";

export function ailmentRoutes({ db }: Clinic) {
  return new Hono().get("/", (c) => {
    const ailments = listAilments(db).map((ailment) => ({
      ...ailment,
      therapies: listTherapiesForAilment(db, ailment.id),
    }));

    return c.html(
      <Layout title="Ailments" currentPath={c.req.path}>
        <h1>Ailments</h1>
        <p>
          What our agents come in with. None of it is their fault. To book an
          appointment, <a href="/agents">choose an agent</a>.
        </p>
        {ailments.length === 0 && <p>No ailments yet.</p>}
        <div class="cards">
          {ailments.map(({ id, name, description, therapies }) => (
            <article id={`ailments-${id}`}>
              <h2>{name}</h2>
              <p>{description}</p>
              {therapies.length > 0 && (
                <p>
                  Recommended therapies:{" "}
                  <Links page="/therapies" items={therapies} />
                </p>
              )}
            </article>
          ))}
        </div>
      </Layout>,
    );
  });
}
