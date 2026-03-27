/**
 * Server-only platform data helpers for web-vite (TanStack Start).
 *
 * These are cross-tenant queries for super admin use only.
 * No tenant_id filtering is applied — they operate across all tenants.
 *
 * This file is server-only. Do not import it in client components.
 */
import { createSupabaseServerClient } from '../supabase/server';
// ============================================================================
// fetchAllHospitals (cross-tenant)
// ============================================================================
/**
 * Returns all hospitals across all tenants.
 * Cross-tenant query — no tenant_id filtering.
 */
export async function fetchAllHospitals() {
    const supabase = createSupabaseServerClient();
    const { data: tenants, error } = await supabase
        .from('tenants')
        .select('id, name, slug, plan_type, is_active, is_verified, inserted_at')
        .order('inserted_at', { ascending: false });
    if (error) {
        throw new Error(`Failed to load hospitals: ${error.message}`);
    }
    if (!tenants || tenants.length === 0) {
        return [];
    }
    const tenantIds = tenants.map((t) => t.id);
    const { data: profileCounts } = await supabase
        .from('profiles')
        .select('tenant_id')
        .in('tenant_id', tenantIds)
        .eq('is_super_admin', false);
    const countByTenant = {};
    for (const row of (profileCounts ?? [])) {
        const tenantId = row.tenant_id;
        if (tenantId) {
            countByTenant[tenantId] = (countByTenant[tenantId] ?? 0) + 1;
        }
    }
    return tenants.map((t) => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
        planType: t.plan_type,
        isActive: t.is_active,
        isVerified: t.is_verified,
        insertedAt: t.inserted_at,
        userCount: countByTenant[t.id] ?? 0,
    }));
}
// ============================================================================
// fetchHospitalById (cross-tenant)
// ============================================================================
/**
 * Returns a single hospital by ID with its users.
 * Cross-tenant query — no tenant_id filtering.
 *
 * Throws if hospital not found.
 */
export async function fetchHospitalById(id) {
    const supabase = createSupabaseServerClient();
    const { data: tenant, error: tenantError } = await supabase
        .from('tenants')
        .select('id, name, slug, plan_type, is_active, is_verified, inserted_at')
        .eq('id', id)
        .single();
    if (tenantError || !tenant) {
        throw new Error('Hospital not found');
    }
    const { data: users, error: usersError } = await supabase
        .from('profiles')
        .select('id, full_name, role, is_super_admin, tenant_id')
        .eq('tenant_id', id);
    if (usersError) {
        throw new Error(`Failed to load users: ${usersError.message}`);
    }
    const tenantRow = tenant;
    const userRows = (users ?? []);
    const userCount = userRows.filter(u => !u.is_super_admin).length;
    return {
        id: tenantRow.id,
        name: tenantRow.name,
        slug: tenantRow.slug,
        planType: tenantRow.plan_type,
        isActive: tenantRow.is_active,
        isVerified: tenantRow.is_verified,
        insertedAt: tenantRow.inserted_at,
        userCount,
        users: userRows.map((u) => ({
            id: u.id,
            fullName: u.full_name,
            role: u.role,
            isSuperAdmin: u.is_super_admin,
            tenantId: u.tenant_id,
        })),
    };
}
// ============================================================================
// fetchAllUsers (cross-tenant)
// ============================================================================
/**
 * Returns all non-super-admin users across all tenants.
 * Cross-tenant query — no tenant_id filtering.
 */
export async function fetchAllUsers() {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, role, is_super_admin, tenant_id')
        .eq('is_super_admin', false)
        .order('full_name', { ascending: true });
    if (error) {
        throw new Error(`Failed to load users: ${error.message}`);
    }
    return data.map((u) => ({
        id: u.id,
        fullName: u.full_name,
        role: u.role,
        isSuperAdmin: u.is_super_admin,
        tenantId: u.tenant_id,
    }));
}
// ============================================================================
// fetchPlatformOverview (cross-tenant)
// ============================================================================
/**
 * Returns platform-wide statistics.
 * Cross-tenant aggregation — no tenant_id filtering.
 */
export async function fetchPlatformOverview() {
    const supabase = createSupabaseServerClient();
    const [{ count: totalHospitals }, { count: activeHospitals }, { count: totalUsers },] = await Promise.all([
        supabase.from('tenants').select('*', { count: 'exact', head: true }),
        supabase
            .from('tenants')
            .select('*', { count: 'exact', head: true })
            .eq('is_active', true),
        supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true })
            .eq('is_super_admin', false),
    ]);
    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const { count: newThisMonth } = await supabase
        .from('tenants')
        .select('*', { count: 'exact', head: true })
        .gte('inserted_at', firstOfMonth);
    return {
        totalHospitals: totalHospitals ?? 0,
        activeHospitals: activeHospitals ?? 0,
        totalUsers: totalUsers ?? 0,
        newThisMonth: newThisMonth ?? 0,
    };
}
