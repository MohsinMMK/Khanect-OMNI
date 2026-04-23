/**
 * JWT Interceptor for TanStack Start server functions.
 *
 * This client-side middleware automatically adds the Supabase JWT token to all
 * server function requests via the Authorization header, fixing the cross-origin
 * cookie issue (localhost:3000 → db.khanect.com).
 *
 * Usage: Add as the FIRST middleware in your server function chain:
 *   .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware, ...])
 */

import { createMiddleware } from "@tanstack/react-start";
import { createSupabaseBrowserClient } from "../../supabase/client";

export function isSessionRevoked(
  session: { user?: { app_metadata?: { revoked?: boolean } } } | null,
): boolean {
  return session?.user?.app_metadata?.revoked === true;
}

/**
 * Client-side middleware that injects the Supabase JWT token into server function requests.
 *
 * This solves the cross-origin cookie issue by explicitly passing the JWT via Authorization header
 * instead of relying on cookies that are scoped to db.khanect.com.
 *
 * This middleware runs on the CLIENT only (tree-shaken from server bundle).
 */
export const jwtInterceptorMiddleware = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    if (import.meta.env.DEV) console.log("[jwt-interceptor] Running...");
    const supabase = createSupabaseBrowserClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (import.meta.env.DEV)
      console.log("[jwt-interceptor] Session:", session ? "found" : "NOT FOUND");

    if (isSessionRevoked(session)) {
      const error = new Error("Access denied: account inactive");
      (error as Error & { statusCode: number }).statusCode = 403;
      throw error;
    }

    if (session?.access_token) {
      if (import.meta.env.DEV)
        console.log("[jwt-interceptor] Setting up custom fetch with auth header");

      // Use CustomFetch to inject Authorization header into actual HTTP request
      // This is more reliable than passing headers to next()
      const customFetch: typeof fetch = async (url, init) => {
        const headers = new Headers(init?.headers);
        if (!headers.has("Authorization")) {
          headers.set("Authorization", `Bearer ${session.access_token}`);
          if (import.meta.env.DEV)
            console.log(
              "[jwt-interceptor] Added auth header to request to",
              url.toString().slice(0, 50),
            );
        }
        return fetch(url, { ...init, headers });
      };

      return next({ fetch: customFetch });
    }

    if (import.meta.env.DEV) console.log("[jwt-interceptor] No session - proceeding without auth");
    return next();
  },
);
