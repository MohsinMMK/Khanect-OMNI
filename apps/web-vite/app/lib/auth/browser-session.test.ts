import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const mockCreateSupabaseBrowserClient = vi.fn();

vi.mock("../supabase/client", () => ({
  createSupabaseBrowserClient: () => mockCreateSupabaseBrowserClient(),
}));

import { getBrowserTenantSession } from "./browser-session";

function createSingleResultMock(result: { data: unknown; error: unknown }) {
  const single = vi.fn().mockResolvedValue(result);
  const eq = vi.fn(() => ({ single }));
  const select = vi.fn(() => ({ eq }));

  return { select, eq, single };
}

describe("getBrowserTenantSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when no persisted browser session exists", async () => {
    const getSession = vi.fn().mockResolvedValue({
      data: { session: null },
      error: null,
    });
    const getUser = vi.fn();

    mockCreateSupabaseBrowserClient.mockReturnValue({
      auth: { getSession, getUser },
      from: vi.fn(),
    });

    await expect(getBrowserTenantSession()).resolves.toBeNull();
    expect(getUser).not.toHaveBeenCalled();
  });

  it("returns a tenant session when auth storage and profile data are present", async () => {
    const profileQuery = createSingleResultMock({
      data: {
        tenant_id: "86f1499e-5960-4864-a17c-a98406e3b944",
        role: "admin",
        is_super_admin: false,
      },
      error: null,
    });
    const tenantQuery = createSingleResultMock({
      data: {
        id: "86f1499e-5960-4864-a17c-a98406e3b944",
        name: "Khanect Health",
        slug: "khanect-health",
      },
      error: null,
    });

    const getUser = vi.fn().mockResolvedValue({
      data: { user: { id: "9eeccd3a-6575-4109-879a-9dc9ecd785b2" } },
      error: null,
    });

    mockCreateSupabaseBrowserClient.mockReturnValue({
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: {
            session: {
              access_token: "token",
              user: { id: "9eeccd3a-6575-4109-879a-9dc9ecd785b2" },
            },
          },
          error: null,
        }),
        getUser,
      },
      from: vi.fn((table: string) => {
        if (table === "profiles") {
          return { select: profileQuery.select };
        }

        if (table === "tenants") {
          return { select: tenantQuery.select };
        }

        throw new Error(`Unexpected table ${table}`);
      }),
    });

    await expect(getBrowserTenantSession()).resolves.toEqual({
      tenantId: "86f1499e-5960-4864-a17c-a98406e3b944",
      userId: "9eeccd3a-6575-4109-879a-9dc9ecd785b2",
      tenant: {
        id: "86f1499e-5960-4864-a17c-a98406e3b944",
        name: "Khanect Health",
        slug: "khanect-health",
      },
      profile: {
        id: "9eeccd3a-6575-4109-879a-9dc9ecd785b2",
        fullName: undefined,
        role: "admin",
        isSuperAdmin: false,
        status: "active",
      },
    });
    expect(getUser).toHaveBeenCalledWith("token");
  });

  it("returns null when getUser fails after a local session is present", async () => {
    const getUser = vi.fn().mockResolvedValue({
      data: { user: null },
      error: new Error("JWT expired"),
    });

    mockCreateSupabaseBrowserClient.mockReturnValue({
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: {
            session: {
              access_token: "stale-token",
              user: { id: "9eeccd3a-6575-4109-879a-9dc9ecd785b2" },
            },
          },
          error: null,
        }),
        getUser,
      },
      from: vi.fn(),
    });

    await expect(getBrowserTenantSession()).resolves.toBeNull();
    expect(getUser).toHaveBeenCalledWith("stale-token");
  });

  it("returns null when the auth transport fails before getUser", async () => {
    const getUser = vi.fn();

    mockCreateSupabaseBrowserClient.mockReturnValue({
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: { session: null },
          error: new Error("auth transport failed"),
        }),
        getUser,
      },
      from: vi.fn(),
    });

    await expect(getBrowserTenantSession()).resolves.toBeNull();
    expect(getUser).not.toHaveBeenCalled();
  });
});
