/**
 * Platform (super admin) server functions for web-vite (TanStack Start).
 *
 * These functions are CROSS-TENANT — they operate across all tenants/hospitals.
 * They use platformAdminMiddleware to verify isSuperAdmin instead of
 * tenantFunctionMiddleware. No tenant_id filtering is applied in queries.
 */

import { createServerFn } from "@tanstack/react-start";
import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { redirect } from "@tanstack/react-router";
import { queryOptions } from "@tanstack/react-query";
import * as v from "valibot";
import { createSupabaseServerClient } from "../supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
} from "./middleware";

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
}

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
 * Passes the authenticated Supabase client to handlers via context.
 */
const platformAdminMiddleware = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const cookieHeader = getRequestHeader("cookie");
  const supabase = await createSupabaseServerClient(cookieHeader ?? undefined);
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) throw redirect({ to: "/login" as any, search: {} as any } as any);

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_super_admin")
    .eq("id", user.id)
    .single();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (!(profile as any)?.is_super_admin)
    throw redirect({ to: "/login" as any, search: {} as any } as any);

  return next({ context: { userId: user.id, isSuperAdmin: true as const, supabase } });
});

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
  .inputValidator((input: unknown) => v.parse(PlatformHospitalListInputSchema, input))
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
      throw new Error(`Failed to load hospitals: ${error.message}`);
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
  .inputValidator((input: unknown) =>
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
      throw new Error(`Failed to load users: ${usersError.message}`);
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
  .inputValidator((input: unknown) => v.parse(PlatformUserListInputSchema, input))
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
      throw new Error(`Failed to load users: ${error.message}`);
    }

    const users = (profileRows as ProfileRow[]).map((u) => ({
      id: u.id,
      fullName: u.full_name,
      role: u.role,
      isSuperAdmin: u.is_super_admin,
      tenantId: u.tenant_id,
    }));

    const filteredUsers = search
      ? users.filter((user) =>
          [user.fullName ?? "", user.role ?? "", user.tenantId ?? "", String(user.isSuperAdmin)]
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
            return u.tenantId ?? "";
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

    const [
      { count: totalHospitals },
      { count: activeHospitals },
      { count: totalUsers },
      { count: newThisMonth },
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
    ]);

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
