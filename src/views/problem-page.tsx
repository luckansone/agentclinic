import type { PropsWithChildren } from "hono/jsx";
import { Layout } from "./layout.js";

type ProblemPageProps = PropsWithChildren<{ title: string }>;

/** A page for when a request cannot be answered, with a way on. */
export function ProblemPage({ title, children }: ProblemPageProps) {
  return (
    <Layout title={title}>
      <h1>{title}</h1>
      <p>
        {children} <a href="/">Go to the home page</a>
      </p>
    </Layout>
  );
}
