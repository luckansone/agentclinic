import type { PropsWithChildren } from "hono/jsx";

type MainProps = PropsWithChildren;

export function Main({ children }: MainProps) {
  return (
    <main id="content" tabindex={-1} class="container site-main">
      {children}
    </main>
  );
}
