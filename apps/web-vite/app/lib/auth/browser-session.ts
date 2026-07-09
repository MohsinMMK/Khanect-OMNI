import { createSupabaseBrowserClient } from "../supabase/client";
import { resolveEffectiveRole } from "./role-capabilities";
import { TenantSessionSchema, type TenantSession } from "@khanect/data-layer";
import * as v from "valibot";

interface ProfileRow {
  tenant_id: string | null;
  role: string | null;
  is_super_admin: boolean | null;
  status: string | null;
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
  const devLog = (...args: unknown[]) => {
    if (import.meta.env.DEV) console.log(...args);
  };
  devLog("[auth] Starting getBrowserTenantSession...");

  if (typeof window === "undefined") {
    devLog("[auth] SSR detected, returning null");
    return null;
  }

  try {
    devLog("[auth] Creating Supabase browser client...");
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
      devLog("[auth] No persisted session found (no access_token)");
      return null;
    }

    // getSession is local/cached — verify the JWT with Auth before trusting user.
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(session.access_token);

    if (userError) {
      console.error("[auth] getUser error:", userError.message, userError);
      return null;
    }

    if (!user) {
      devLog("[auth] No authenticated user after getUser verification");
      return null;
    }

    devLog("[auth] User verified:", user.id);

    let { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("tenant_id, role, is_super_admin, status")
      .eq("id", user.id)
      .single();

    // Expand-contract fallback: if status column doesn't exist yet, retry without it
    if (profileError?.message?.includes("column profiles.status does not exist")) {
      devLog("[auth] status column missing, retrying without it...");
      const fallback = await supabase
        .from("profiles")
        .select("tenant_id, role, is_super_admin")
        .eq("id", user.id)
        .single();
      profileData = fallback.data;
      profileError = fallback.error;
    }

    if (profileError || !profileData) {
      console.error("[auth] Profile query failed:", profileError?.message);
      return null;
    }

    const profile = profileData as ProfileRow;
    devLog("[auth] Profile found:", {
      tenant_id: profile.tenant_id,
      role: profile.role,
      status: profile.status,
    });

    const blockedStatuses = ["revoked", "suspended", "inactive"];
    if (profile.status && blockedStatuses.includes(profile.status)) {
      console.error("[auth] Account access revoked, status:", profile.status);
      return null;
    }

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

    devLog("[auth] Tenant found:", (tenantData as TenantRow).id);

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
        status: profile.status ?? "active",
      },
    };

    devLog("[auth] Session built successfully:", {
      userId: tenantSession.userId,
      tenantId: tenantSession.tenantId,
      role: tenantSession.profile.role,
    });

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
