/**
 * Server-only compliance data helpers for web-vite (TanStack Start).
 *
 * Adapted from legacy compliance data layer.
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */
import { createSupabaseServerClient } from '../supabase/server';
// ---------------------------------------------------------------------------
// fetchTenantCompliance
// ---------------------------------------------------------------------------
/**
 * Returns compliance items for a tenant,
 * explicitly scoped to `tenantId`.
 *
 * Throws if `tenantId` is empty — callers must supply a resolved tenant context.
 */
export async function fetchTenantCompliance(ctx) {
    if (!ctx.tenantId) {
        throw new Error('tenantId is required for compliance queries');
    }
    const supabase = createSupabaseServerClient();
    const warnings = [];
    const { data, error } = await supabase
        .from('compliance_items')
        .select('id, tenant_id, category, title, description, status, last_checked, due_date')
        .eq('tenant_id', ctx.tenantId)
        .order('due_date', { ascending: true })
        .limit(200);
    if (error) {
        warnings.push('compliance');
    }
    const rows = (data ?? []);
    const items = rows.map((row) => ({
        id: row.id,
        category: row.category ?? 'General',
        title: row.title ?? 'Untitled',
        description: row.description,
        status: row.status ?? 'pending_review',
        lastChecked: row.last_checked ?? row.due_date ?? new Date().toISOString(),
        dueDate: row.due_date ?? new Date().toISOString().split('T')[0],
    }));
    return {
        items,
        warning: warnings.length > 0 ? 'Some compliance data could not be loaded.' : null,
    };
}
