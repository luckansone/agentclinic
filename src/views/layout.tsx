import { html } from "hono/html";
import type { PropsWithChildren } from "hono/jsx";
import { clinicName } from "../clinic.js";
import { Footer } from "./footer.js";
import { Header } from "./header.js";
import { Main } from "./main.js";

type LayoutProps = PropsWithChildren<{
  /** Leave out on the home page, which is titled with the clinic's name. */
  title?: string;
  /** Leave out when the page is not in the navigation. */
  currentPath?: string;
}>;

export function Layout({ title, currentPath, children }: LayoutProps) {
  return html`<!DOCTYPE html>${(
    <html lang="en" data-theme="light">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title ? `${title} – ${clinicName}` : clinicName}</title>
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
