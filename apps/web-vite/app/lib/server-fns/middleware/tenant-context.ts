/**
 * Tenant context middleware for protected server functions.
 *
 * Enforces that every protected server function has a resolved tenant context
 * (userId, tenantId, role) before the handler executes. Mirrors the
 * `enforceTenantContext` pattern from the legacy tRPC `tenantProcedure`.
 */

import { createMiddleware } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'
import { redirect } from '@tanstack/react-router'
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

/**
 * Resolves and validates tenant context from the current request session.
 * Throws a redirect to /login when the user is unauthenticated.
 * Throws an error when the resolved context is missing tenantId or role.
 */
async function resolveTenantContextFromCookie(
  cookieHeader?: string,
): Promise<TenantFunctionContext> {
  const supabase = await createSupabaseServerClient(cookieHeader)

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    throw redirect({ to: '/login' as any, search: {} as any } as any)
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
 */
export const tenantFunctionMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const cookieHeader = getRequestHeader('cookie')
    const tenantCtx = await resolveTenantContextFromCookie(cookieHeader ?? undefined)
    return next({ context: tenantCtx })
  },
)

