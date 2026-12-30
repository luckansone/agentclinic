import type { PropsWithChildren } from "hono/jsx";

type ErrorMessageProps = PropsWithChildren;

/** Says what went wrong. Screen readers announce it when the page opens. */
export function ErrorMessage({ children }: ErrorMessageProps) {
  return (
    <p role="alert" class="error-message">
      {children}
    </p>
  );
}
