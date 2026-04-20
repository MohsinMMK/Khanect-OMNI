import { describe, it, expect, vi, beforeEach } from "vite-plus/test";

vi.mock("../../auth/role-capabilities", () => ({
  resolveEffectiveRole: vi.fn(({ role }: { role: string | null }) => role ?? null),
}));

vi.mock("../../supabase/server", () => ({
  createSupabaseServiceClient: vi.fn(),
}));

import { createSupabaseServiceClient } from "../../supabase/server";
import { validateJwtAndGetContext } from "./tenant-context";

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
  } = {},
) {
  const user = overrides.user !== undefined ? overrides.user : { id: VALID_USER_ID };

  const getUser = vi.fn().mockResolvedValue({
    data: { user },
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

  const profileQuery = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: profileRow,
      error: null,
    }),
  };

  return {
    auth: { getUser },
    from: vi.fn().mockReturnValue(profileQuery),
  };
}

describe("validateJwtAndGetContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns context for an active user", async () => {
    vi.mocked(createSupabaseServiceClient).mockReturnValue(
      makeSupabaseMock() as unknown as ReturnType<typeof createSupabaseServiceClient>,
    );

    const { ctx, reason } = await validateJwtAndGetContext("fake-jwt");
    expect(ctx).not.toBeNull();
    expect(ctx?.userId).toBe(VALID_USER_ID);
    expect(ctx?.tenantId).toBe(VALID_TENANT_ID);
    expect(reason).toBe("ok (via JWT)");
  });

  it("returns null when profile status is revoked", async () => {
    vi.mocked(createSupabaseServiceClient).mockReturnValue(
      makeSupabaseMock({
        profileRow: {
          tenant_id: VALID_TENANT_ID,
          role: "provider",
          is_super_admin: false,
          status: "revoked",
        },
      }) as unknown as ReturnType<typeof createSupabaseServiceClient>,
    );

    const { ctx, reason } = await validateJwtAndGetContext("fake-jwt");
    expect(ctx).toBeNull();
    expect(reason).toBe("Access denied: account inactive");
  });

  it("returns null when profile status is suspended", async () => {
    vi.mocked(createSupabaseServiceClient).mockReturnValue(
      makeSupabaseMock({
        profileRow: {
          tenant_id: VALID_TENANT_ID,
          role: "provider",
          is_super_admin: false,
          status: "suspended",
        },
      }) as unknown as ReturnType<typeof createSupabaseServiceClient>,
    );

    const { ctx, reason } = await validateJwtAndGetContext("fake-jwt");
    expect(ctx).toBeNull();
    expect(reason).toBe("Access denied: account inactive");
  });

  it("returns null when profile status is inactive", async () => {
    vi.mocked(createSupabaseServiceClient).mockReturnValue(
      makeSupabaseMock({
        profileRow: {
          tenant_id: VALID_TENANT_ID,
          role: "provider",
          is_super_admin: false,
          status: "inactive",
        },
      }) as unknown as ReturnType<typeof createSupabaseServiceClient>,
    );

    const { ctx, reason } = await validateJwtAndGetContext("fake-jwt");
    expect(ctx).toBeNull();
    expect(reason).toBe("Access denied: account inactive");
  });
});
