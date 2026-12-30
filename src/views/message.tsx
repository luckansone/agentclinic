import type { PropsWithChildren } from "hono/jsx";

type MessageProps = PropsWithChildren<{
  /** For linking a field to the message. */
  id?: string;
}>;

/** Says what went wrong. Screen readers announce it when the page opens. */
export function ErrorMessage({ id, children }: MessageProps) {
  return (
    <p role="alert" id={id} class="error-message">
      {children}
    </p>
  );
}

/** Says that something worked. */
export function SuccessMessage({ children }: MessageProps) {
  return (
    <p role="status" class="success-message">
      {children}
    </p>
  );
}
