import { z } from 'zod'
import { TRPCError } from '@trpc/server'
import { router, superAdminProcedure } from '../trpc'

const PAGE_SIZE = 20

export const platformRouter = router({
  // ── Queries ───────────────────────────────────────────────────────────────

  getStats: superAdminProcedure.query(async ({ ctx }) => {
    const { supabase } = ctx

    const [
      { count: totalHospitals },
      { count: activeHospitals },
      { count: totalUsers },
    ] = await Promise.all([
      supabase.from('tenants').select('*', { count: 'exact', head: true }),
      supabase
        .from('tenants')
        .select('*', { count: 'exact', head: true })
        .eq('subscription_status', 'active'),
      supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('is_super_admin', false),
    ])

    const now = new Date()
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

    const { count: newThisMonth } = await supabase
      .from('tenants')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', firstOfMonth)

    return {
      totalHospitals: totalHospitals ?? 0,
      activeHospitals: activeHospitals ?? 0,
      totalUsers: totalUsers ?? 0,
      newThisMonth: newThisMonth ?? 0,
    }
  }),

  listHospitals: superAdminProcedure.query(async ({ ctx }) => {
    const { supabase } = ctx

    const { data: tenants, error } = await supabase
      .from('tenants')
      .select('id, name, slug, subscription_status, created_at')
      .order('created_at', { ascending: false })

    if (error) {
      throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message })
    }

    if (!tenants || tenants.length === 0) {
      return []
    }

    const tenantIds = tenants.map((t) => t.id)

    const { data: profileCounts } = await supabase
      .from('profiles')
      .select('tenant_id')
      .in('tenant_id', tenantIds)
      .eq('is_super_admin', false)

    const countByTenant: Record<string, number> = {}
    for (const row of profileCounts ?? []) {
      if (row.tenant_id) {
        countByTenant[row.tenant_id] = (countByTenant[row.tenant_id] ?? 0) + 1
      }
    }

    return tenants.map((t) => ({
      id: t.id as string,
      name: t.name as string,
      slug: t.slug as string,
      subscriptionStatus: t.subscription_status as string,
      createdAt: t.created_at as string,
      userCount: countByTenant[t.id as string] ?? 0,
    }))
  }),

  getHospital: superAdminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const { supabase } = ctx

      const { data: tenant, error: tenantError } = await supabase
        .from('tenants')
        .select('id, name, slug, subscription_status, created_at, brand_color, logo_url, features_enabled')
        .eq('id', input.id)
        .single()

      if (tenantError || !tenant) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Hospital not found' })
      }

      const { data: users, error: usersError } = await supabase
        .from('profiles')
        .select('id, full_name, role, is_super_admin, tenant_id')
        .eq('tenant_id', input.id)

      if (usersError) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: usersError.message })
      }

      return {
        id: tenant.id as string,
        name: tenant.name as string,
        slug: tenant.slug as string,
        subscriptionStatus: tenant.subscription_status as string,
        createdAt: tenant.created_at as string,
        brandColor: tenant.brand_color as string | null,
        logoUrl: tenant.logo_url as string | null,
        featuresEnabled: tenant.features_enabled as Record<string, unknown> | null,
        users: (users ?? []).map((u) => ({
          id: u.id as string,
          fullName: u.full_name as string | null,
          role: u.role as string | null,
          isSuperAdmin: u.is_super_admin as boolean,
          tenantId: u.tenant_id as string | null,
        })),
      }
    }),

  listAllUsers: superAdminProcedure
    .input(
      z.object({
        page: z.number().int().min(1).default(1),
        search: z.string().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { supabase } = ctx
      const { page, search } = input
      const offset = (page - 1) * PAGE_SIZE

      let query = supabase
        .from('profiles')
        .select('id, full_name, role, is_super_admin, tenant_id', { count: 'exact' })
        .eq('is_super_admin', false)

      if (search) {
        query = query.or(`full_name.ilike.%${search}%,role.ilike.%${search}%`)
      }

      const { data, count, error } = await query
        .range(offset, offset + PAGE_SIZE - 1)
        .order('full_name', { ascending: true })

      if (error) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message })
      }

      return {
        users: (data ?? []).map((u) => ({
          id: u.id as string,
          fullName: u.full_name as string | null,
          role: u.role as string | null,
          isSuperAdmin: u.is_super_admin as boolean,
          tenantId: u.tenant_id as string | null,
        })),
        total: count ?? 0,
      }
    }),

  // ── Mutations ─────────────────────────────────────────────────────────────

  createHospital: superAdminProcedure
    .input(
      z.object({
        name: z.string().min(1),
        slug: z.string().min(1).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
        subscriptionStatus: z.enum(['active', 'inactive', 'trial']).default('active'),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { supabase } = ctx

      const { data, error } = await supabase
        .from('tenants')
        .insert({
          name: input.name,
          slug: input.slug,
          subscription_status: input.subscriptionStatus,
        })
        .select('id, name, slug, subscription_status, created_at')
        .single()

      if (error) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message })
      }

      return {
        id: data.id as string,
        name: data.name as string,
        slug: data.slug as string,
        subscriptionStatus: data.subscription_status as string,
        createdAt: data.created_at as string,
      }
    }),

  updateHospital: superAdminProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        name: z.string().min(1).optional(),
        slug: z.string().min(1).regex(/^[a-z0-9-]+$/).optional(),
        subscriptionStatus: z.enum(['active', 'inactive', 'trial']).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { supabase } = ctx
      const { id, name, slug, subscriptionStatus } = input

      const updates: Record<string, unknown> = {}
      if (name !== undefined) updates.name = name
      if (slug !== undefined) updates.slug = slug
      if (subscriptionStatus !== undefined) updates.subscription_status = subscriptionStatus

      if (Object.keys(updates).length === 0) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'No fields to update' })
      }

      const { data, error } = await supabase
        .from('tenants')
        .update(updates)
        .eq('id', id)
        .select('id, name, slug, subscription_status, created_at')
        .single()

      if (error) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message })
      }

      if (!data) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Hospital not found' })
      }

      return {
        id: data.id as string,
        name: data.name as string,
        slug: data.slug as string,
        subscriptionStatus: data.subscription_status as string,
        createdAt: data.created_at as string,
      }
    }),

  toggleHospitalActive: superAdminProcedure
    .input(z.object({ id: z.string().uuid(), isActive: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      const { supabase } = ctx

      const { data, error } = await supabase
        .from('tenants')
        .update({ subscription_status: input.isActive ? 'active' : 'inactive' })
        .eq('id', input.id)
        .select('id, subscription_status')
        .single()

      if (error) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message })
      }

      if (!data) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Hospital not found' })
      }

      return { id: data.id as string, subscriptionStatus: data.subscription_status as string }
    }),

  updateUserRole: superAdminProcedure
    .input(z.object({ userId: z.string().uuid(), role: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const { supabase } = ctx

      const { data, error } = await supabase
        .from('profiles')
        .update({ role: input.role })
        .eq('id', input.userId)
        .select('id, role')
        .single()

      if (error) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message })
      }

      if (!data) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' })
      }

      return { id: data.id as string, role: data.role as string }
    }),

  deleteUser: superAdminProcedure
    .input(z.object({ userId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const { supabase } = ctx

      const { data, error } = await supabase
        .from('profiles')
        .update({ role: 'deactivated' })
        .eq('id', input.userId)
        .select('id')
        .single()

      if (error) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message })
      }

      if (!data) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' })
      }

      return { id: data.id as string }
    }),
})
