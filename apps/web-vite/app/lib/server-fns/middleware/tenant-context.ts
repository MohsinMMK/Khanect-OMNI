/**
 * Tenant context middleware - Hybrid approach
 *
 * Tries TanStack Start session first, falls back to JWT from Authorization header.
 * This supports both:
 * - Server-side login (TanStack Start session)
 * - Client-side Supabase login (JWT in header via fetch-interceptor)
 */

import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { useAppSession, type AppSessionData } from "../../auth/session";
import { createSupabaseServiceClient } from "../../supabase/server";
import { resolveEffectiveRole } from "../../auth/role-capabilities";

export interface TenantFunctionContext {
  userId: string;
  tenantId: string;
  role: string;
  isSuperAdmin: boolean;
}

interface ProfileRow {
  tenant_id: string | null;
  role: string | null;
  is_super_admin: boolean | null;
  status: string | null;
}

/**
 * Validates JWT and returns tenant context
 */
export async function validateJwtAndGetContext(jwtToken: string): Promise<{
  ctx: TenantFunctionContext | null;
  reason: string;
}> {
  const supabase = createSupabaseServiceClient();

  try {
    // Validate the JWT by calling getUser with the token
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(jwtToken);

    if (userError || !user) {
      return {
        ctx: null,
        reason: `JWT validation failed: ${userError?.message ?? "invalid token"}`,
      };
    }

    // Get user profile for tenant info
    let { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("tenant_id, role, is_super_admin, status")
      .eq("id", user.id)
      .single();

    // Expand-contract fallback: if status column doesn't exist yet, retry without it
    if (profileError?.message?.includes("column profiles.status does not exist")) {
      const fallback = await supabase
        .from("profiles")
        .select("tenant_id, role, is_super_admin")
        .eq("id", user.id)
        .single();
      profileData = fallback.data;
      profileError = fallback.error;
    }

    if (profileError || !profileData) {
      return { ctx: null, reason: "profile not found" };
    }

    const profile = profileData as ProfileRow;

    if (!profile.tenant_id || !profile.role) {
      return { ctx: null, reason: "tenant context incomplete" };
    }

    const blockedStatuses = ["revoked", "suspended", "inactive"];
    if (profile.status && blockedStatuses.includes(profile.status)) {
      return { ctx: null, reason: "Access denied: account inactive" };
    }

    const effectiveRole = resolveEffectiveRole({ role: profile.role }) ?? profile.role;

    return {
      ctx: {
        userId: user.id,
        tenantId: profile.tenant_id,
        role: effectiveRole,
        isSuperAdmin: profile.is_super_admin ?? false,
      },
      reason: "ok (via JWT)",
    };
  } catch (error) {
    return { ctx: null, reason: `JWT validation error: ${error}` };
  }
}

/**
 * Shared middleware for server functions that require an authenticated
 * tenant context. Hybrid approach:
 * 1. Try TanStack Start session first
 * 2. Fallback to JWT from Authorization header
 *
 * Throws a serialized error for unauthenticated users.
 */
export const tenantFunctionMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    // Try 1: TanStack Start session
    const session = await useAppSession();
    const sessionData = session.data as AppSessionData;

    if (sessionData.userId && sessionData.tenantId) {
      const blockedStatuses = ["revoked", "suspended", "inactive"];
      if (sessionData.status && blockedStatuses.includes(sessionData.status)) {
        const error = new Error("Access denied: account inactive");
        (error as Error & { statusCode: number }).statusCode = 403;
        throw error;
      }

      const effectiveRole = resolveEffectiveRole({ role: sessionData.role }) ?? sessionData.role;

      return next({
        context: {
          userId: sessionData.userId,
          tenantId: sessionData.tenantId,
          role: effectiveRole,
          isSuperAdmin: sessionData.isSuperAdmin ?? false,
        },
      });
    }

    // Try 2: JWT from Authorization header (for Supabase client-side auth)
    const authHeader = getRequestHeader("authorization");
    if (import.meta.env.DEV) console.log("[tenant-context] Auth header present:", !!authHeader);
    if (authHeader?.startsWith("Bearer ")) {
      const jwtToken = authHeader.substring(7);
      if (import.meta.env.DEV) console.log("[tenant-context] JWT token received, length:", jwtToken.length);
      const { ctx: tenantCtx, reason } = await validateJwtAndGetContext(jwtToken);

      if (tenantCtx) {
        if (import.meta.env.DEV) console.log("[tenant-context] JWT validation success");
        return next({ context: tenantCtx });
      }
      if (reason === "Access denied: account inactive") {
        const error = new Error(reason);
        (error as Error & { statusCode: number }).statusCode = 403;
        throw error;
      }
      if (import.meta.env.DEV) console.log("[tenant-context] JWT validation failed:", reason);
    }

    // Neither worked - unauthorized
    const error = new Error("Unauthorized: No active session or valid token");
    (error as Error & { statusCode: number }).statusCode = 401;
    throw error;
  },
);

// Note: optionalTenantFunctionMiddleware removed temporarily due to TypeScript issues
// Can be added back when needed with proper typing
