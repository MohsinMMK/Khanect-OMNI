import { createClient } from '@/lib/supabase/client'
import type { SignInPayload, SignUpPayload } from '@/features/auth/types/auth'

export async function signInWithPassword(payload: SignInPayload) {
  const supabase = createClient()
  const { error } = await supabase.auth.signInWithPassword(payload)

  if (error) {
    throw new Error(error.message)
  }
}

export async function signUpWithTenant(payload: SignUpPayload) {
  const supabase = createClient()
  const { error } = await supabase.auth.signUp({
    email: payload.email,
    password: payload.password,
    options: {
      data: {
        full_name: payload.fullName,
        tenant_id: payload.tenantId,
      },
      emailRedirectTo: payload.emailRedirectTo,
    },
  })

  if (error) {
    throw new Error(error.message)
  }
}

export async function signOutUser() {
  const supabase = createClient()
  const { error } = await supabase.auth.signOut()

  if (error) {
    throw new Error(error.message)
  }
}
