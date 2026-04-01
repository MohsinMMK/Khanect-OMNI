/**
 * Tenant context middleware for protected server functions.
 *
 * Enforces that every protected server function has a resolved tenant context
 * (userId, tenantId, role) before the handler executes. Mirrors the
 * `enforceTenantContext` pattern from the legacy tRPC `tenantProcedure`.
 */

import { createMiddleware } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'
import { createSupabaseServerClient } from '../../supabase/server'
import { resolveEffectiveRole } from '../../auth/role-capabilities'

export interface TenantFunctionContext {
  userId: string
  tenantId: string
  role: string
  isSuperAdmin: boolean
}

interface ProfileRow {
  tenant_id: string | null
  role: string | null
  is_super_admin: boolean | null
}

// Track if config is missing to avoid repeated errors
let configErrorLogged = false

/**
 * Resolves and validates tenant context from the current request session.
 * Returns null when user is unauthenticated.
 */
async function resolveTenantContextFromCookie(
  cookieHeader?: string,
): Promise<TenantFunctionContext | null> {
  // Check env vars first to provide better error message
  const supabaseUrl = (import.meta.env as Record<string, string | undefined>).VITE_SUPABASE_URL
  const supabaseAnonKey = (import.meta.env as Record<string, string | undefined>).VITE_SUPABASE_ANON_KEY
  
  if (!supabaseUrl || !supabaseAnonKey) {
    if (!configErrorLogged) {
      console.error('[tenant-context] Supabase configuration missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local')
      configErrorLogged = true
    }
    return null
  }
  
  const supabase = await createSupabaseServerClient(cookieHeader)

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return null
  }

  const { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .select('tenant_id, role, is_super_admin')
    .eq('id', user.id)
    .single()

  if (profileError || !profileData) {
    throw new Error('Tenant context is required')
  }

  const profile = profileData as ProfileRow

  if (!profile.tenant_id || !profile.role) {
    throw new Error('Tenant context is required')
  }

  const effectiveRole = resolveEffectiveRole({ role: profile.role }) ?? profile.role

  return {
    userId: user.id,
    tenantId: profile.tenant_id,
    role: effectiveRole,
    isSuperAdmin: profile.is_super_admin ?? false,
  }
}

/**
 * Shared middleware for server functions that require an authenticated
 * tenant context. Injects `{ userId, tenantId, role, isSuperAdmin }` into
 * the server-side context for downstream handlers.
 * 
 * Throws a serialized error for unauthenticated users.
 */
export const tenantFunctionMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const cookieHeader = getRequestHeader('cookie')
    const tenantCtx = await resolveTenantContextFromCookie(cookieHeader ?? undefined)
    
    // If no context (unauthenticated or config error), throw a structured error
    if (!tenantCtx) {
      // Throw a plain object that can be serialized as JSON
      const error = new Error('Unauthorized: No valid session found')
      ;(error as Error & { statusCode: number }).statusCode = 401
      throw error
    }
    
    return next({ context: tenantCtx })
  },
)
