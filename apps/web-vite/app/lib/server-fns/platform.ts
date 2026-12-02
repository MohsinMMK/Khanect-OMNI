/**
 * Platform (super admin) server functions for web-vite (TanStack Start).
 *
 * These functions are CROSS-TENANT — they operate across all tenants/hospitals.
 * Chain: jwtInterceptor → tenantFunctionMiddleware → authz → platformAdminMiddleware.
 * platformAdminMiddleware re-checks is_super_admin via service role after JWT
 * validation. Handlers query without tenant_id filters (service client).
 */

import { createServerFn } from "@tanstack/react-start";
import { createMiddleware } from "@tanstack/react-start";
import { redirect } from "@tanstack/react-router";
import { queryOptions } from "@tanstack/react-query";
import * as v from "valibot";
import { createSupabaseServiceClient } from "../supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import { safeServerError } from "../server/safe-error";

// ============================================================================
// Types
// ============================================================================

export interface PlatformHospital {
  id: string;
  name: string;
  slug: string;
  planType: string;
  isActive: boolean;
  isVerified: boolean;
  insertedAt: string;
  userCount: number;
}

export interface PlatformHospitalListInput {
  search?: string;
  sortBy?: "name" | "slug" | "planType" | "insertedAt" | "userCount" | "isActive" | "isVerified";
  sortDirection?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

export interface PlatformHospitalListResult {
  hospitals: PlatformHospital[];
  pageInfo: {
    limit: number;
    offset: number;
    total: number;
    hasMore: boolean;
  };
}

export interface PlatformHospitalDetail extends PlatformHospital {
  users: Array<{
    id: string;
    fullName: string | null;
    role: string | null;
    isSuperAdmin: boolean;
    tenantId: string | null;
  }>;
}

export interface PlatformUser {
  id: string;
  fullName: string | null;
  role: string | null;
  isSuperAdmin: boolean;
  tenantId: string | null;
  tenantName: string | null;
}

export interface CreatePlatformHospitalUserInput {
  tenantId: string;
  email: string;
  fullName: string;
  role: PlatformInviteRole;
}

export interface PlatformUserListInput {
  search?: string;
  sortBy?: "fullName" | "role" | "tenantId" | "isSuperAdmin";
  sortDirection?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

export interface PlatformUserListResult {
  users: PlatformUser[];
  pageInfo: {
    limit: number;
    offset: number;
    total: number;
    hasMore: boolean;
  };
}

export interface PlatformOverviewStats {
  totalHospitals: number;
  activeHospitals: number;
  totalUsers: number;
  newThisMonth: number;
  inactiveHospitals: number;
  recentAuditFailures: number;
  recentAuditDenials: number;
  recentAuditEvents: number;
}

export const PlatformOverviewStatsSchema = v.object({
  totalHospitals: v.number(),
  activeHospitals: v.number(),
  totalUsers: v.number(),
  newThisMonth: v.number(),
  inactiveHospitals: v.number(),
  recentAuditFailures: v.number(),
  recentAuditDenials: v.number(),
  recentAuditEvents: v.number(),
});

// Row type definitions for Supabase queries
interface TenantRow {
  id: string;
  name: string;
  slug: string;
  subscription_status: string | null;
  created_at: string | null;
}

interface ProfileRow {
  id: string;
  full_name: string | null;
  role: string | null;
  is_super_admin: boolean;
  tenant_id: string | null;
}

interface ProfileCountRow {
  tenant_id: string | null;
}

export const PlatformHospitalListInputSchema = v.object({
  search: v.optional(v.pipe(v.string(), v.minLength(1))),
  sortBy: v.optional(
    v.picklist([
      "name",
      "slug",
      "planType",
      "insertedAt",
      "userCount",
      "isActive",
      "isVerified",
    ] as const),
  ),
  sortDirection: v.optional(v.picklist(["asc", "desc"] as const)),
  limit: v.optional(v.pipe(v.number(), v.minValue(1), v.maxValue(500))),
  offset: v.optional(v.pipe(v.number(), v.minValue(0))),
});

export const PlatformUserListInputSchema = v.object({
  search: v.optional(v.pipe(v.string(), v.minLength(1))),
  sortBy: v.optional(v.picklist(["fullName", "role", "tenantId", "isSuperAdmin"] as const)),
  sortDirection: v.optional(v.picklist(["asc", "desc"] as const)),
  limit: v.optional(v.pipe(v.number(), v.minValue(1), v.maxValue(500))),
  offset: v.optional(v.pipe(v.number(), v.minValue(0))),
});

export const UpdatePlatformHospitalInputSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  name: v.pipe(v.string(), v.minLength(1), v.maxLength(200)),
  slug: v.pipe(v.string(), v.minLength(1), v.maxLength(200)),
  planType: v.pipe(v.string(), v.minLength(1), v.maxLength(50)),
});

export const ToggleHospitalStatusInputSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
});

export const CreatePlatformHospitalInputSchema = v.object({
  name: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(200)),
  slug: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(200)),
  planType: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(50)),
});

/**
 * Roles a platform admin can invite into a hospital — exactly the roles the invite drawer offers.
 * Anything else (e.g. "super_admin", "tenant_admin", "patient") is rejected before the invite.
 */
export const PLATFORM_INVITE_ROLES = ["staff", "doctor", "nurse", "admin", "billing"] as const;
export type PlatformInviteRole = (typeof PLATFORM_INVITE_ROLES)[number];

export const CreatePlatformHospitalUserInputSchema = v.object({
  tenantId: v.pipe(v.string(), v.uuid()),
  email: v.pipe(v.string(), v.email(), v.maxLength(320)),
  fullName: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(200)),
  role: v.picklist(PLATFORM_INVITE_ROLES),
});

const TENANT_SELECT = "id, name, slug, subscription_status, created_at" as const;

function buildPageInfo(total: number, limit: number, offset: number, returned: number) {
  return {
    limit,
    offset,
    total,
    hasMore: offset + returned < total,
  };
}

function compareValues(
  left: string | number | boolean,
  right: string | number | boolean,
  direction: "asc" | "desc",
) {
  if (typeof left === "number" && typeof right === "number") {
    return (left - right) * (direction === "desc" ? -1 : 1);
  }
  return String(left).localeCompare(String(right)) * (direction === "desc" ? -1 : 1);
}

function mapTenantRowToHospital(t: TenantRow, userCount: number): PlatformHospital {
  return {
    id: t.id,
    name: t.name,
    slug: t.slug,
    planType: t.subscription_status ?? "active",
    isActive: t.subscription_status !== "inactive",
    isVerified: true,
    insertedAt: t.created_at ?? new Date().toISOString(),
    userCount,
  };
}

// ============================================================================
// Middleware
// ============================================================================

interface PlatformAdminContext {
  userId: string;
  isSuperAdmin: true;
  supabase: SupabaseClient;
}

/**
 * Middleware that verifies the current user is a super admin.
 *
 * Requires jwtInterceptor + tenantFunctionMiddleware ahead in the chain so
 * `userId` is already JWT-validated. Super-admin check uses the service-role
 * client (auth already enforced) so the profile lookup is not blocked by RLS
 * or missing cookies. Handlers receive the service client for cross-tenant
 * platform queries.
 */
const platformAdminMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next, context }) => {
    const tenantCtx = context as TenantFunctionContext | undefined;
    if (!tenantCtx?.userId) {
      throw redirect({ to: "/login" as any, search: {} as any } as any);
    }

    // Service role after JWT middleware already validated the caller identity.
    const supabase = createSupabaseServiceClient();
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("is_super_admin")
      .eq("id", tenantCtx.userId)
      .single();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (profileError || !(profile as any)?.is_super_admin) {
      throw redirect({ to: "/login" as any, search: {} as any } as any);
    }

    return next({
      context: {
        userId: tenantCtx.userId,
        isSuperAdmin: true as const,
        supabase,
      },
    });
  },
);

// ============================================================================
// Server Functions
// ============================================================================

/**
 * List all hospitals across all tenants (cross-tenant).
 */
export const listPlatformHospitalsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "platform.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
    platformAdminMiddleware,
  ])
  .validator((input: unknown) => v.parse(PlatformHospitalListInputSchema, input))
  .handler(async ({ data, context }): Promise<PlatformHospitalListResult> => {
    const { supabase } = context as PlatformAdminContext;
    const limit = data.limit ?? 50;
    const offset = data.offset ?? 0;
    const search = data.search?.trim().toLowerCase() ?? "";
    const sortBy = data.sortBy ?? "insertedAt";
    const sortDirection = data.sortDirection ?? "desc";

    const { data: tenants, error } = await supabase
      .from("tenants")
      .select(TENANT_SELECT)
      .order("created_at", { ascending: false });

    if (error) {
      throw safeServerError("Failed to load hospitals", error);
    }

    if (!tenants || tenants.length === 0) {
      return { hospitals: [], pageInfo: buildPageInfo(0, limit, offset, 0) };
    }

    const tenantIds = (tenants as TenantRow[]).map((t: TenantRow) => t.id);

    const { data: profileCounts } = await supabase
      .from("profiles")
      .select("tenant_id")
      .in("tenant_id", tenantIds)
      .eq("is_super_admin", false);

    const countByTenant: Record<string, number> = {};
    for (const row of (profileCounts ?? []) as ProfileCountRow[]) {
      const tenantId = row.tenant_id;
      if (tenantId) {
        countByTenant[tenantId] = (countByTenant[tenantId] ?? 0) + 1;
      }
    }

    const hospitals = (tenants as TenantRow[]).map((t) =>
      mapTenantRowToHospital(t, countByTenant[t.id] ?? 0),
    );

    const filteredHospitals = search
      ? hospitals.filter((hospital) =>
          [
            hospital.name,
            hospital.slug,
            hospital.planType,
            hospital.insertedAt,
            String(hospital.userCount),
          ]
            .map((value) => value.toLowerCase())
            .some((value) => value.includes(search)),
        )
      : hospitals;

    const sortedHospitals = [...filteredHospitals].sort((a, b) => {
      const getValue = (h: PlatformHospital): string | number | boolean => {
        switch (sortBy) {
          case "name":
            return h.name;
          case "slug":
            return h.slug;
          case "planType":
            return h.planType;
          case "userCount":
            return h.userCount;
          case "isActive":
            return h.isActive ? 1 : 0;
          default:
            return h.insertedAt;
        }
      };
      return compareValues(getValue(a), getValue(b), sortDirection);
    });

    const pagedHospitals = sortedHospitals.slice(offset, offset + limit);

    return {
      hospitals: pagedHospitals,
      pageInfo: buildPageInfo(sortedHospitals.length, limit, offset, pagedHospitals.length),
    };
  });

/**
 * Get a single hospital by ID with its users (cross-tenant).
 */
export const getPlatformHospitalByIdServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "platform.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
    platformAdminMiddleware,
  ])
  .validator((input: unknown) =>
    v.parse(v.object({ id: v.pipe(v.string(), v.uuid()) }), input),
  )
  .handler(async ({ data, context }): Promise<PlatformHospitalDetail> => {
    const { supabase } = context as PlatformAdminContext;

    const { data: tenant, error: tenantError } = await supabase
      .from("tenants")
      .select(TENANT_SELECT)
      .eq("id", data.id)
      .single();

    if (tenantError || !tenant) {
      throw new Error("Hospital not found");
    }

    const { data: users, error: usersError } = await supabase
      .from("profiles")
      .select("id, full_name, role, is_super_admin, tenant_id")
      .eq("tenant_id", data.id);

    if (usersError) {
      throw safeServerError("Failed to load users", usersError);
    }

    const tenantRow = tenant as TenantRow;
    const userRows = (users ?? []) as ProfileRow[];
    const userCount = userRows.filter((u) => !u.is_super_admin).length;

    return {
      ...mapTenantRowToHospital(tenantRow, userCount),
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
export const listPlatformUsersServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "platform.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
    platformAdminMiddleware,
  ])
  .validator((input: unknown) => v.parse(PlatformUserListInputSchema, input))
  .handler(async ({ data, context }): Promise<PlatformUserListResult> => {
    const { supabase } = context as PlatformAdminContext;
    const limit = data.limit ?? 50;
    const offset = data.offset ?? 0;
    const search = data.search?.trim().toLowerCase() ?? "";
    const sortBy = data.sortBy ?? "fullName";
    const sortDirection = data.sortDirection ?? "asc";

    const { data: profileRows, error } = await supabase
      .from("profiles")
      .select("id, full_name, role, is_super_admin, tenant_id")
      .eq("is_super_admin", false)
      .order("full_name", { ascending: true });

    if (error) {
      throw safeServerError("Failed to load users", error);
    }

    const tenantIds = [
      ...new Set(
        (profileRows as ProfileRow[]).map((u) => u.tenant_id).filter((id): id is string => !!id),
      ),
    ];

    const { data: tenantRows } =
      tenantIds.length > 0
        ? await supabase.from("tenants").select("id, name").in("id", tenantIds)
        : { data: [] };

    const tenantMap = new Map(
      (tenantRows ?? []).map((t: { id: string; name: string }) => [t.id, t.name]),
    );

    const users = (profileRows as ProfileRow[]).map((u) => ({
      id: u.id,
      fullName: u.full_name,
      role: u.role,
      isSuperAdmin: u.is_super_admin,
      tenantId: u.tenant_id,
      tenantName: u.tenant_id ? (tenantMap.get(u.tenant_id) ?? null) : null,
    }));

    const filteredUsers = search
      ? users.filter((user) =>
          [
            user.fullName ?? "",
            user.role ?? "",
            user.tenantName ?? "",
            user.tenantId ?? "",
            String(user.isSuperAdmin),
          ]
            .map((value) => value.toLowerCase())
            .some((value) => value.includes(search)),
        )
      : users;

    const sortedUsers = [...filteredUsers].sort((a, b) => {
      const getValue = (u: PlatformUser): string => {
        switch (sortBy) {
          case "role":
            return u.role ?? "";
          case "tenantId":
            return u.tenantName ?? u.tenantId ?? "";
          case "isSuperAdmin":
            return String(u.isSuperAdmin);
          default:
            return u.fullName ?? "";
        }
      };
      return compareValues(getValue(a), getValue(b), sortDirection);
    });

    const pagedUsers = sortedUsers.slice(offset, offset + limit);

    return {
      users: pagedUsers,
      pageInfo: buildPageInfo(sortedUsers.length, limit, offset, pagedUsers.length),
    };
  });

/**
 * Get platform overview stats (cross-tenant).
 */
export const getPlatformOverviewServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "platform.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
    platformAdminMiddleware,
  ])
  .handler(async ({ context }): Promise<PlatformOverviewStats> => {
    const { supabase } = context as PlatformAdminContext;

    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const [
      { count: totalHospitals },
      { count: activeHospitals },
      { count: totalUsers },
      { count: newThisMonth },
      { count: inactiveHospitals },
      { count: recentAuditFailures },
      { count: recentAuditDenials },
      { count: recentAuditEvents },
    ] = await Promise.all([
      supabase.from("tenants").select("*", { count: "exact", head: true }),
      supabase
        .from("tenants")
        .select("*", { count: "exact", head: true })
        .neq("subscription_status", "inactive"),
      supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("is_super_admin", false),
      supabase
        .from("tenants")
        .select("*", { count: "exact", head: true })
        .gte("created_at", firstOfMonth),
      supabase
        .from("tenants")
        .select("*", { count: "exact", head: true })
        .eq("subscription_status", "inactive"),
      supabase
        .from("audit_logs")
        .select("*", { count: "exact", head: true })
        .eq("outcome", "failure")
        .gte("created_at", twentyFourHoursAgo),
      supabase
        .from("audit_logs")
        .select("*", { count: "exact", head: true })
        .eq("outcome", "denied")
        .gte("created_at", twentyFourHoursAgo),
      supabase
        .from("audit_logs")
        .select("*", { count: "exact", head: true })
        .gte("created_at", twentyFourHoursAgo),
    ]);

    return {
      totalHospitals: totalHospitals ?? 0,
      activeHospitals: activeHospitals ?? 0,
      totalUsers: totalUsers ?? 0,
      newThisMonth: newThisMonth ?? 0,
      inactiveHospitals: inactiveHospitals ?? 0,
      recentAuditFailures: recentAuditFailures ?? 0,
      recentAuditDenials: recentAuditDenials ?? 0,
      recentAuditEvents: recentAuditEvents ?? 0,
    };
  });

// ============================================================================
// Query Options (colocated with server functions)
// Platform is cross-tenant — not shared via @khanect/data-layer
// ============================================================================

export const platformHospitalsQueryOptions = (input: PlatformHospitalListInput = {}) =>
  queryOptions({
    queryKey: ["platform", "hospitals", input],
    queryFn: () => listPlatformHospitalsServerFn({ data: input }),
    staleTime: 120_000,
  });

export const platformHospitalDetailQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ["platform", "hospitals", id],
    queryFn: () => getPlatformHospitalByIdServerFn({ data: { id } }),
    staleTime: 120_000,
  });

export const platformUsersQueryOptions = (input: PlatformUserListInput = {}) =>
  queryOptions({
    queryKey: ["platform", "users", input],
    queryFn: () => listPlatformUsersServerFn({ data: input }),
    staleTime: 120_000,
  });

export const platformOverviewQueryOptions = queryOptions({
  queryKey: ["platform", "overview"],
  queryFn: () => getPlatformOverviewServerFn(),
  staleTime: 60_000,
});

export interface PlatformActivityItem {
  id: string;
  action: string;
  resource: string;
  resourceId: string | null;
  outcome: "success" | "denied" | "failure";
  actorName: string | null;
  actorRole: string | null;
  hospitalName: string | null;
  createdAt: string;
}

export interface PlatformActivityListResult {
  items: PlatformActivityItem[];
}

/**
 * Get recent platform-wide audit activity (cross-tenant).
 */
export const getRecentPlatformActivityServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "platform.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
    platformAdminMiddleware,
  ])
  .handler(async ({ context }): Promise<PlatformActivityListResult> => {
    const { supabase } = context as PlatformAdminContext;

    const { data: rows, error } = await supabase
      .from("audit_logs")
      .select(
        "id, action, resource, resource_id, outcome, actor_id, actor_role, tenant_id, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(10);

    if (error) {
      throw safeServerError("Failed to load activity", error);
    }

    if (!rows || rows.length === 0) {
      return { items: [] };
    }

    const actorIds = [
      ...new Set((rows as { actor_id: string | null }[]).map((r) => r.actor_id).filter(Boolean)),
    ];
    const tenantIds = [
      ...new Set((rows as { tenant_id: string | null }[]).map((r) => r.tenant_id).filter(Boolean)),
    ];

    const [{ data: actors }, { data: hospitals }] = await Promise.all([
      actorIds.length > 0
        ? supabase.from("profiles").select("id, full_name, role").in("id", actorIds)
        : Promise.resolve({ data: [] }),
      tenantIds.length > 0
        ? supabase.from("tenants").select("id, name").in("id", tenantIds)
        : Promise.resolve({ data: [] }),
    ]);

    const actorMap = new Map(
      (actors ?? []).map((a: { id: string; full_name: string | null; role: string | null }) => [
        a.id,
        { name: a.full_name, role: a.role },
      ]),
    );

    const hospitalMap = new Map(
      (hospitals ?? []).map((h: { id: string; name: string }) => [h.id, h.name]),
    );

    const items = (
      rows as {
        id: string;
        action: string;
        resource: string;
        resource_id: string | null;
        outcome: "success" | "denied" | "failure";
        actor_id: string | null;
        actor_role: string | null;
        tenant_id: string | null;
        created_at: string;
      }[]
    ).map((r) => ({
      id: r.id,
      action: r.action,
      resource: r.resource,
      resourceId: r.resource_id,
      outcome: r.outcome,
      actorName: r.actor_id ? (actorMap.get(r.actor_id)?.name ?? null) : null,
      actorRole: r.actor_id ? (actorMap.get(r.actor_id)?.role ?? r.actor_role) : r.actor_role,
      hospitalName: r.tenant_id ? (hospitalMap.get(r.tenant_id) ?? null) : null,
      createdAt: r.created_at,
    }));

    return { items };
  });

export const recentPlatformActivityQueryOptions = queryOptions({
  queryKey: ["platform", "activity"],
  queryFn: () => getRecentPlatformActivityServerFn(),
  staleTime: 30_000,
});

/**
 * Update a hospital's core fields (cross-tenant).
 */
export const updatePlatformHospitalServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "platform.write",
      getResource: (ctx) => ({ type: "platform", id: ctx.tenantId }),
    }),
    platformAdminMiddleware,
  ])
  .validator((input: unknown) => v.parse(UpdatePlatformHospitalInputSchema, input))
  .handler(async ({ data, context }): Promise<PlatformHospital> => {
    const { supabase } = context as PlatformAdminContext;

    const { error } = await supabase
      .from("tenants")
      .update({
        name: data.name,
        slug: data.slug,
        subscription_status: data.planType,
      })
      .eq("id", data.id);

    if (error) {
      throw safeServerError("Failed to update hospital", error);
    }

    const { data: tenant, error: fetchError } = await supabase
      .from("tenants")
      .select(TENANT_SELECT)
      .eq("id", data.id)
      .single();

    if (fetchError || !tenant) {
      throw new Error("Hospital not found after update");
    }

    const { count } = await supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", data.id)
      .eq("is_super_admin", false);

    return mapTenantRowToHospital(tenant as TenantRow, count ?? 0);
  });

/**
 * Toggle a hospital's active status (cross-tenant).
 */
export const toggleHospitalStatusServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "platform.write",
      getResource: (ctx) => ({ type: "platform", id: ctx.tenantId }),
    }),
    platformAdminMiddleware,
  ])
  .validator((input: unknown) => v.parse(ToggleHospitalStatusInputSchema, input))
  .handler(async ({ data, context }): Promise<PlatformHospital> => {
    const { supabase } = context as PlatformAdminContext;

    const { data: tenant, error: fetchError } = await supabase
      .from("tenants")
      .select(TENANT_SELECT)
      .eq("id", data.id)
      .single();

    if (fetchError || !tenant) {
      throw new Error("Hospital not found");
    }

    const currentStatus = (tenant as TenantRow).subscription_status ?? "active";
    const newStatus = currentStatus === "inactive" ? "active" : "inactive";

    const { error } = await supabase
      .from("tenants")
      .update({ subscription_status: newStatus })
      .eq("id", data.id);

    if (error) {
      throw safeServerError("Failed to toggle hospital status", error);
    }

    const { count } = await supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", data.id)
      .eq("is_super_admin", false);

    return mapTenantRowToHospital(
      { ...(tenant as TenantRow), subscription_status: newStatus },
      count ?? 0,
    );
  });

/**
 * Create a new hospital (tenant) (cross-tenant).
 */
export const createPlatformHospitalServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "platform.write",
      getResource: (ctx) => ({ type: "platform", id: ctx.tenantId }),
    }),
    platformAdminMiddleware,
  ])
  .validator((input: unknown) => v.parse(CreatePlatformHospitalInputSchema, input))
  .handler(async ({ data, context }): Promise<PlatformHospital> => {
    const { supabase } = context as PlatformAdminContext;

    const { data: tenant, error } = await supabase
      .from("tenants")
      .insert({
        name: data.name,
        slug: data.slug,
        subscription_status: data.planType,
      })
      .select(TENANT_SELECT)
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new Error("A hospital with this slug already exists");
      }
      throw safeServerError("Failed to create hospital", error);
    }

    return mapTenantRowToHospital(tenant as TenantRow, 0);
  });

/**
 * Invite a user into a hospital and attach the tenant-scoped profile.
 */
export const createPlatformHospitalUserServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "platform.write",
      getResource: (ctx) => ({ type: "platform", id: ctx.tenantId }),
    }),
    platformAdminMiddleware,
  ])
  .validator((input: unknown) => v.parse(CreatePlatformHospitalUserInputSchema, input))
  .handler(async ({ data, context }): Promise<PlatformUser> => {
    const { supabase } = context as PlatformAdminContext;

    const { data: tenant, error: tenantError } = await supabase
      .from("tenants")
      .select("id")
      .eq("id", data.tenantId)
      .single();

    if (tenantError || !tenant) {
      throw new Error("Hospital not found");
    }

    const serviceClient = createSupabaseServiceClient();
    const normalizedEmail = data.email.trim().toLowerCase();
    const inviteResult = await serviceClient.auth.admin.inviteUserByEmail(normalizedEmail, {
      data: {
        full_name: data.fullName,
        tenant_id: data.tenantId,
        role: data.role,
      },
    });

    if (inviteResult.error || !inviteResult.data.user) {
      throw safeServerError("Failed to invite user", inviteResult.error);
    }

    const userId = inviteResult.data.user.id;
    const { error: profileError } = await (serviceClient as any).from("profiles").upsert({
      id: userId,
      tenant_id: data.tenantId,
      full_name: data.fullName,
      role: data.role,
      is_super_admin: false,
    });

    if (profileError) {
      throw safeServerError("Failed to create user profile", profileError);
    }

    const { data: tenantNameRow } = await supabase
      .from("tenants")
      .select("name")
      .eq("id", data.tenantId)
      .single();

    return {
      id: userId,
      fullName: data.fullName,
      role: data.role,
      isSuperAdmin: false,
      tenantId: data.tenantId,
      tenantName: tenantNameRow?.name ?? null,
    };
  });
