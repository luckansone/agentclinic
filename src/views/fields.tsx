import type { PropsWithChildren } from "hono/jsx";

type FieldErrorProps = { name: string; error?: string };

function FieldError({ name, error }: FieldErrorProps) {
  if (!error) return null;
  return (
    <span class="field-error" id={`${name}-error`}>
      {error}
    </span>
  );
}

/** Links a field to its message, so that screen readers read both. */
function errorAttributes(name: string, error?: string) {
  if (!error) return {};
  return { "aria-invalid": "true", "aria-describedby": `${name}-error` } as const;
}

type TextFieldProps = {
  name: string;
  label: string;
  value: string;
  multiline?: boolean;
  error?: string;
};

export function TextField(props: TextFieldProps) {
  const { name, label, value, multiline, error } = props;
  const attributes = {
    name,
    id: name,
    ...errorAttributes(name, error),
    required: true,
  };
  return (
    <div class="field">
      <label for={name}>{label}</label>
      <FieldError name={name} error={error} />
      {multiline ? (
        <textarea {...attributes} rows={4}>
          {value}
        </textarea>
      ) : (
        <input type="text" {...attributes} value={value} />
      )}
    </div>
  );
}

type CheckboxesProps = {
  name: string;
  label: string;
  options: { id: number; name: string }[];
  /** The values that are ticked. */
  chosen: string[];
  error?: string;
};

export function Checkboxes(props: CheckboxesProps) {
  const { name, label, options, chosen, error } = props;
  if (options.length === 0) return null;
  return (
    <fieldset aria-describedby={error && `${name}-error`}>
      <legend>{label}</legend>
      <FieldError name={name} error={error} />
      <div class="choices">
        {options.map((option) => (
          <label>
            <input
              type="checkbox"
              name={name}
              value={String(option.id)}
              checked={chosen.includes(String(option.id))}
            />
            {option.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type SelectFieldProps = PropsWithChildren<{
  name: string;
  label: string;
  /** What the list says before anything is chosen. */
  prompt: string;
  error?: string;
}>;

/** A list to choose from. Its children are the options. */
export function SelectField(props: SelectFieldProps) {
  const { name, label, prompt, error, children } = props;
  return (
    <div class="field">
      <label for={name}>{label}</label>
      <FieldError name={name} error={error} />
      <select name={name} id={name} required {...errorAttributes(name, error)}>
        <option value="">{prompt}</option>
        {children}
      </select>
    </div>
  );
}
