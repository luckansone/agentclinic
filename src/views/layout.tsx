import { html } from "hono/html";
import type { PropsWithChildren } from "hono/jsx";
import { Footer } from "./footer.js";
import { Header } from "./header.js";
import { Main } from "./main.js";

export function Layout({
  title,
  children,
}: PropsWithChildren<{ title: string }>) {
  return html`<!DOCTYPE html>${(
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <body>
        <Header />
        <Main>{children}</Main>
        <Footer />
      </body>
    </html>
  )}`;
}
