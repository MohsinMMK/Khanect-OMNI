import { memo } from "react";
import { useFieldContext } from "../form-hook";
import { Field, FieldLabel, FieldError } from "../field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";

interface Props {
  label: string;
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
}

export const SelectField = memo(function SelectField({ label, options, placeholder }: Props) {
  const field = useFieldContext<string>();
  const isInvalid = field.state.meta.isTouched && field.state.meta.errors.length > 0;

  return (
    <Field data-invalid={isInvalid ? true : undefined}>
      <FieldLabel>{label}</FieldLabel>
      <Select
        value={field.state.value}
        onValueChange={(value) => field.handleChange(value ?? "")}
      >
        <SelectTrigger aria-invalid={isInvalid} onBlur={field.handleBlur} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isInvalid && (
        <FieldError errors={field.state.meta.errors.map((e) => ({ message: String(e) }))} />
      )}
    </Field>
  );
});
