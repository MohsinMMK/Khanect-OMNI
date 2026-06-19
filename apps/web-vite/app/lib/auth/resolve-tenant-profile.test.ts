import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("./role-capabilities", () => ({
  resolveEffectiveRole: vi.fn(({ role, role_override }: { role?: string | null; role_override?: string | null }) => {
    const value = role_override ?? role ?? null;
    if (!value) return null;
    return value.trim().toLowerCase().replace(/[\s-]+/g, "_");
  }),
}));

import { resolveTenantProfile } from "./resolve-tenant-profile";

const VALID_USER_ID = "00000000-0000-0000-0000-000000000001";
const VALID_TENANT_ID = "00000000-0000-0000-0000-000000000002";

describe("resolveTenantProfile", () => {
  it("returns context for an active profile", () => {
    const { ctx, reason } = resolveTenantProfile(VALID_USER_ID, {
      tenant_id: VALID_TENANT_ID,
      role: "provider",
      is_super_admin: false,
      status: "active",
    });

    expect(ctx).toMatchObject({
      userId: VALID_USER_ID,
      tenantId: VALID_TENANT_ID,
      role: "provider",
      isSuperAdmin: false,
    });
    expect(reason).toBe("ok (via JWT)");
  });

  it("prefers role_override when present", () => {
    const { ctx } = resolveTenantProfile(VALID_USER_ID, {
      tenant_id: VALID_TENANT_ID,
      role: "Front Desk",
      role_override: "admin",
      is_super_admin: false,
    });

    expect(ctx?.role).toBe("admin");
  });

  it("returns null when tenant context is incomplete", () => {
    const { ctx, reason } = resolveTenantProfile(VALID_USER_ID, {
      tenant_id: null,
      role: "provider",
      is_super_admin: false,
    });

    expect(ctx).toBeNull();
    expect(reason).toBe("tenant context incomplete");
  });

  it.each(["revoked", "suspended", "inactive"] as const)(
    "blocks profile status %s",
    (status) => {
      const { ctx, reason } = resolveTenantProfile(VALID_USER_ID, {
        tenant_id: VALID_TENANT_ID,
        role: "provider",
        is_super_admin: false,
        status,
      });

      expect(ctx).toBeNull();
      expect(reason).toBe("Access denied: account inactive");
    },
  );
});