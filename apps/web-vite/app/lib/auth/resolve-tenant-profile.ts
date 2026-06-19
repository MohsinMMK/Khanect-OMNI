import { resolveEffectiveRole, type RoleSource } from "./role-capabilities";

export interface TenantFunctionContext {
  userId: string;
  tenantId: string;
  role: string;
  isSuperAdmin: boolean;
}

export interface TenantProfileRow extends RoleSource {
  tenant_id: string | null;
  role: string | null;
  is_super_admin: boolean | null;
  status?: string | null;
}

const BLOCKED_STATUSES = new Set(["revoked", "suspended", "inactive"]);

export function resolveTenantProfile(
  userId: string,
  profile: TenantProfileRow,
): { ctx: TenantFunctionContext | null; reason: string } {
  if (!profile.tenant_id || !profile.role) {
    return { ctx: null, reason: "tenant context incomplete" };
  }

  if (profile.status && BLOCKED_STATUSES.has(profile.status)) {
    return { ctx: null, reason: "Access denied: account inactive" };
  }

  const effectiveRole = resolveEffectiveRole(profile) ?? profile.role;

  return {
    ctx: {
      userId,
      tenantId: profile.tenant_id,
      role: effectiveRole,
      isSuperAdmin: profile.is_super_admin ?? false,
    },
    reason: "ok (via JWT)",
  };
}