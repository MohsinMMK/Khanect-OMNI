import { useFieldContext } from '../form-hook'
import { Field, FieldLabel, FieldError } from '../field'

interface Props {
  label: string
  options: Array<{ value: string; label: string }>
  placeholder?: string
}

export function SelectField({ label, options, placeholder }: Props) {
  const field = useFieldContext<string>()
  return (
    <Field
      data-invalid={
        field.state.meta.isTouched && field.state.meta.errors.length > 0
          ? true
          : undefined
      }
    >
      <FieldLabel>{label}</FieldLabel>
      <select
        value={field.state.value}
        onChange={(e) => field.handleChange(e.target.value)}
        onBlur={field.handleBlur}
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
        <FieldError
          errors={field.state.meta.errors.map((e) => ({ message: String(e) }))}
        />
      )}
    </Field>
  )
}
