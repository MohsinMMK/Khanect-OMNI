/**
 * Tenant context middleware - JWT-only approach
 *
 * Validates the Supabase JWT from the Authorization header injected by
 * jwtInterceptorMiddleware. This is the canonical Vite+ TanStack Start pattern
 * for auth: client-side middleware injects the token, server-side middleware
 * validates it.
 */

import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import {
  resolveTenantProfile,
  type TenantFunctionContext,
  type TenantProfileRow,
} from "../../auth/resolve-tenant-profile";
import { createSupabaseServiceClient } from "../../supabase/server";

export type { TenantFunctionContext } from "../../auth/resolve-tenant-profile";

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

    return resolveTenantProfile(user.id, profileData as TenantProfileRow);
  } catch (error) {
    return { ctx: null, reason: `JWT validation error: ${error}` };
  }
}

/**
 * Shared middleware for server functions that require an authenticated
 * tenant context. Validates the JWT from the Authorization header.
 *
 * Throws a serialized error for unauthenticated users.
 */
export const tenantFunctionMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const authHeader = getRequestHeader("authorization");
    if (import.meta.env.DEV) console.log("[tenant-context] Auth header present:", !!authHeader);
    if (authHeader?.startsWith("Bearer ")) {
      const jwtToken = authHeader.substring(7);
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
