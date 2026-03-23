/**
 * Tenant context utilities for RLS policy enforcement.
 *
 * The RLS policies depend on `app.current_tenant` being set.
 * This module provides utilities to set/clear the tenant context
 * before making database queries.
 */

import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Sets the tenant context for RLS policies.
 * This should be called before making tenant-scoped queries.
 */
export async function setTenantContext(
  supabase: SupabaseClient,
  tenantId: string | null
): Promise<void> {
  if (!tenantId) {
    // Clear the context if no tenant
    await supabase.rpc('clear_tenant_context')
    return
  }

  const { error } = await supabase.rpc('set_tenant_context', {
    tenant_id: tenantId,
  })

  if (error) {
    console.error('Failed to set tenant context:', error)
    throw new Error(`Failed to set tenant context: ${error.message}`)
  }
}

/**
 * Clears the tenant context.
 * Call this after completing tenant-scoped operations
 * or when switching tenants.
 */
export async function clearTenantContext(supabase: SupabaseClient): Promise<void> {
  const { error } = await supabase.rpc('clear_tenant_context')

  if (error) {
    console.error('Failed to clear tenant context:', error)
    // Non-fatal: don't throw to avoid disrupting request flow
  }
}

/**
 * Gets the current tenant from context.
 */
export async function getCurrentTenant(
  supabase: SupabaseClient
): Promise<string | null> {
  const { data, error } = await supabase.rpc('get_current_tenant')

  if (error) {
    console.error('Failed to get current tenant:', error)
    return null
  }

  return data as string | null
}

/**
 * Type for a function that receives a Supabase client with tenant context set.
 */
export type WithTenantCallback<T> = (supabase: SupabaseClient) => Promise<T>

/**
 * Executes a callback with the tenant context set.
 * Automatically clears the context after execution.
 */
export async function withTenantContext<T>(
  supabase: SupabaseClient,
  tenantId: string | null,
  callback: WithTenantCallback<T>
): Promise<T> {
  try {
    await setTenantContext(supabase, tenantId)
    return await callback(supabase)
  } finally {
    // Always clear context to prevent leakage between requests
    await clearTenantContext(supabase)
  }
}
