'use client'

import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, CircleNotch } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FieldGroup, Field, FieldLabel, FieldError } from '@/components/ui/field'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { getWebTrpcClient } from '@/lib/trpc/client'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens only'),
  planType: z.enum(['trial', 'starter', 'pro']),
})

type FormValues = z.infer<typeof schema>

type Props = {
  onSuccess: () => void
}

export function CreateHospitalDialog({ onSuccess }: Props) {
  const [open, setOpen] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      planType: 'trial',
    },
  })

  const onSubmit = async (values: FormValues) => {
    setServerError(null)
    try {
      await getWebTrpcClient().platform.createHospital.mutate(values)
      reset()
      setOpen(false)
      onSuccess()
    } catch (e: unknown) {
      setServerError(e instanceof Error ? e.message : 'Failed to create hospital')
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus data-icon="inline-start" />
        Create Hospital
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Hospital</DialogTitle>
        </DialogHeader>

        {serverError && (
          <Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input {...register('name')} placeholder="Hospital name" />
              <FieldError errors={errors.name ? [errors.name] : []} />
            </Field>

            <Field>
              <FieldLabel>Slug</FieldLabel>
              <Input {...register('slug')} placeholder="hospital-slug" />
              <FieldError errors={errors.slug ? [errors.slug] : []} />
            </Field>

            <Field>
              <FieldLabel>Plan</FieldLabel>
              <Controller
                name="planType"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select plan" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="trial">Trial</SelectItem>
                      <SelectItem value="starter">Starter</SelectItem>
                      <SelectItem value="pro">Pro</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError errors={errors.planType ? [errors.planType] : []} />
            </Field>
          </FieldGroup>

          <div className="mt-4 flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <CircleNotch data-icon="inline-start" className="animate-spin" />}
              Create Hospital
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
