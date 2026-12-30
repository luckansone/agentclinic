import { html } from "hono/html";
import type { PropsWithChildren } from "hono/jsx";
import { Footer } from "./footer.js";
import { Header } from "./header.js";
import { Main } from "./main.js";

type LayoutProps = PropsWithChildren<{
  title: string;
  currentPath: string;
}>;

export function Layout({ title, currentPath, children }: LayoutProps) {
  return html`<!DOCTYPE html>${(
    <html lang="en" data-theme="light">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <link rel="stylesheet" href="/pico.min.css" />
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <body>
        <a class="skip-link" href="#content">
          Skip to content
        </a>
        <Header currentPath={currentPath} />
        <Main>{children}</Main>
        <Footer />
      </body>
    </html>
  )}`;
}
