'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { signUpWithTenant } from '@/features/auth/services/clientAuthService'
import { fetchActiveTenants } from '@/features/auth/services/clientTenantService'
import type { ActiveTenant } from '@/features/auth/types/auth'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [tenantId, setTenantId] = useState('')
  const [tenants, setTenants] = useState<ActiveTenant[]>([])
  const [error, setError] = useState<string | null>(null)
  const [tenantError, setTenantError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingTenants, setIsLoadingTenants] = useState(true)
  const router = useRouter()

  useEffect(() => {
    let isMounted = true

    async function loadTenants() {
      try {
        const tenantData = await fetchActiveTenants()
        if (!isMounted) {
          return
        }

        setTenants(tenantData)
        if (tenantData.length === 1) {
          setTenantId(tenantData[0].id)
        }
      } catch (loadTenantsError) {
        if (!isMounted) {
          return
        }

        setTenantError(
          loadTenantsError instanceof Error
            ? loadTenantsError.message
            : 'Failed to load organizations'
        )
      } finally {
        if (isMounted) {
          setIsLoadingTenants(false)
        }
      }
    }

    void loadTenants()

    return () => {
      isMounted = false
    }
  }, [])

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    if (!tenantId) {
      setError('Please select an organization')
      setIsLoading(false)
      return
    }

    try {
      await signUpWithTenant({
        email,
        password,
        fullName,
        tenantId,
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      })
      router.push('/login?message=Check your email to confirm your account')
    } catch (signupError) {
      setError(signupError instanceof Error ? signupError.message : 'Unable to create account')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/60 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-semibold">Create Account</CardTitle>
          <CardDescription>Join your organization on Khanect</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                type="text"
                placeholder="Dr. John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="tenant">Organization</Label>
              <Select
                value={tenantId}
                onValueChange={(value) => setTenantId(value ?? '')}
                disabled={isLoadingTenants}
              >
                <SelectTrigger>
                  <SelectValue>
                    {(value: unknown) => {
                      if (!value) return isLoadingTenants ? 'Loading...' : 'Select organization'
                      const tenant = tenants.find(t => t.id === value)
                      return tenant?.name ?? 'Select organization'
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {tenants.map((tenant) => (
                    <SelectItem key={tenant.id} value={tenant.id}>
                      {tenant.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {tenantError && (
              <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                {tenantError}
              </div>
            )}

            {!isLoadingTenants && !tenantError && tenants.length === 0 && (
              <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                No active organizations are available for signup.
              </div>
            )}

            {error && (
              <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading || isLoadingTenants || Boolean(tenantError) || tenants.length === 0}
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-4 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="text-accent hover:underline font-medium">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
