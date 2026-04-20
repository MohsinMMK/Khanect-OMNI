/**
 * Tests for getTenantSessionServerFn
 *
 * These tests verify:
 * - Unauthenticated requests are redirected to /login
 * - Authenticated requests return a valid TenantSession
 */

import { describe, it, expect, vi, beforeEach } from "vite-plus/test";
import * as v from "valibot";
import { TenantSessionSchema } from "@khanect/data-layer";

// --- mocks ---------------------------------------------------------------
// We mock the Supabase client factory so tests never hit a real DB
vi.mock("../supabase/server", () => ({
  createSupabaseServerClient: vi.fn(),
}));

// Mock the role-capabilities helper so we can test role resolution
vi.mock("../../lib/auth/role-capabilities", () => ({
  resolveEffectiveRole: vi.fn(({ role }: { role: string | null }) => role ?? null),
}));

import { createSupabaseServerClient } from "../supabase/server";
import { getTenantSessionOrRedirect } from "./tenant";

// -------------------------------------------------------------------------

const VALID_USER_ID = "00000000-0000-0000-0000-000000000001";
const VALID_TENANT_ID = "00000000-0000-0000-0000-000000000002";

function makeSupabaseMock(
  overrides: {
    user?: { id: string } | null;
    profileRow?: {
      tenant_id: string | null;
      role: string | null;
      is_super_admin: boolean | null;
      status?: string | null;
    } | null;
    tenantRow?: { id: string; name: string; slug: string } | null;
    profileError?: boolean;
    tenantError?: boolean;
  } = {},
) {
  const user = overrides.user !== undefined ? overrides.user : { id: VALID_USER_ID };

  const getUser = vi.fn().mockResolvedValue({
    data: {
      user,
    },
    error: user ? null : new Error("No session"),
  });

  const profileRow =
    overrides.profileRow !== undefined
      ? overrides.profileRow
      : {
          tenant_id: VALID_TENANT_ID,
          role: "provider",
          is_super_admin: false,
          status: "active",
        };

  const tenantRow =
    overrides.tenantRow !== undefined
      ? overrides.tenantRow
      : { id: VALID_TENANT_ID, name: "City Hospital", slug: "city-hospital" };

  const profileQuery = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: overrides.profileError ? null : profileRow,
      error: overrides.profileError ? new Error("DB error") : null,
    }),
  };

  const tenantQuery = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: overrides.tenantError ? null : tenantRow,
      error: overrides.tenantError ? new Error("DB error") : null,
    }),
  };

  const from = vi.fn().mockImplementation((table: string) => {
    if (table === "profiles") return profileQuery;
    if (table === "tenants") return tenantQuery;
    return profileQuery;
  });

  return {
    auth: { getUser },
    from,
  };
}

describe("getTenantSessionOrRedirect", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws a redirect when user is not authenticated", async () => {
    vi.mocked(createSupabaseServerClient).mockReturnValue(
      makeSupabaseMock({ user: null }) as unknown as ReturnType<typeof createSupabaseServerClient>,
    );

    await expect(getTenantSessionOrRedirect()).rejects.toThrow();
  });

  it("returns a valid TenantSession for an authenticated user with a tenant", async () => {
    vi.mocked(createSupabaseServerClient).mockReturnValue(
      makeSupabaseMock() as unknown as ReturnType<typeof createSupabaseServerClient>,
    );

    const session = await getTenantSessionOrRedirect();

    const result = v.safeParse(TenantSessionSchema, session);
    expect(result.success).toBe(true);
    expect(session.userId).toBe(VALID_USER_ID);
    expect(session.tenantId).toBe(VALID_TENANT_ID);
    expect(session.profile.role).toBe("provider");
    expect(session.profile.isSuperAdmin).toBe(false);
  });

  it("throws when the profile has no tenant_id", async () => {
    vi.mocked(createSupabaseServerClient).mockReturnValue(
      makeSupabaseMock({
        profileRow: { tenant_id: null, role: "provider", is_super_admin: false },
      }) as unknown as ReturnType<typeof createSupabaseServerClient>,
    );

    await expect(getTenantSessionOrRedirect()).rejects.toThrow();
  });

  it("returns isSuperAdmin true when profile flag is set", async () => {
    vi.mocked(createSupabaseServerClient).mockReturnValue(
      makeSupabaseMock({
        profileRow: {
          tenant_id: VALID_TENANT_ID,
          role: "super_admin",
          is_super_admin: true,
          status: "active",
        },
      }) as unknown as ReturnType<typeof createSupabaseServerClient>,
    );

    const session = await getTenantSessionOrRedirect();
    expect(session.profile.isSuperAdmin).toBe(true);
  });

  it("throws when the profile status is revoked", async () => {
    vi.mocked(createSupabaseServerClient).mockReturnValue(
      makeSupabaseMock({
        profileRow: {
          tenant_id: VALID_TENANT_ID,
          role: "provider",
          is_super_admin: false,
          status: "revoked",
        },
      }) as unknown as ReturnType<typeof createSupabaseServerClient>,
    );

    await expect(getTenantSessionOrRedirect()).rejects.toThrow();
  });

  it("throws when the profile status is suspended", async () => {
    vi.mocked(createSupabaseServerClient).mockReturnValue(
      makeSupabaseMock({
        profileRow: {
          tenant_id: VALID_TENANT_ID,
          role: "provider",
          is_super_admin: false,
          status: "suspended",
        },
      }) as unknown as ReturnType<typeof createSupabaseServerClient>,
    );

    await expect(getTenantSessionOrRedirect()).rejects.toThrow();
  });
});
