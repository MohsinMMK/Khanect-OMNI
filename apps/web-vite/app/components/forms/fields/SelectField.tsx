import { useFieldContext } from "../form-hook";
import { Field, FieldErrors, FieldLabel } from "../field";
import { Select, SelectPopup, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";

interface Props {
  label: string;
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
}

export function SelectField({ label, options, placeholder }: Props) {
  const field = useFieldContext<string>();
  const isInvalid = field.state.meta.isTouched && field.state.meta.errors.length > 0;

  return (
    <Field invalid={isInvalid}>
      <FieldLabel>{label}</FieldLabel>
      <Select
        items={options}
        value={field.state.value}
        onValueChange={(value) => field.handleChange(value ?? "")}
      >
        <SelectTrigger aria-invalid={isInvalid} onBlur={field.handleBlur} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectPopup>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
      {isInvalid && <FieldErrors errors={field.state.meta.errors} />}
    </Field>
  );
}
