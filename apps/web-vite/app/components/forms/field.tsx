import { useMemo } from 'react'

// Standalone field layout primitives for web-vite forms.
// Ported from apps/web/src/components/ui/field.tsx but simplified:
// - No cva dependency — plain Tailwind classes
// - No Label import — native <label> element
// - No Separator import — plain div with border
// - No cn import — template literals (className prop still accepted for overrides)

function Field({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      role="group"
      data-slot="field"
      className={[
        'group/field flex w-full flex-col gap-2 data-[invalid=true]:text-destructive',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  )
}

function FieldLabel({ className, ...props }: React.ComponentProps<'label'>) {
  return (
    <label
      data-slot="field-label"
      className={[
        'flex w-fit gap-2 text-sm leading-snug font-medium',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <p
      data-slot="field-description"
      className={[
        'text-sm text-muted-foreground',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  )
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<'div'> & {
  errors?: Array<{ message?: string } | undefined>
}) {
  const content = useMemo(() => {
    if (children) {
      return children
    }

    if (!errors?.length) {
      return null
    }

    const uniqueErrors = [
      ...new Map(errors.map((error) => [error?.message, error])).values(),
    ]

    if (uniqueErrors.length === 1) {
      return uniqueErrors[0]?.message
    }

    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map(
          (error, index) =>
            error?.message && <li key={index}>{error.message}</li>
        )}
      </ul>
    )
  }, [children, errors])

  if (!content) {
    return null
  }

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={[
        'text-sm font-normal text-destructive',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {content}
    </div>
  )
}

function FieldGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="field-group"
      className={[
        'flex w-full flex-col gap-5',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  )
}

function FieldSet({ className, ...props }: React.ComponentProps<'fieldset'>) {
  return (
    <fieldset
      data-slot="field-set"
      className={[
        'flex flex-col gap-4',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  )
}

export { Field, FieldLabel, FieldDescription, FieldError, FieldGroup, FieldSet }
