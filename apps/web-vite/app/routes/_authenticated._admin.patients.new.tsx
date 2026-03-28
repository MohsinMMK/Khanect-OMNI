import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppForm } from '../components/forms/form-hook'
import { FieldGroup } from '../components/forms/field'
import { CreatePatientInputSchema, patientKeys } from '@khanect/data-layer'
import { createPatientServerFn } from '../lib/server-fns/patients'

// No loader needed for creation form
export const Route = createFileRoute('/_authenticated/_admin/patients/new')({
  component: NewPatientPage,
})

function NewPatientPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (data: unknown) => createPatientServerFn({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: patientKeys.list() })
      navigate({ to: '/patients' as any })
    },
  })

  const form = useAppForm({
    defaultValues: {
      first_name: '',
      last_name: '',
      date_of_birth: '',
      gender: '' as 'male' | 'female' | 'other' | 'prefer_not_to_say' | '',
      phone: '',
      email: '',
      abha_id: '',
      address: '',
      emergency_contact: '',
    },
    validators: {
      // Use the Valibot schema directly for client-side validation.
      // Type cast needed because the form's defaultValues include empty strings
      // for optional fields while the schema expects undefined for absent values.
      // Runtime behavior is correct: the schema validates as-is and produces
      // field-level errors for required fields on touch.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onChange: CreatePatientInputSchema as any,
    },
    onSubmit: async ({ value }) => {
      // Strip empty optional strings before sending
      const cleaned = Object.fromEntries(
        Object.entries(value).filter(([, val]) => val !== ''),
      )
      await mutation.mutateAsync(cleaned)
    },
  })

  return (
    <div className="p-4 max-w-2xl">
      <h1 className="text-2xl font-semibold mb-1">New Patient</h1>
      <p className="text-sm text-muted-foreground mb-6">
        Enter patient details to create a new record.
      </p>

      {mutation.error && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive mb-4">
          {mutation.error.message}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
        className="space-y-6"
      >
        <FieldGroup>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <form.AppField name="first_name">
              {(field) => (
                <field.TextField label="First Name" placeholder="Enter first name" />
              )}
            </form.AppField>
            <form.AppField name="last_name">
              {(field) => (
                <field.TextField label="Last Name" placeholder="Enter last name" />
              )}
            </form.AppField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <form.AppField name="date_of_birth">
              {(field) => (
                <field.TextField label="Date of Birth" placeholder="YYYY-MM-DD" />
              )}
            </form.AppField>
            <form.AppField name="gender">
              {(field) => (
                <field.SelectField
                  label="Gender"
                  placeholder="Select gender"
                  options={[
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' },
                    { value: 'other', label: 'Other' },
                    { value: 'prefer_not_to_say', label: 'Prefer not to say' },
                  ]}
                />
              )}
            </form.AppField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <form.AppField name="phone">
              {(field) => (
                <field.TextField label="Phone" type="tel" placeholder="Enter phone number" />
              )}
            </form.AppField>
            <form.AppField name="email">
              {(field) => (
                <field.TextField
                  label="Email"
                  type="email"
                  placeholder="Enter email address"
                />
              )}
            </form.AppField>
          </div>

          <form.AppField name="abha_id">
            {(field) => (
              <field.TextField label="ABHA ID" placeholder="Enter ABHA ID (optional)" />
            )}
          </form.AppField>

          <form.AppField name="address">
            {(field) => (
              <field.TextField label="Address" placeholder="Enter address (optional)" />
            )}
          </form.AppField>

          <form.AppField name="emergency_contact">
            {(field) => (
              <field.TextField
                label="Emergency Contact"
                placeholder="Enter emergency contact (optional)"
              />
            )}
          </form.AppField>
        </FieldGroup>

        <form.AppForm>
          <form.SubmitButton label="Create Patient" loadingLabel="Creating..." />
        </form.AppForm>
      </form>
    </div>
  )
}
