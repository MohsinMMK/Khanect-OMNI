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
  console.log("[auth] Starting getBrowserTenantSession...");
  
  if (typeof window === "undefined") {
    console.log("[auth] SSR detected, returning null");
    return null;
  }

  try {
    console.log("[auth] Creating Supabase browser client...");
    const supabase = createSupabaseBrowserClient();
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) {
      console.error("[auth] getSession error:", sessionError.message, sessionError);
      return null;
    }

    if (!session?.access_token) {
      console.log("[auth] No persisted session found (no access_token)");
      return null;
    }
    
    console.log("[auth] Session found, getting user...");

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      console.error("[auth] getUser error:", userError.message, userError);
      return null;
    }
    
    if (!user) {
      console.log("[auth] No authenticated user found");
      return null;
    }
    
    console.log("[auth] User found:", user.id);

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("tenant_id, role, is_super_admin")
      .eq("id", user.id)
      .single();

    if (profileError || !profileData) {
      console.error("[auth] Profile query failed:", profileError?.message);
      return null;
    }

    const profile = profileData as ProfileRow;
    console.log("[auth] Profile found:", { tenant_id: profile.tenant_id, role: profile.role });

    if (!profile.tenant_id) {
      console.error("[auth] Profile has no tenant_id");
      return null;
    }

    const { data: tenantData, error: tenantError } = await supabase
      .from("tenants")
      .select("id, name, slug")
      .eq("id", profile.tenant_id)
      .single();

    if (tenantError || !tenantData) {
      console.error("[auth] Tenant query failed:", tenantError?.message);
      return null;
    }
    
    console.log("[auth] Tenant found:", (tenantData as TenantRow).id);

    const tenant = tenantData as TenantRow;
    const effectiveRole = resolveEffectiveRole({ role: profile.role }) ?? profile.role ?? "staff";

    const tenantSession = {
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
    };
    
    console.log("[auth] Session built successfully:", { userId: tenantSession.userId, tenantId: tenantSession.tenantId, role: tenantSession.profile.role });
    
    return v.parse(TenantSessionSchema, tenantSession);
  } catch (error) {
    if (error instanceof Error) {
      console.error("[auth] Unexpected error in getBrowserTenantSession:", error.message);
    } else {
      console.error("[auth] Non-Error thrown:", error);
    }
    return null;
  }
}
