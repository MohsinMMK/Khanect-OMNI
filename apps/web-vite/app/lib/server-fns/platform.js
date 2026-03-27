/**
 * Platform (super admin) server functions for web-vite (TanStack Start).
 *
 * These functions are CROSS-TENANT — they operate across all tenants/hospitals.
 * They use platformAdminMiddleware to verify isSuperAdmin instead of
 * tenantFunctionMiddleware. No tenant_id filtering is applied in queries.
 */
import { createServerFn } from '@tanstack/react-start';
import { createMiddleware } from '@tanstack/react-start';
import { redirect } from '@tanstack/react-router';
import { queryOptions } from '@tanstack/react-query';
import * as v from 'valibot';
import { createSupabaseServerClient } from '../supabase/server';
// ============================================================================
// Middleware
// ============================================================================
/**
 * Middleware that verifies the current user is a super admin.
 * Cross-tenant — does NOT use tenantFunctionMiddleware.
 */
const platformAdminMiddleware = createMiddleware({ type: 'function' }).server(async ({ next }) => {
    const supabase = createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user)
        throw redirect({ to: '/login' });
    const { data: profile } = await supabase
        .from('profiles')
        .select('is_super_admin')
        .eq('id', user.id)
        .single();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!profile?.is_super_admin)
        throw redirect({ to: '/login' });
    return next({ context: { userId: user.id, isSuperAdmin: true } });
});
// ============================================================================
// Server Functions
// ============================================================================
/**
 * List all hospitals across all tenants (cross-tenant).
 */
export const listPlatformHospitalsServerFn = createServerFn({ method: 'GET' })
    .middleware([platformAdminMiddleware])
    .handler(async () => {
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
});
/**
 * Get a single hospital by ID with its users (cross-tenant).
 */
export const getPlatformHospitalByIdServerFn = createServerFn({ method: 'GET' })
    .middleware([platformAdminMiddleware])
    .inputValidator((input) => v.parse(v.object({ id: v.string() }), input))
    .handler(async ({ data }) => {
    const supabase = createSupabaseServerClient();
    // Validate UUID format
    const uuidSchema = v.pipe(v.string(), v.uuid());
    const validatedId = v.parse(uuidSchema, data.id);
    const { data: tenant, error: tenantError } = await supabase
        .from('tenants')
        .select('id, name, slug, plan_type, is_active, is_verified, inserted_at')
        .eq('id', validatedId)
        .single();
    if (tenantError || !tenant) {
        throw new Error('Hospital not found');
    }
    const { data: users, error: usersError } = await supabase
        .from('profiles')
        .select('id, full_name, role, is_super_admin, tenant_id')
        .eq('tenant_id', validatedId);
    if (usersError) {
        throw new Error(`Failed to load users: ${usersError.message}`);
    }
    const tenantRow = tenant;
    const userRows = (users ?? []);
    // Calculate user count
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
});
/**
 * List all users across all tenants (cross-tenant).
 */
export const listPlatformUsersServerFn = createServerFn({ method: 'GET' })
    .middleware([platformAdminMiddleware])
    .handler(async () => {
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
});
/**
 * Get platform overview stats (cross-tenant).
 */
export const getPlatformOverviewServerFn = createServerFn({ method: 'GET' })
    .middleware([platformAdminMiddleware])
    .handler(async () => {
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
});
// ============================================================================
// Query Options (colocated with server functions)
// Platform is cross-tenant — not shared via @khanect/data-layer
// ============================================================================
export const platformHospitalsQueryOptions = queryOptions({
    queryKey: ['platform', 'hospitals'],
    queryFn: () => listPlatformHospitalsServerFn(),
    staleTime: 120_000,
});
export const platformHospitalDetailQueryOptions = (id) => queryOptions({
    queryKey: ['platform', 'hospitals', id],
    queryFn: () => getPlatformHospitalByIdServerFn({ data: { id } }),
    staleTime: 120_000,
});
export const platformUsersQueryOptions = queryOptions({
    queryKey: ['platform', 'users'],
    queryFn: () => listPlatformUsersServerFn(),
    staleTime: 120_000,
});
export const platformOverviewQueryOptions = queryOptions({
    queryKey: ['platform', 'overview'],
    queryFn: () => getPlatformOverviewServerFn(),
    staleTime: 60_000,
});
