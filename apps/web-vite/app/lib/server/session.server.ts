/**
 * Server-only session helper.
 *
 * This module has the .server.ts suffix so TanStack Start excludes it from
 * the client bundle. All server-side code that needs getTenantSession should
 * import from "./session.server".
 */

import { getRequestHeader } from "@tanstack/react-start/server";
import { createSupabaseServerClient } from "../supabase/server";

export interface TenantSession {
  token: string;
  tenantId: string;
}

/**
 * Resolves the tenant session from the incoming request cookies.
 * Must only be called on the server during a request.
 */
export async function getTenantSession(): Promise<TenantSession | null> {
  const cookieHeader = getRequestHeader("cookie");
  if (!cookieHeader) {
    return null;
  }

  const supabase = await createSupabaseServerClient(cookieHeader);

  // Get the authenticated user from the session
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  // Get the user's profile for tenant context
  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select("tenant_id")
    .eq("id", user.id)
    .single();

  if (profileError || !profileData?.tenant_id) {
    return null;
  }

  // Get the current session to extract the access token
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError || !session?.access_token) {
    return null;
  }

  return {
    token: session.access_token,
    tenantId: profileData.tenant_id,
  };
}
