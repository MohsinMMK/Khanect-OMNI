'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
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
import { Separator } from '@/components/ui/separator'
import { signInWithPassword } from '@/features/auth/services/clientAuthService'
import { createClient } from '@/lib/supabase/client'

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}

function LoginForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const message = searchParams.get('message')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
  })

  async function onSubmit(values: LoginFormValues) {
    setServerError(null)
    try {
      await signInWithPassword({ email: values.email, password: values.password })
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('is_super_admin')
          .eq('id', user.id)
          .single()
        const isSuperAdmin = profile?.is_super_admin === true
        router.push(isSuperAdmin ? '/platform' : '/dashboard')
      } else {
        router.push('/dashboard')
      }
      router.refresh()
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to sign in')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Heading */}
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-white">Sign In Account</h2>
        <p className="mt-1.5 text-sm text-white/50">
          Enter your credentials to access your account.
        </p>
      </div>

      {/* Messages */}
      {message && (
        <Alert>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}
      {serverError && (
        <Alert variant="destructive">
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-1">
        <FieldGroup>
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
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="password" className="text-white/70 text-xs">
                Password
              </FieldLabel>
              <Link
                href="/forgot-password"
                className="text-xs text-white/40 hover:text-white/70 transition-colors"
                tabIndex={-1}
              >
                Forgot password?
              </Link>
            </div>
            <InputGroup>
              <InputGroupInput
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete="current-password"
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
        </FieldGroup>

        <Button type="submit" className="mt-5 w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <CircleNotch data-icon="inline-start" className="animate-spin" />
              Signing in…
            </>
          ) : (
            'Sign In'
          )}
        </Button>
      </form>

      <Separator />

      <p className="text-center text-sm text-white/40">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="font-semibold text-white/80 hover:text-white transition-colors">
          Sign up
        </Link>
      </p>
    </div>
  )
}
