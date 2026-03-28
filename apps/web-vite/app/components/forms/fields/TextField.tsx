import { useFieldContext } from '../form-hook'
import { Field, FieldLabel, FieldError } from '../field'

interface Props {
  label: string
  placeholder?: string
  type?: 'text' | 'email' | 'password' | 'tel'
  autoComplete?: string
}

export function TextField({ label, placeholder, type = 'text', autoComplete }: Props) {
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
      <input
        value={field.state.value}
        onChange={(e) => field.handleChange(e.target.value)}
        onBlur={field.handleBlur}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
      />
      {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
        <FieldError
          errors={field.state.meta.errors.map((e) => ({ message: String(e) }))}
        />
      )}
    </Field>
  )
}
