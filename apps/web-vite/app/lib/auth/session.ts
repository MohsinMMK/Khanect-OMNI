/**
 * TanStack Start native session management for authentication.
 *
 * This replaces Supabase SSR for session handling, eliminating cross-origin
 * cookie issues since sessions are stored on the same domain as the app.
 */

import { useSession } from "@tanstack/react-start/server";

export interface AppSessionData {
  userId: string;
  email: string;
  tenantId: string;
  role: string;
  isSuperAdmin: boolean;
  status: string; // active, revoked, suspended, inactive
  accessToken: string; // Supabase access token for API calls
  refreshToken: string; // Supabase refresh token
  expiresAt: number; // Token expiration timestamp
}

/**
 * Resolve the session encryption secret.
 * Fails closed in production — never falls back to a hardcoded value.
 */
function getSessionSecret(): string {
  const secret = import.meta.env.SESSION_SECRET?.trim();
  if (secret) return secret;

  if (import.meta.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_SECRET environment variable is required in production. " +
        "Generate a secure 32+ character secret and set it before starting the app.",
    );
  }

  // Development-only: generate an ephemeral secret and warn loudly
  console.warn(
    "[SECURITY] SESSION_SECRET is not set. Using an ephemeral development secret. " +
      "Sessions will not persist across server restarts. Set SESSION_SECRET in .env.local",
  );
  return "dev-ephemeral-secret-do-not-use-in-production-" + Date.now();
}

/**
 * Hook to access the application session in server functions.
 * Uses TanStack Start's secure HTTP-only cookie sessions.
 */
export function useAppSession() {
  return useSession<AppSessionData>({
    name: "khanect-session",
    password: getSessionSecret(),
    cookie: {
      secure: import.meta.env.NODE_ENV === "production",
      sameSite: "lax",
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 7, // 7 days
    },
  });
}

/**
 * Get session config for client-side usage (non-secret parts only)
 */
export function getSessionConfig() {
  return {
    name: "khanect-session",
    secure: import.meta.env.NODE_ENV === "production",
    sameSite: "lax" as const,
  };
}
