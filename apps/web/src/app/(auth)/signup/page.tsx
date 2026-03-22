'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeSlash, CircleNotch } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Field, FieldGroup, FieldLabel, FieldError } from '@/components/ui/field'
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  InputGroupButton,
} from '@/components/ui/input-group'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { signUpWithTenant } from '@/features/auth/services/clientAuthService'
import { fetchActiveTenants } from '@/features/auth/services/clientTenantService'
import type { ActiveTenant } from '@/features/auth/types/auth'

const signupSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  tenantId: z.string().min(1, 'Please select an organization'),
})

type SignupFormValues = z.infer<typeof signupSchema>

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [tenants, setTenants] = useState<ActiveTenant[]>([])
  const [tenantsLoading, setTenantsLoading] = useState(true)
  const [tenantsError, setTenantsError] = useState<string | null>(null)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onTouched',
  })

  useEffect(() => {
    let mounted = true

    async function loadTenants() {
      try {
        const data = await fetchActiveTenants()
        if (!mounted) return
        setTenants(data)
        if (data.length === 1) setValue('tenantId', data[0].id)
      } catch (err) {
        if (!mounted) return
        setTenantsError(err instanceof Error ? err.message : 'Failed to load organizations')
      } finally {
        if (mounted) setTenantsLoading(false)
      }
    }

    void loadTenants()
    return () => {
      mounted = false
    }
  }, [setValue])

  async function onSubmit(values: SignupFormValues) {
    setServerError(null)
    try {
      await signUpWithTenant({
        email: values.email,
        password: values.password,
        fullName: values.fullName,
        tenantId: values.tenantId,
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      })
      router.push('/login?message=Check your email to confirm your account')
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to create account')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Heading */}
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-white">Sign Up Account</h2>
        <p className="mt-1.5 text-sm text-white/50">
          Enter your personal data to create your account.
        </p>
      </div>

      {/* Server errors */}
      {serverError && (
        <Alert variant="destructive">
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}
      {tenantsError && (
        <Alert variant="destructive">
          <AlertDescription>{tenantsError}</AlertDescription>
        </Alert>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-1">
        <FieldGroup>
          <Field data-invalid={isSubmitted && !!errors.fullName}>
            <FieldLabel htmlFor="fullName" className="text-white/70 text-xs">
              Full Name
            </FieldLabel>
            <Input
              id="fullName"
              type="text"
              placeholder="eg. Dr. Jane Smith"
              autoComplete="name"
              aria-invalid={isSubmitted && !!errors.fullName}
              {...register('fullName')}
            />
            <FieldError>{errors.fullName?.message}</FieldError>
          </Field>

          <Field data-invalid={isSubmitted && !!errors.email}>
            <FieldLabel htmlFor="email" className="text-white/70 text-xs">
              Email
            </FieldLabel>
            <Input
              id="email"
              type="email"
              placeholder="eg. john@hospital.com"
              autoComplete="email"
              aria-invalid={isSubmitted && !!errors.email}
              {...register('email')}
            />
            <FieldError>{errors.email?.message}</FieldError>
          </Field>

          <Field data-invalid={isSubmitted && !!errors.password}>
            <FieldLabel htmlFor="password" className="text-white/70 text-xs">
              Password
            </FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete="new-password"
                aria-invalid={isSubmitted && !!errors.password}
                {...register('password')}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeSlash /> : <Eye />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <FieldError>{errors.password?.message}</FieldError>
          </Field>

          <Field data-invalid={isSubmitted && !!errors.tenantId}>
            <FieldLabel htmlFor="tenantId" className="text-white/70 text-xs">
              Organization
            </FieldLabel>
            {tenantsLoading ? (
              <Skeleton className="h-8 w-full rounded-lg" />
            ) : (
              <Controller
                control={control}
                name="tenantId"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={!!tenantsError || tenants.length === 0}
                  >
                    <SelectTrigger
                      id="tenantId"
                      aria-invalid={isSubmitted && !!errors.tenantId}
                    >
                      <SelectValue placeholder="Select organization" />
                    </SelectTrigger>
                    <SelectContent>
                      {tenants.map((tenant) => (
                        <SelectItem key={tenant.id} value={tenant.id}>
                          {tenant.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            )}
            {!tenantsLoading && !tenantsError && tenants.length === 0 && (
              <FieldError>No active organizations available for signup.</FieldError>
            )}
            <FieldError>{errors.tenantId?.message}</FieldError>
          </Field>
        </FieldGroup>

        <Button
          type="submit"
          className="mt-5 w-full"
          disabled={isSubmitting || tenantsLoading || !!tenantsError || tenants.length === 0}
        >
          {isSubmitting ? (
            <>
              <CircleNotch data-icon="inline-start" className="animate-spin" />
              Creating account…
            </>
          ) : (
            'Sign Up'
          )}
        </Button>
      </form>

      <Separator />

      <p className="text-center text-sm text-white/40">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-semibold text-white/80 hover:text-white transition-colors"
        >
          Log in
        </Link>
      </p>
    </div>
  )
}
