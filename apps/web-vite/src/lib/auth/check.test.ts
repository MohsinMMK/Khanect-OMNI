import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the openfga-client module before importing check
const mockGetEffectiveMode = vi.fn();
const mockIsOpenFgaConfigured = vi.fn();
const mockFgaClientCheck = vi.fn();

vi.mock("./openfga-client", () => ({
  getEffectiveMode: () => mockGetEffectiveMode(),
  isOpenFgaConfigured: () => mockIsOpenFgaConfigured(),
  getFgaClient: () => ({ check: (...args: unknown[]) => mockFgaClientCheck(...args) }),
  openFgaConfig: { mode: "shadow" },
}));

// Import check after mocking
const { checkAuthorization } = await import("./check");

describe("checkAuthorization", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns allowed=true in disabled mode", async () => {
    mockGetEffectiveMode.mockReturnValue("disabled");

    const result = await checkAuthorization({
      userId: "user-1",
      tenantId: "tenant-1",
      action: "patient.read",
      resource: { type: "patient", id: "patient-1" },
    });

    expect(result.allowed).toBe(true);
    expect(result.mode).toBe("disabled");
    expect(result.source).toBe("fallback");
  });

  it("returns allowed=false in enforce mode when not configured", async () => {
    mockGetEffectiveMode.mockReturnValue("enforce");
    mockIsOpenFgaConfigured.mockReturnValue(false);

    const result = await checkAuthorization({
      userId: "user-1",
      tenantId: "tenant-1",
      action: "patient.read",
      resource: { type: "patient", id: "patient-1" },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("openfga_not_configured");
  });

  it("returns allowed=true in shadow mode when not configured", async () => {
    mockGetEffectiveMode.mockReturnValue("shadow");
    mockIsOpenFgaConfigured.mockReturnValue(false);

    const result = await checkAuthorization({
      userId: "user-1",
      tenantId: "tenant-1",
      action: "patient.read",
      resource: { type: "patient", id: "patient-1" },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("openfga_not_configured");
  });

  it("allows tenant-level patient.read for authorized users", async () => {
    mockGetEffectiveMode.mockReturnValue("enforce");
    mockIsOpenFgaConfigured.mockReturnValue(true);
    mockFgaClientCheck.mockResolvedValue({ allowed: true });

    const result = await checkAuthorization({
      userId: "user-1",
      tenantId: "tenant-1",
      action: "patient.read",
      resource: { type: "tenant", id: "" },
    });

    expect(result.allowed).toBe(true);
    expect(result.source).toBe("openfga");
    expect(mockFgaClientCheck).toHaveBeenCalledWith({
      user: "user:user-1",
      relation: "can_read_patient",
      object: "tenant:tenant-1",
      contextualTuples: [],
    });
  });

  it("denies patient.read for unauthorized users in enforce mode", async () => {
    mockGetEffectiveMode.mockReturnValue("enforce");
    mockIsOpenFgaConfigured.mockReturnValue(true);
    mockFgaClientCheck.mockResolvedValue({ allowed: false });

    const result = await checkAuthorization({
      userId: "user-1",
      tenantId: "tenant-1",
      action: "patient.read",
      resource: { type: "patient", id: "patient-1" },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("openfga_denied");
  });

  it("allows in shadow mode even when OpenFGA denies", async () => {
    mockGetEffectiveMode.mockReturnValue("shadow");
    mockIsOpenFgaConfigured.mockReturnValue(true);
    mockFgaClientCheck.mockResolvedValue({ allowed: false });

    const result = await checkAuthorization({
      userId: "user-1",
      tenantId: "tenant-1",
      action: "patient.read",
      resource: { type: "patient", id: "patient-1" },
    });

    expect(result.allowed).toBe(true);
    expect(result.reason).toBe("shadow_mode_denied");
  });

  it("includes contextual tuples for patient self-access", async () => {
    mockGetEffectiveMode.mockReturnValue("enforce");
    mockIsOpenFgaConfigured.mockReturnValue(true);
    mockFgaClientCheck.mockResolvedValue({ allowed: true });

    await checkAuthorization({
      userId: "user-1",
      tenantId: "tenant-1",
      action: "patient.read",
      resource: { type: "patient", id: "patient-1" },
      isPatientSelf: true,
    });

    expect(mockFgaClientCheck).toHaveBeenCalledWith({
      user: "user:user-1",
      relation: "can_read",
      object: "patient:patient-1",
      contextualTuples: [
        { user: "user:user-1", relation: "self_user", object: "patient:patient-1" },
      ],
    });
  });

  it("handles OpenFGA errors gracefully in shadow mode", async () => {
    mockGetEffectiveMode.mockReturnValue("shadow");
    mockIsOpenFgaConfigured.mockReturnValue(true);
    mockFgaClientCheck.mockRejectedValue(new Error("network error"));

    const result = await checkAuthorization({
      userId: "user-1",
      tenantId: "tenant-1",
      action: "patient.read",
      resource: { type: "patient", id: "patient-1" },
    });

    expect(result.allowed).toBe(true);
    expect(result.source).toBe("fallback");
    expect(result.reason).toBe("network error");
  });

  it("denies on OpenFGA errors in enforce mode", async () => {
    mockGetEffectiveMode.mockReturnValue("enforce");
    mockIsOpenFgaConfigured.mockReturnValue(true);
    mockFgaClientCheck.mockRejectedValue(new Error("timeout"));

    const result = await checkAuthorization({
      userId: "user-1",
      tenantId: "tenant-1",
      action: "patient.read",
      resource: { type: "patient", id: "patient-1" },
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("timeout");
  });
});
