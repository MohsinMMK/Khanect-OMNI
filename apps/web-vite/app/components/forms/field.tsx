import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Fieldset,
  FieldsetLegend,
} from "@khanect/ui";

export { Field, FieldDescription, FieldError, FieldLabel, Fieldset, FieldsetLegend };

/**
 * Normalises TanStack Form `meta.errors` (strings, Standard Schema issues or
 * arbitrary values) into a de-duplicated list of human-readable messages.
 */
export function getFieldErrorMessages(errors: ReadonlyArray<unknown>): string[] {
  const messages = errors
    .map((error) => {
      if (error == null) return "";
      if (typeof error === "string") return error;
      if (typeof error === "object" && "message" in error) {
        return String((error as { message: unknown }).message ?? "");
      }
      return String(error);
    })
    .filter((message) => message.length > 0);

  return [...new Set(messages)];
}

/**
 * coss `FieldError` has no `errors` prop: it renders its children and, with
 * `match`, is shown regardless of native validity so the form library controls
 * visibility. Renders nothing when there are no messages.
 */
export function FieldErrors({ errors }: { errors: ReadonlyArray<unknown> }) {
  const messages = getFieldErrorMessages(errors);
  if (messages.length === 0) return null;

  return (
    <FieldError match role="alert">
      {messages.length === 1 ? (
        messages[0]
      ) : (
        <ul className="ms-4 flex list-disc flex-col gap-1">
          {messages.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
    </FieldError>
  );
}
