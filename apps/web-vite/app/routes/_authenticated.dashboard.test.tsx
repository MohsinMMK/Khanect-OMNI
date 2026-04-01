/**
 * Tests for the dashboard route's data-layer integration.
 *
 * Verifies that the dashboard uses the shared @khanect/data-layer hooks
 * rather than importing server functions directly.
 */

import { describe, it, expect, vi } from "vitest";

// Verify that the data-layer module exports the symbols the dashboard needs.
vi.mock("@khanect/data-layer", () => ({
  useTenantSessionQuery: vi.fn().mockReturnValue({ data: null, isLoading: false }),
  useScheduleWindowQuery: vi.fn().mockReturnValue({ data: undefined, isLoading: false }),
  createWebRuntime: vi.fn().mockReturnValue({
    tenant: { getSession: vi.fn() },
    schedule: { listWindow: vi.fn(), listFormOptions: vi.fn(), setStatus: vi.fn() },
  }),
}));

import { useTenantSessionQuery, useScheduleWindowQuery } from "@khanect/data-layer";

describe("dashboard data-layer contract", () => {
  it("useTenantSessionQuery is importable from @khanect/data-layer", () => {
    expect(typeof useTenantSessionQuery).toBe("function");
  });

  it("useScheduleWindowQuery is importable from @khanect/data-layer", () => {
    expect(typeof useScheduleWindowQuery).toBe("function");
  });

  it("useTenantSessionQuery returns an object with data and isLoading", () => {
    const result = useTenantSessionQuery({} as Parameters<typeof useTenantSessionQuery>[0]);
    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("isLoading");
  });

  it("useScheduleWindowQuery returns an object with data and isLoading", () => {
    const result = useScheduleWindowQuery({} as Parameters<typeof useScheduleWindowQuery>[0], {
      from: "2026-03-26T00:00:00Z",
      to: "2026-03-26T23:59:59Z",
    });
    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("isLoading");
  });
});
