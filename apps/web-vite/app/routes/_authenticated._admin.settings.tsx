import { createFileRoute } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useAppForm } from '../components/forms/form-hook'
import { FieldGroup } from '../components/forms/field'
import { UpdateProfileInputSchema } from '@khanect/data-layer'
import { updateProfileServerFn, getProfileServerFn } from '../lib/server-fns/settings'

export const Route = createFileRoute('/_authenticated/_admin/settings')({
  loader: async () => {
    const profile = await getProfileServerFn()
    return { profile }
  },
  component: SettingsPage,
})

function SettingsPage() {
  const { profile } = Route.useLoaderData()
  const [saved, setSaved] = useState(false)

  const mutation = useMutation({
    mutationFn: (data: unknown) => updateProfileServerFn({ data }),
    onSuccess: () => {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    },
  })

  const form = useAppForm({
    defaultValues: {
      fullName: profile.fullName,
    },
    validators: {
      onChange: UpdateProfileInputSchema,
    },
    onSubmit: async ({ value }) => {
      await mutation.mutateAsync(value)
    },
  })

  return (
    <div className="p-4 max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your account and preferences</p>
      </div>

      <div className="bg-card rounded-lg border p-6">
        <h2 className="text-lg font-medium mb-4">Account Settings</h2>

        {mutation.error && (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive mb-4">
            {mutation.error.message}
          </div>
        )}

        {saved && (
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-700 mb-4">
            Profile updated successfully.
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
          className="space-y-4"
        >
          <FieldGroup>
            <form.AppField name="fullName">
              {(field) => (
                <field.TextField label="Name" placeholder="Enter your full name" />
              )}
            </form.AppField>
          </FieldGroup>

          <form.AppForm>
            <form.SubmitButton label="Save Changes" loadingLabel="Saving..." />
          </form.AppForm>
        </form>
      </div>
    </div>
  )
}
