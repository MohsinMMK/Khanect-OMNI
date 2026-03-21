'use client'

import { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CircleNotch } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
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
  subscriptionStatus: z.enum(['active', 'inactive', 'trial']),
})

type FormValues = z.infer<typeof schema>

type HospitalInput = {
  id: string
  name: string
  slug: string
  subscriptionStatus: string
}

type Props = {
  hospital: HospitalInput
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function EditHospitalSheet({ hospital, open, onOpenChange, onSuccess }: Props) {
  const [serverError, setServerError] = useState<string | null>(null)
  const [isToggling, setIsToggling] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: hospital.name,
      slug: hospital.slug,
      subscriptionStatus: hospital.subscriptionStatus as 'active' | 'inactive' | 'trial',
    },
  })

  useEffect(() => {
    if (open) {
      reset({
        name: hospital.name,
        slug: hospital.slug,
        subscriptionStatus: hospital.subscriptionStatus as 'active' | 'inactive' | 'trial',
      })
      setServerError(null)
    }
  }, [open, hospital, reset])

  const onSubmit = async (values: FormValues) => {
    setServerError(null)
    try {
      await getWebTrpcClient().platform.updateHospital.mutate({ id: hospital.id, ...values })
      onOpenChange(false)
      onSuccess()
    } catch (e: unknown) {
      setServerError(e instanceof Error ? e.message : 'Failed to update hospital')
    }
  }

  const handleToggle = async () => {
    setIsToggling(true)
    setServerError(null)
    try {
      const isCurrentlyActive = hospital.subscriptionStatus === 'active'
      await getWebTrpcClient().platform.toggleHospitalActive.mutate({
        id: hospital.id,
        isActive: !isCurrentlyActive,
      })
      onOpenChange(false)
      onSuccess()
    } catch (e: unknown) {
      setServerError(e instanceof Error ? e.message : 'Failed to toggle hospital status')
    } finally {
      setIsToggling(false)
    }
  }

  const isActive = hospital.subscriptionStatus === 'active'

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Edit Hospital</SheetTitle>
        </SheetHeader>

        <div className="mt-4 flex flex-col gap-4">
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
                <FieldLabel>Status</FieldLabel>
                <Controller
                  name="subscriptionStatus"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="trial">Trial</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={errors.subscriptionStatus ? [errors.subscriptionStatus] : []} />
              </Field>
            </FieldGroup>

            <div className="mt-4 flex justify-between gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleToggle}
                disabled={isToggling || isSubmitting}
              >
                {isToggling && <CircleNotch className="mr-2 h-4 w-4 animate-spin" />}
                {isActive ? 'Deactivate' : 'Activate'}
              </Button>

              <Button type="submit" disabled={isSubmitting || isToggling}>
                {isSubmitting && <CircleNotch className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </div>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  )
}
