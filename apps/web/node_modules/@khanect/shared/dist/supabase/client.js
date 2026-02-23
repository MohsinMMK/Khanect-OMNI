import { createClient } from '@supabase/supabase-js';
/**
 * Create a typed Supabase client
 */
export function createSupabaseClient(supabaseUrl, supabaseKey, options) {
    return createClient(supabaseUrl, supabaseKey, options);
}
/**
 * Get the current user with tenant context
 */
export async function getCurrentUser(client) {
    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user)
        return { user: null, error };
    const { data: userData, error: userError } = await client
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();
    return { user: userData, error: userError };
}
/**
 * Get tenant-scoped query builder
 */
export function withTenant(query, tenantId) {
    return query.eq('tenant_id', tenantId);
}
