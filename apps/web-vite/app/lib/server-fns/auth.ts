/**
 * Authentication server functions using TanStack Start native sessions.
 */

import { createServerFn } from "@tanstack/react-start";
import { redirect } from "@tanstack/react-router";
import { useAppSession } from "../auth/session";
import { createSupabaseServiceClient } from "../supabase/server";
import { getAuthCacheStats } from "../auth/cache";
import { getCircuitBreakerState } from "../auth/circuit-breaker";
import { getAuthorizationMetrics } from "../auth/observability";
import * as v from "valibot";

const LoginInputSchema = v.object({
  email: v.pipe(v.string(), v.email()),
  password: v.pipe(v.string(), v.minLength(6)),
});

/**
 * Login server function that validates credentials and creates a session.
 */
export const loginServerFn = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => v.parse(LoginInputSchema, data))
  .handler(async ({ data }) => {
    const supabase = createSupabaseServiceClient();
    const session = await useAppSession();

    // Authenticate with Supabase
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (authError || !authData.user || !authData.session) {
      throw new Error(authError?.message || "Invalid credentials");
    }

    // Get user profile for tenant info
    interface ProfileData {
      tenant_id: string;
      role: string;
      is_super_admin: boolean;
      status: string;
    }

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("tenant_id, role, is_super_admin, status")
      .eq("id", authData.user.id)
      .single<ProfileData>();

    if (profileError || !profileData?.tenant_id) {
      throw new Error("User profile not found or incomplete");
    }

    // Block revoked/suspended/inactive users at login
    const blockedStatuses = ["revoked", "suspended", "inactive"];
    if (profileData.status && blockedStatuses.includes(profileData.status)) {
      throw new Error("Account access revoked. Contact your administrator.");
    }

    // Store session data in TanStack Start session (same-domain cookie)
    await session.update({
      userId: authData.user.id,
      email: authData.user.email!,
      tenantId: profileData.tenant_id,
      role: profileData.role || "patient",
      isSuperAdmin: profileData.is_super_admin || false,
      status: profileData.status || "active",
      accessToken: authData.session.access_token,
      refreshToken: authData.session.refresh_token,
      expiresAt: Date.now() + authData.session.expires_in * 1000,
    });

    // Redirect to dashboard
    throw redirect({ to: "/dashboard" });
  });

/**
 * Logout server function that clears the session.
 */
export const logoutServerFn = createServerFn({ method: "POST" }).handler(async () => {
  const session = await useAppSession();
  await session.clear();
  throw redirect({ to: "/login" });
});

/**
 * Get current user from session.
 * Returns null if not authenticated.
 */
export const getCurrentUserFn = createServerFn({ method: "GET" }).handler(async () => {
  const session = await useAppSession();
  const data = session.data;

  if (!data.userId) {
    return null;
  }

  // Check if token needs refresh
  if (data.expiresAt && Date.now() > data.expiresAt - 5 * 60 * 1000) {
    // Token expires in less than 5 minutes, should refresh
    // For now, return user and let client handle refresh
    console.log("[auth] Token near expiration");
  }

  return {
    userId: data.userId,
    email: data.email,
    tenantId: data.tenantId,
    role: data.role,
    isSuperAdmin: data.isSuperAdmin,
    status: data.status,
  };
});

/**
 * Refresh the access token using the stored refresh token.
 */
export const refreshTokenFn = createServerFn({ method: "POST" }).handler(async () => {
  const session = await useAppSession();
  const data = session.data;

  if (!data.refreshToken) {
    throw new Error("No refresh token available");
  }

  const supabase = createSupabaseServiceClient();

  const { data: authData, error: authError } = await supabase.auth.refreshSession({
    refresh_token: data.refreshToken,
  });

  if (authError || !authData.session) {
    await session.clear();
    throw new Error("Session refresh failed");
  }

  // Update session with new tokens
  await session.update({
    ...data,
    accessToken: authData.session.access_token,
    refreshToken: authData.session.refresh_token,
    expiresAt: Date.now() + authData.session.expires_in * 1000,
  });

  return { success: true };
});

/**
 * Get authorization observability metrics for platform admins.
 * Returns cache stats, circuit breaker state, and authorization metrics.
 */
export const getAuthorizationObservabilityFn = createServerFn({ method: "GET" }).handler(
  async () => {
    const session = await useAppSession();
    const data = session.data;

    if (!data.userId || !data.isSuperAdmin) {
      throw new Error("Unauthorized");
    }

    return {
      cache: getAuthCacheStats(),
      circuitBreaker: {
        state: getCircuitBreakerState(),
      },
      metrics: getAuthorizationMetrics(),
    };
  },
);
