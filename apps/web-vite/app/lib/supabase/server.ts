/// <reference types="vite/client" />
/**
 * Supabase server-side client factory for web-vite (TanStack Start).
 *
 * Uses environment variables for Supabase URL + anon key.
 * Server functions call this to get an auth-cookie-aware client.
 */

import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

function getPublicSupabaseUrl(): string | undefined {
  return import.meta.env.VITE_SUPABASE_URL_SSR || import.meta.env.VITE_SUPABASE_URL;
}

function getPublicSupabaseHost(): string | undefined {
  return import.meta.env.VITE_SUPABASE_URL?.replace(/^https?:\/\//, "");
}

function getServiceRoleKey(): string | undefined {
  return typeof process !== "undefined" ? process.env.SUPABASE_SERVICE_ROLE_KEY : undefined;
}

export type SupabaseServerClient = ReturnType<typeof createServerClient>;
export type SupabaseServiceClient = ReturnType<typeof createClient>;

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
 * When `accessToken` is provided, sets `Authorization: Bearer <token>` so
 * PostgREST uses that user even if cookies are empty (cross-origin JWT path).
 *
 * Uses Load Balancer IP for SSR to bypass DNS resolution issues on VPS.
 * The VPS cannot resolve db.khanect.com, so we use the IP with a Host header.
 */
export async function createSupabaseServerClient(
  cookieHeader?: string,
  accessToken?: string,
): Promise<SupabaseServerClient> {
  // Use SSR URL (IP) if available, fallback to regular URL.
  const supabaseUrl = getPublicSupabaseUrl();
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const supabaseHost = getPublicSupabaseHost();

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Supabase configuration missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local",
    );
  }

  const isUsingIP = supabaseUrl.includes("152.42.157.165");

  const globalHeaders: Record<string, string> = {};
  if (accessToken) {
    globalHeaders.Authorization = `Bearer ${accessToken}`;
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
    ...(accessToken || (isUsingIP && supabaseHost)
      ? {
          global: {
            ...(accessToken ? { headers: globalHeaders } : {}),
            // Add custom fetch with Host header when using IP address
            ...(isUsingIP && supabaseHost
              ? {
                  fetch: (input: RequestInfo | URL, init?: RequestInit) => {
                    const headers = new Headers(init?.headers);
                    headers.set("Host", supabaseHost);
                    return fetch(input, { ...init, headers });
                  },
                }
              : {}),
          },
        }
      : {}),
  });
}

/**
 * Creates a Supabase service role client for server-side operations.
 * Bypasses RLS - use only after authorization checks!
 * Requires SUPABASE_SERVICE_ROLE_KEY environment variable.
 *
 * Uses Load Balancer IP for SSR to bypass DNS resolution issues on VPS.
 */
export function createSupabaseServiceClient(): SupabaseServiceClient {
  // Use SSR URL (IP) if available, fallback to regular URL.
  const supabaseUrl = getPublicSupabaseUrl();
  const serviceRoleKey = getServiceRoleKey();
  const supabaseHost = getPublicSupabaseHost();

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Supabase service role configuration missing. Set VITE_SUPABASE_URL and server-only SUPABASE_SERVICE_ROLE_KEY in .env.local",
    );
  }

  const isUsingIP = supabaseUrl.includes("152.42.157.165");

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    // Add custom fetch with Host header when using IP address
    ...(isUsingIP && supabaseHost
      ? {
          global: {
            fetch: (input: RequestInfo | URL, init?: RequestInit) => {
              const headers = new Headers(init?.headers);
              headers.set("Host", supabaseHost);
              return fetch(input, { ...init, headers });
            },
          },
        }
      : {}),
  });
}
