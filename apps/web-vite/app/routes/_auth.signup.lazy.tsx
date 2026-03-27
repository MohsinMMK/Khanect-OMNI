import { useState, useEffect } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { createFileRoute } from '@tanstack/react-router'
import { createClient } from '@supabase/supabase-js'
import { Eye, EyeSlash, CircleNotch } from '@phosphor-icons/react'
import * as v from 'valibot'

// Simple Valibot schema for form validation
const signupSchema = v.object({
  fullName: v.pipe(v.string(), v.minLength(2, 'Full name must be at least 2 characters')),
  email: v.pipe(v.string(), v.minLength(1, 'Email is required'), v.email('Enter a valid email')),
  password: v.pipe(v.string(), v.minLength(6, 'Password must be at least 6 characters')),
  tenantId: v.pipe(v.string(), v.minLength(1, 'Please select an organization')),
})

type SignupFormValues = v.InferOutput<typeof signupSchema>

interface ActiveTenant {
  id: string
  name: string
}

export const Route = createFileRoute('/_auth/signup')({
  component: SignupPage,
})

function SignupPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [tenants, setTenants] = useState<ActiveTenant[]>([])
  const [tenantsLoading, setTenantsLoading] = useState(true)
  const [tenantsError, setTenantsError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedTenant, setSelectedTenant] = useState('')
  const navigate = useNavigate()

  // Load active tenants on mount
  useEffect(() => {
    let mounted = true

    async function loadTenants() {
      try {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
        const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

        if (!supabaseUrl || !supabaseKey) {
          throw new Error('Supabase configuration missing')
        }

        const supabase = createClient(supabaseUrl, supabaseKey)
        const { data, error } = await supabase
          .from('tenants')
          .select('id, name')
          .eq('is_active', true)
          .order('name')

        if (error) throw error
        
        if (!mounted) return
        setTenants(data || [])
        if (data && data.length === 1) {
          setSelectedTenant(data[0].id)
        }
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
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setServerError(null)
    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)
    const fullName = formData.get('fullName') as string
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const tenantId = selectedTenant

    // Client-side validation
    const result = v.safeParse(signupSchema, { fullName, email, password, tenantId })
    if (!result.success) {
      setServerError(result.issues[0]?.message || 'Invalid input')
      setIsSubmitting(false)
      return
    }

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

      if (!supabaseUrl || !supabaseKey) {
        throw new Error('Supabase configuration missing')
      }

      const supabase = createClient(supabaseUrl, supabaseKey)
      
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            tenant_id: tenantId,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) {
        throw error
      }

      navigate({ to: '/login', search: { message: 'Check your email to confirm your account' } })
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to create account')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="p-6 flex flex-col gap-6">
      {/* Heading */}
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-foreground">Sign Up Account</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Enter your personal data to create your account.
        </p>
      </div>

      {/* Error messages */}
      {serverError && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
          {serverError}
        </div>
      )}
      {tenantsError && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
          {tenantsError}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="fullName" className="text-xs text-muted-foreground">
            Full Name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            placeholder="eg. Dr. Jane Smith"
            autoComplete="name"
            required
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-xs text-muted-foreground">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="eg. john@hospital.com"
            autoComplete="email"
            required
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-xs text-muted-foreground">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              autoComplete="new-password"
              required
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeSlash size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="tenantId" className="text-xs text-muted-foreground">
            Organization
          </label>
          {tenantsLoading ? (
            <div className="h-9 w-full rounded-md border border-input bg-muted animate-pulse" />
          ) : (
            <select
              id="tenantId"
              name="tenantId"
              value={selectedTenant}
              onChange={(e) => setSelectedTenant(e.target.value)}
              required
              disabled={!!tenantsError || tenants.length === 0}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">Select organization</option>
              {tenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name}
                </option>
              ))}
            </select>
          )}
          {!tenantsLoading && !tenantsError && tenants.length === 0 && (
            <p className="text-xs text-destructive">No active organizations available for signup.</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || tenantsLoading || !!tenantsError || tenants.length === 0}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 mt-2 w-full"
        >
          {isSubmitting ? (
            <>
              <CircleNotch className="animate-spin" size={16} />
              Creating account…
            </>
          ) : (
            'Sign Up'
          )}
        </button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">or</span>
        </div>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-foreground hover:text-foreground/80 transition-colors"
        >
          Log in
        </Link>
      </p>
    </div>
  )
}
