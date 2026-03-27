/**
 * Server-only billing data helpers for web-vite (TanStack Start).
 *
 * Adapted from legacy billing data layer.
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */
import { createSupabaseServerClient } from '../supabase/server';
// ---------------------------------------------------------------------------
// fetchTenantBilling
// ---------------------------------------------------------------------------
/**
 * Returns billing records (invoices) for a tenant,
 * explicitly scoped to `tenantId`.
 *
 * Throws if `tenantId` is empty — callers must supply a resolved tenant context.
 */
export async function fetchTenantBilling(ctx) {
    if (!ctx.tenantId) {
        throw new Error('tenantId is required for billing queries');
    }
    const supabase = createSupabaseServerClient();
    const warnings = [];
    const { data, error } = await supabase
        .from('invoices')
        .select('id, tenant_id, patient_id, patient_name, description, amount, status, created_at')
        .eq('tenant_id', ctx.tenantId)
        .order('created_at', { ascending: false })
        .limit(200);
    if (error) {
        warnings.push('billing');
    }
    const rows = (data ?? []);
    const records = rows.map((row) => ({
        id: row.id,
        patientName: row.patient_name ?? 'Unknown',
        description: row.description,
        amount: row.amount ?? 0,
        status: row.status ?? 'pending',
        createdAt: row.created_at,
    }));
    return {
        records,
        warning: warnings.length > 0 ? 'Some billing data could not be loaded.' : null,
    };
}
