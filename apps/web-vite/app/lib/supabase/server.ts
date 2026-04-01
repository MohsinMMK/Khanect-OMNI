/// <reference types="vite/client" />
/**
 * Supabase server-side client factory for web-vite (TanStack Start).
 *
 * Uses environment variables for Supabase URL + anon key.
 * Server functions call this to get an auth-cookie-aware client.
 */

import { createServerClient } from "@supabase/ssr";

function getEnvVar(name: string): string | undefined {
  return (import.meta.env as Record<string, string | undefined>)[name];
}

export type SupabaseServerClient = ReturnType<typeof createServerClient>;

function parseCookieHeader(cookieHeader?: string) {
  if (!cookieHeader) {
    return [];
  }

  return cookieHeader
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [name, ...valueParts] = part.split("=");
      return {
        name,
        value: valueParts.join("="),
      };
    });
}

/**
 * Creates a Supabase client on the server side.
 * Passes the incoming Cookie header so GoTrue can resolve the session.
 */
export async function createSupabaseServerClient(
  cookieHeader?: string,
): Promise<SupabaseServerClient> {
  const supabaseUrl = getEnvVar("VITE_SUPABASE_URL");
  const supabaseAnonKey = getEnvVar("VITE_SUPABASE_ANON_KEY");

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Supabase configuration missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local",
    );
  }

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return parseCookieHeader(cookieHeader);
      },
      setAll() {
        // Server functions in this app currently only need read access to auth cookies.
      },
    },
  });
}
