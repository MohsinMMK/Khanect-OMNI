import { useFieldContext } from "../form-hook";
import { Field, FieldErrors, FieldLabel } from "../field";
import { Input } from "@khanect/ui";

interface Props {
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "password" | "tel";
  autoComplete?: string;
}

export function TextField({ label, placeholder, type = "text", autoComplete }: Props) {
  const field = useFieldContext<string>();
  const isInvalid = field.state.meta.isTouched && field.state.meta.errors.length > 0;

  return (
    <Field invalid={isInvalid}>
      <FieldLabel>{label}</FieldLabel>
      <Input
        value={field.state.value}
        onChange={(e) => field.handleChange(e.target.value)}
        onBlur={field.handleBlur}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={isInvalid}
      />
      {isInvalid && <FieldErrors errors={field.state.meta.errors} />}
    </Field>
  );
}
