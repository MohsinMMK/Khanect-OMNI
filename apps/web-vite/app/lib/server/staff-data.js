/**
 * Server-only staff data helpers for web-vite (TanStack Start).
 *
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */
import { createSupabaseServerClient } from '../supabase/server';
/**
 * Returns staff members list scoped to the given tenantId.
 *
 * Throws if `tenantId` is empty.
 */
export async function fetchTenantStaff({ tenantId, limit = 300, }) {
    if (!tenantId) {
        throw new Error('tenantId is required for staff queries');
    }
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, email, role, role_override, created_at')
        .eq('tenant_id', tenantId)
        .order('first_name', { ascending: true })
        .limit(limit);
    if (error) {
        throw new Error(`Failed to fetch staff: ${error.message}`);
    }
    const rows = (data ?? []);
    return rows.map((row) => ({
        id: row.id,
        first_name: row.first_name ?? '',
        last_name: row.last_name ?? '',
        email: row.email ?? '',
        role: row.role ?? '',
        role_override: row.role_override ?? undefined,
        created_at: row.created_at,
    }));
}
