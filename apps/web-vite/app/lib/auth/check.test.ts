import { describe, it, expect, vi, beforeEach } from "vite-plus/test";

// Mock the OpenFGA client module before importing check
const mockGetEffectiveMode = vi.fn();
const mockIsOpenFgaConfigured = vi.fn();
const mockFgaClientCheck = vi.fn();

vi.mock("./openfga-client", () => ({

  getEffectiveMode: () => mockGetEffectiveMode(),
  isOpenFgaConfigured: () => mockIsOpenFgaConfigured(),
  getFgaClient: () => ({ check: (...args: unknown[]) => mockFgaClientCheck(...args) }),
  openFgaConfig: { mode: "shadow" },
}));

// Mock cache and circuit breaker
const mockGetCachedDecision = vi.fn();
const mockSetCachedDecision = vi.fn();
const mockClearAuthCache = vi.fn();
const mockIsCircuitBreakerOpen = vi.fn();
const mockRecordOpenFgaSuccess = vi.fn();
const mockRecordOpenFgaFailure = vi.fn();
const mockGetCircuitBreakerState = vi.fn();

vi.mock("./cache", () => ({
  buildCacheKey: (opts: {
    userId: string;
    tenantId: string;
    action: string;
    resource: { type: string; id: string };
    patientId?: string;
    appointmentId?: string;
    mode?: string;
  }) =>
    `${opts.userId}:${opts.tenantId}:${opts.action}:${opts.resource.type}:${opts.resource.id}${opts.patientId ? `:patient:${opts.patientId}` : ""}${opts.appointmentId ? `:appointment:${opts.appointmentId}` : ""}${opts.mode ? `:mode:${opts.mode}` : ""}`,
  getCachedDecision: (key: string) => mockGetCachedDecision(key),
  setCachedDecision: (key: string, decision: unknown, ttl: number) =>
    mockSetCachedDecision(key, decision, ttl),
  clearAuthCache: () => mockClearAuthCache(),
  getAuthCacheStats: () => ({ size: 0, hits: 0, misses: 0 }),
}));

vi.mock("./circuit-breaker", () => ({
  isCircuitBreakerOpen: () => mockIsCircuitBreakerOpen(),
  recordOpenFgaSuccess: () => mockRecordOpenFgaSuccess(),
  recordOpenFgaFailure: () => mockRecordOpenFgaFailure(),
  getCircuitBreakerState: () => mockGetCircuitBreakerState(),
}));

// Clear any cached modules from previous test files so our mocks take effect
vi.resetModules();

// Import check after mocking
const { checkAuthorization, getAuthorizationModeForRoute } = await import("./check");

describe("checkAuthorization", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetCachedDecision.mockReturnValue(undefined);
    mockIsCircuitBreakerOpen.mockReturnValue(false);
    mockGetCircuitBreakerState.mockReturnValue("closed");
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

  it("returns cached decision with source=cache when cache hit", async () => {
    mockGetEffectiveMode.mockReturnValue("enforce");
    mockIsOpenFgaConfigured.mockReturnValue(true);
    mockGetCachedDecision.mockReturnValue({
      allowed: true,
      mode: "enforce",
      source: "openfga",
    });

    const result = await checkAuthorization({
      userId: "user-1",
      tenantId: "tenant-1",
      action: "patient.read",
      resource: { type: "patient", id: "patient-1" },
    });

    expect(result.allowed).toBe(true);
    expect(result.source).toBe("cache");
    expect(mockFgaClientCheck).not.toHaveBeenCalled();
  });

  it("returns circuit breaker decision when circuit is open in enforce mode", async () => {
    mockGetEffectiveMode.mockReturnValue("enforce");
    mockIsOpenFgaConfigured.mockReturnValue(true);
    mockIsCircuitBreakerOpen.mockReturnValue(true);
    mockGetCircuitBreakerState.mockReturnValue("open");

    const result = await checkAuthorization({
      userId: "user-1",
      tenantId: "tenant-1",
      action: "patient.read",
      resource: { type: "patient", id: "patient-1" },
    });

    expect(result.allowed).toBe(false);
    expect(result.source).toBe("circuit_breaker");
    expect(result.reason).toBe("circuit_breaker_open");
    expect(mockFgaClientCheck).not.toHaveBeenCalled();
  });

  it("returns circuit breaker decision when circuit is open in shadow mode", async () => {
    mockGetEffectiveMode.mockReturnValue("shadow");
    mockIsOpenFgaConfigured.mockReturnValue(true);
    mockIsCircuitBreakerOpen.mockReturnValue(true);
    mockGetCircuitBreakerState.mockReturnValue("open");

    const result = await checkAuthorization({
      userId: "user-1",
      tenantId: "tenant-1",
      action: "patient.read",
      resource: { type: "patient", id: "patient-1" },
    });

    expect(result.allowed).toBe(true);
    expect(result.source).toBe("circuit_breaker");
    expect(result.reason).toBe("circuit_breaker_open");
    expect(mockFgaClientCheck).not.toHaveBeenCalled();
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
    expect(mockSetCachedDecision).toHaveBeenCalled();
    expect(mockRecordOpenFgaSuccess).toHaveBeenCalled();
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
    expect(mockSetCachedDecision).toHaveBeenCalled();
    expect(mockRecordOpenFgaSuccess).toHaveBeenCalled();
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
    expect(mockSetCachedDecision).toHaveBeenCalled();
    expect(mockRecordOpenFgaSuccess).toHaveBeenCalled();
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
    expect(mockRecordOpenFgaFailure).toHaveBeenCalled();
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
    expect(mockRecordOpenFgaFailure).toHaveBeenCalled();
  });

  it("uses provided mode override instead of global effective mode", async () => {
    mockGetEffectiveMode.mockReturnValue("shadow");
    mockIsOpenFgaConfigured.mockReturnValue(false);

    const result = await checkAuthorization({
      userId: "user-1",
      tenantId: "tenant-1",
      action: "patient.read",
      resource: { type: "patient", id: "patient-1" },
      mode: "enforce",
    });

    expect(result.allowed).toBe(false);
    expect(result.mode).toBe("enforce");
    expect(result.reason).toBe("openfga_not_configured");
  });

  it("forces enforce mode for canary tenants regardless of global mode", async () => {
    const originalEnv = process.env.OPENFGA_ENFORCE_CANARY_TENANTS;
    process.env.OPENFGA_ENFORCE_CANARY_TENANTS = "canary-tenant,other-tenant";
    mockGetEffectiveMode.mockReturnValue("shadow");
    mockIsOpenFgaConfigured.mockReturnValue(false);

    try {
      const result = await checkAuthorization({
        userId: "user-1",
        tenantId: "canary-tenant",
        action: "patient.read",
        resource: { type: "patient", id: "patient-1" },
      });

      expect(result.allowed).toBe(false);
      expect(result.mode).toBe("enforce");
      expect(result.reason).toBe("openfga_not_configured");
    } finally {
      process.env.OPENFGA_ENFORCE_CANARY_TENANTS = originalEnv;
    }
  });

  it("respects global shadow mode for non-canary tenants", async () => {
    const originalEnv = process.env.OPENFGA_ENFORCE_CANARY_TENANTS;
    process.env.OPENFGA_ENFORCE_CANARY_TENANTS = "canary-tenant";
    mockGetEffectiveMode.mockReturnValue("shadow");
    mockIsOpenFgaConfigured.mockReturnValue(false);

    try {
      const result = await checkAuthorization({
        userId: "user-1",
        tenantId: "regular-tenant",
        action: "patient.read",
        resource: { type: "patient", id: "patient-1" },
      });

      expect(result.allowed).toBe(true);
      expect(result.mode).toBe("shadow");
    } finally {
      process.env.OPENFGA_ENFORCE_CANARY_TENANTS = originalEnv;
    }
  });
});

describe("getAuthorizationModeForRoute", () => {
  it("returns enforce for /admin/ routes", () => {
    expect(getAuthorizationModeForRoute("/admin/patients")).toBe("enforce");
    expect(getAuthorizationModeForRoute("/admin/documents/new")).toBe("enforce");
  });

  it("returns enforce for specific admin table routes", () => {
    expect(getAuthorizationModeForRoute("/patients")).toBe("enforce");
    expect(getAuthorizationModeForRoute("/staff")).toBe("enforce");
    expect(getAuthorizationModeForRoute("/documents")).toBe("enforce");
    expect(getAuthorizationModeForRoute("/billing")).toBe("enforce");
    expect(getAuthorizationModeForRoute("/compliance")).toBe("enforce");
  });

  it("returns enforce for subpaths of specific routes", () => {
    expect(getAuthorizationModeForRoute("/patients/123")).toBe("enforce");
    expect(getAuthorizationModeForRoute("/billing/invoices")).toBe("enforce");
  });

  it("returns enforce for new critical routes", () => {
    expect(getAuthorizationModeForRoute("/ai-insights")).toBe("enforce");
    expect(getAuthorizationModeForRoute("/ai-assistant")).toBe("enforce");
    expect(getAuthorizationModeForRoute("/referrals")).toBe("enforce");
    expect(getAuthorizationModeForRoute("/statistics")).toBe("enforce");
    expect(getAuthorizationModeForRoute("/voice")).toBe("enforce");
    expect(getAuthorizationModeForRoute("/engagement/education")).toBe("enforce");
    expect(getAuthorizationModeForRoute("/engagement/reminders")).toBe("enforce");
  });

  it("returns shadow for non-admin routes", () => {
    expect(getAuthorizationModeForRoute("/provider/patients")).toBe("shadow");
    expect(getAuthorizationModeForRoute("/dashboard")).toBe("shadow");
    expect(getAuthorizationModeForRoute("/")).toBe("shadow");
  });
});
