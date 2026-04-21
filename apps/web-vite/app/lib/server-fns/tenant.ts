/**
 * Tenant session server function for web-vite (TanStack Start).
 *
 * Resolves the authenticated Supabase user, loads the matching profile row,
 * derives the effective role, and returns a response shaped like TenantSession.
 *
 * Used by _authenticated.tsx beforeLoad to gate protected routes.
 */

import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { redirect } from "@tanstack/react-router";
import { TenantSessionSchema, type TenantSession } from "@khanect/data-layer";
import * as v from "valibot";
import { createSupabaseServerClient } from "../supabase/server";
import { resolveEffectiveRole } from "../auth/role-capabilities";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
} from "./middleware";

interface ProfileRow {
  tenant_id: string | null;
  role: string | null;
  is_super_admin: boolean | null;
  status: string | null;
}

interface TenantRow {
  id: string;
  name: string;
  slug: string;
}

/**
 * Core tenant session resolution logic, extracted so tests can call it
 * directly without going through the server function boundary.
 *
 * Throws a redirect to /login when the user is not authenticated.
 * Throws an error when the user has no tenant association.
 * Returns a TenantSession when all checks pass.
 */
export async function getTenantSessionOrRedirect(cookieHeader?: string): Promise<TenantSession> {
  const supabase = await createSupabaseServerClient(cookieHeader);

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw redirect({ to: "/login" as any, search: {} as any } as any);
  }

  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select("tenant_id, role, is_super_admin, status")
    .eq("id", user.id)
    .single();

  if (profileError || !profileData) {
    throw redirect({ to: "/login" as any, search: {} as any } as any);
  }

  const profile = profileData as ProfileRow;

  if (!profile.tenant_id) {
    throw new Error("User is not associated with a tenant");
  }

  const blockedStatuses = ["revoked", "suspended", "inactive"];
  if (profile.status && blockedStatuses.includes(profile.status)) {
    throw new Error("Access denied: account inactive");
  }

  const { data: tenantData, error: tenantError } = await supabase
    .from("tenants")
    .select("id, name, slug")
    .eq("id", profile.tenant_id)
    .single();

  if (tenantError || !tenantData) {
    throw new Error("Tenant record not found");
  }

  const tenant = tenantData as TenantRow;
  const effectiveRole = resolveEffectiveRole({ role: profile.role }) ?? profile.role ?? "staff";

  const sessionPayload = {
    tenantId: profile.tenant_id,
    userId: user.id,
    tenant: {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
    },
    profile: {
      id: user.id,
      fullName: undefined,
      role: effectiveRole,
      isSuperAdmin: profile.is_super_admin ?? false,
    },
  };

  return v.parse(TenantSessionSchema, sessionPayload);
}

/**
 * Server function that resolves the current tenant session.
 * Redirects unauthenticated users to /login.
 */
export const getTenantSessionServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware, createAuthorizationMiddleware({
    action: "platform.read",
    getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
  })])
  .handler(async (): Promise<TenantSession> => {
    const cookieHeader = getRequestHeader("cookie");
    return getTenantSessionOrRedirect(cookieHeader ?? undefined);
  });
