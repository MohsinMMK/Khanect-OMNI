import { createSupabaseBrowserClient } from "../supabase/client";
import { resolveEffectiveRole } from "./role-capabilities";
import { TenantSessionSchema, type TenantSession } from "@khanect/data-layer";
import * as v from "valibot";

interface ProfileRow {
  tenant_id: string | null;
  role: string | null;
  is_super_admin: boolean | null;
}

interface TenantRow {
  id: string;
  name: string;
  slug: string;
}

/**
 * Resolve the current browser session without going through TanStack Start
 * server-function transport.
 *
 * This is used for SPA boot and client-side route guards, where the server
 * fn transport is not available or may return HTML instead of JSON.
 */
export async function getBrowserTenantSession(): Promise<TenantSession | null> {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const supabase = createSupabaseBrowserClient();
    
    // Debug: Log Supabase URL being used
    console.log("[browser-session] Supabase URL:", import.meta.env.VITE_SUPABASE_URL);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      console.error("[browser-session] getUser error:", userError.message, userError);
      return null;
    }
    
    if (!user) {
      console.log("[browser-session] No user found");
      return null;
    }

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("tenant_id, role, is_super_admin")
      .eq("id", user.id)
      .single();

    if (profileError || !profileData) {
      return null;
    }

    const profile = profileData as ProfileRow;

    if (!profile.tenant_id) {
      return null;
    }

    const { data: tenantData, error: tenantError } = await supabase
      .from("tenants")
      .select("id, name, slug")
      .eq("id", profile.tenant_id)
      .single();

    if (tenantError || !tenantData) {
      return null;
    }

    const tenant = tenantData as TenantRow;
    const effectiveRole = resolveEffectiveRole({ role: profile.role }) ?? profile.role ?? "staff";

    return v.parse(TenantSessionSchema, {
      tenantId: profile.tenant_id,
      userId: user.id,
      tenant: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
      },
      profile: {
        id: user.id,
        fullName: undefined,
        role: effectiveRole,
        isSuperAdmin: profile.is_super_admin ?? false,
      },
    });
  } catch (error) {
    // Log detailed error information for debugging
    if (error instanceof Error) {
      console.error("[browser-session] Unexpected error:", error.message);
      console.error("[browser-session] Error stack:", error.stack);
      
      // Check for specific Supabase SSR errors
      if (error.message.includes("content-type") || error.message.includes("Invariant")) {
        console.error("[browser-session] CONTENT-TYPE ERROR DETECTED - This usually means:");
        console.error("  1. A browser extension is blocking/intercepting the request");
        console.error("  2. The server is returning an HTML error page instead of JSON");
        console.error("  3. CORS issues are preventing proper response handling");
        console.error("  4. Network connectivity issues");
        console.error("  Try: Disable extensions, clear cookies, or use incognito mode");
      }
    } else {
      console.error("[browser-session] Non-Error thrown:", error);
    }
    return null;
  }
}
