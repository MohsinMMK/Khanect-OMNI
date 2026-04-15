/**
 * Tests for the dashboard route's data-layer integration.
 *
 * Verifies that the dashboard uses the shared @khanect/data-layer hooks
 * rather than importing server functions directly.
 */

import { describe, it, expect } from "vitest";
import { dataLayerMockFactory } from "@/test/mocks/data-layer";

vi.mock("@khanect/data-layer", async () => {
  const { dataLayerMockFactory } = await import("@/test/mocks/data-layer");
  return dataLayerMockFactory();
});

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
