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
 * Hook to access the application session in server functions.
 * Uses TanStack Start's secure HTTP-only cookie sessions.
 */
export function useAppSession() {
  return useSession<AppSessionData>({
    name: "khanect-session",
    password: import.meta.env.SESSION_SECRET || "your-secret-key-min-32-chars-long",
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
