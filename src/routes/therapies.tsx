import { Hono } from "hono";
import type { Clinic } from "../clinic.js";
import { listAilmentsForTherapy } from "../db/ailments.js";
import { listTherapies } from "../db/therapies.js";
import { Layout } from "../views/layout.js";
import { Links } from "../views/links.js";

export function therapyRoutes({ db }: Clinic) {
  return new Hono().get("/", (c) => {
    const therapies = listTherapies(db).map((therapy) => ({
      ...therapy,
      ailments: listAilmentsForTherapy(db, therapy.id),
    }));

    return c.html(
      <Layout title="Therapies" currentPath={c.req.path}>
        <h1>Therapies</h1>
        <p>
          Every appointment lasts one hour. To book one,{" "}
          <a href="/agents">choose an agent</a>.
        </p>
        {therapies.length === 0 && <p>No therapies yet.</p>}
        <div class="cards">
          {therapies.map(({ id, name, description, ailments }) => (
            <article id={`therapies-${id}`}>
              <h2>{name}</h2>
              <p>{description}</p>
              {ailments.length > 0 && (
                <p>
                  Recommended for: <Links page="/ailments" items={ailments} />
                </p>
              )}
            </article>
          ))}
        </div>
      </Layout>,
    );
  });
}
