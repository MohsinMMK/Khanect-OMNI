import { getRequestHeader } from "@tanstack/react-start/server";
import { createSupabaseServerClient } from "./server";

/**
 * Extract a Bearer access token from an Authorization header value.
 * Returns undefined when the header is missing or not Bearer.
 */
function bearerTokenFromAuthorization(authHeader?: string | null): string | undefined {
  if (!authHeader?.startsWith("Bearer ")) {
    return undefined;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  return token.length > 0 ? token : undefined;
}

/**
 * Returns a request-scoped Supabase server client for server-only modules.
 *
 * Prefers the Bearer JWT from the Authorization header (injected by
 * jwtInterceptorMiddleware) so PostgREST runs as the authenticated user
 * even when Supabase auth cookies are empty (cross-origin).
 * Cookies are still passed when present for SSR / cookie-based sessions.
 */
export async function createRequestSupabaseServerClient() {
  try {
    const cookieHeader = getRequestHeader("cookie") ?? undefined;
    const accessToken = bearerTokenFromAuthorization(getRequestHeader("authorization"));
    // Prefer Bearer when present; cookies still supplied for session cookie paths.
    return createSupabaseServerClient(cookieHeader, accessToken);
  } catch (error) {
    // Test and CLI contexts do not always have a TanStack Start request event.
    // Falling back to a cookie-less server client keeps server-only helpers usable there.
    if (
      error instanceof Error &&
      error.message.includes("No StartEvent found in AsyncLocalStorage")
    ) {
      return createSupabaseServerClient();
    }
    throw error;
  }
}
