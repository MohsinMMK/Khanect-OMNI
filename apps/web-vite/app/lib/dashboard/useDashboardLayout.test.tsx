import { describe, expect, it, vi, beforeEach } from "vite-plus/test";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { DashboardLayoutValue, DataLayerRuntime } from "@khanect/data-layer";

import {
  useDashboardLayout,
  DEFAULT_LAYOUT,
  migrateDashboardLayout,
} from "./useDashboardLayout";
import { WIDGET_REGISTRY } from "../../components/dashboard/widgets/registry";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return {
    queryClient,
    Wrapper({ children }: { children: ReactNode }) {
      return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
    },
  };
}

function makeRuntime(overrides: {
  get?: ReturnType<typeof vi.fn>;
  update?: ReturnType<typeof vi.fn>;
}): DataLayerRuntime {
  return {
    ...({} as unknown as DataLayerRuntime),
    dashboardLayout: {
      get: (overrides.get ??
        vi.fn().mockResolvedValue(null)) as DataLayerRuntime["dashboardLayout"]["get"],
      update: (overrides.update ??
        vi.fn().mockResolvedValue({
          success: true,
        })) as DataLayerRuntime["dashboardLayout"]["update"],
    },
  };
}

describe("migrateDashboardLayout", () => {
  it("preserves every x/y/w/h and visibleWidgets for stale v4/v5/v6 layouts", () => {
    for (const version of [4, 5, 6] as const) {
      const stale: DashboardLayoutValue = {
        version,
        layouts: {
          lg: [
            { i: "department-occupancy", x: 0, y: 1, w: 1, h: 4 },
            { i: "average-wait-time", x: 1, y: 3, w: 2, h: 2 },
          ],
          md: [{ i: "average-wait-time", x: 0, y: 2, w: 1, h: 1 }],
          sm: [{ i: "alerts-feed", x: 0, y: 9, w: 1, h: 3 }],
        },
        visibleWidgets: ["department-occupancy", "average-wait-time", "alerts-feed"],
      };

      const migrated = migrateDashboardLayout(stale);
      expect(migrated.version).toBe(DEFAULT_LAYOUT.version);
      expect(migrated.layouts).toEqual(stale.layouts);
      expect(migrated.visibleWidgets).toEqual(stale.visibleWidgets);
      // Must not replace with DEFAULT geometry
      expect(migrated.layouts.lg).not.toEqual(DEFAULT_LAYOUT.layouts.lg);
    }
  });

  it("returns the same reference when version already matches", () => {
    const current: DashboardLayoutValue = {
      version: DEFAULT_LAYOUT.version,
      layouts: { lg: [{ i: "patient-count", x: 0, y: 0, w: 1, h: 1 }] },
      visibleWidgets: ["patient-count"],
    };
    expect(migrateDashboardLayout(current)).toBe(current);
  });
});

describe("useDashboardLayout", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  it("falls back to DEFAULT_LAYOUT when server returns null (no write)", async () => {
    const update = vi.fn().mockResolvedValue({ success: true });
    const runtime = makeRuntime({
      get: vi.fn().mockResolvedValue(null),
      update,
    });

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useDashboardLayout({ runtime, userId: "user-1" }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.layout).toEqual(DEFAULT_LAYOUT);
    // Page load performs zero layout writes
    expect(update).not.toHaveBeenCalled();
  });

  it("returns server layout when present", async () => {
    const serverLayout: DashboardLayoutValue = {
      version: 7,
      layouts: {
        lg: [{ i: "patient-count", x: 0, y: 0, w: 1, h: 1 }],
      },
      visibleWidgets: ["patient-count"],
    };

    const runtime = makeRuntime({
      get: vi.fn().mockResolvedValue(serverLayout),
    });

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useDashboardLayout({ runtime, userId: "user-1" }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.layout).toEqual(serverLayout));
  });

  it("non-destructively migrates stale v6 geometry without writing", async () => {
    const update = vi.fn().mockResolvedValue({ success: true });
    const staleV6: DashboardLayoutValue = {
      version: 6,
      layouts: {
        lg: [
          { i: "department-occupancy", x: 0, y: 1, w: 1, h: 4 },
          { i: "average-wait-time", x: 1, y: 3, w: 2, h: 2 },
        ],
      },
      visibleWidgets: ["department-occupancy", "average-wait-time"],
    };

    const runtime = makeRuntime({
      get: vi.fn().mockResolvedValue(staleV6),
      update,
    });

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useDashboardLayout({ runtime, userId: "user-1" }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.layout.version).toBe(7);
    expect(result.current.layout.layouts).toEqual(staleV6.layouts);
    expect(result.current.layout.visibleWidgets).toEqual(staleV6.visibleWidgets);
    expect(update).not.toHaveBeenCalled();
  });

  it("calls update mutation on saveLayout and updates cache only on success", async () => {
    const update = vi.fn().mockResolvedValue({ success: true });
    const runtime = makeRuntime({
      get: vi.fn().mockResolvedValue(null),
      update,
    });

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useDashboardLayout({ runtime, userId: "user-1" }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const custom: DashboardLayoutValue = {
      version: 7,
      layouts: {
        lg: [{ i: "alerts-feed", x: 0, y: 0, w: 1, h: 3 }],
      },
      visibleWidgets: ["alerts-feed"],
    };

    act(() => {
      result.current.saveLayout(custom);
    });
    await waitFor(() => expect(update).toHaveBeenCalledWith(custom));
    await waitFor(() => expect(result.current.layout).toEqual(custom));
    expect(result.current.isSaveError).toBe(false);
  });

  it("surfaces save failure and does not update cache as successful", async () => {
    const update = vi.fn().mockRejectedValue(new Error("Failed to save dashboard layout. Please try again."));
    const runtime = makeRuntime({
      get: vi.fn().mockResolvedValue(null),
      update,
    });

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useDashboardLayout({ runtime, userId: "user-1" }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.layout).toEqual(DEFAULT_LAYOUT);

    const custom: DashboardLayoutValue = {
      version: 7,
      layouts: {
        lg: [{ i: "alerts-feed", x: 1, y: 2, w: 1, h: 2 }],
      },
      visibleWidgets: ["alerts-feed"],
    };

    act(() => {
      result.current.saveLayout(custom);
    });

    await waitFor(() => expect(result.current.isSaveError).toBe(true));
    expect(result.current.saveError).toMatch(/Failed to save dashboard layout/);
    // Cache must still be defaults — failed save must not pretend success
    expect(result.current.layout).toEqual(DEFAULT_LAYOUT);
  });

  it("surfaces fetch failure accessibly without pretending success", async () => {
    const runtime = makeRuntime({
      get: vi.fn().mockRejectedValue(new Error("Failed to load dashboard layout. Please try again.")),
    });

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useDashboardLayout({ runtime, userId: "user-1" }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isFetchError).toBe(true));
    expect(result.current.fetchError).toMatch(/Failed to load dashboard layout/);
  });

  it("reset writes defaults only after explicit action", async () => {
    const update = vi.fn().mockResolvedValue({ success: true });
    const serverLayout: DashboardLayoutValue = {
      version: 7,
      layouts: {
        lg: [{ i: "alerts-feed", x: 0, y: 0, w: 1, h: 3 }],
      },
      visibleWidgets: ["alerts-feed"],
    };

    const runtime = makeRuntime({
      get: vi.fn().mockResolvedValue(serverLayout),
      update,
    });

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useDashboardLayout({ runtime, userId: "user-1" }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.layout).toEqual(serverLayout));
    expect(update).not.toHaveBeenCalled();

    act(() => {
      result.current.resetToDefault();
    });

    await waitFor(() => expect(update).toHaveBeenCalledWith(DEFAULT_LAYOUT));
    await waitFor(() => expect(result.current.layout).toEqual(DEFAULT_LAYOUT));
  });
});

describe("DEFAULT_LAYOUT v7 compact responsive geometry", () => {
  it("uses compact lg rows and differentiated md/sm heights", () => {
    expect(DEFAULT_LAYOUT.version).toBe(7);

    const byId = (bp: "lg" | "md" | "sm") =>
      Object.fromEntries(DEFAULT_LAYOUT.layouts[bp]!.map((i) => [i.i, i]));

    const lg = byId("lg");
    expect(lg["department-occupancy"]).toMatchObject({ x: 0, y: 1, w: 1, h: 2 });
    expect(lg["inpatient-overview"]).toMatchObject({ x: 1, y: 1, w: 2, h: 2 });
    expect(lg["alerts-feed"]).toMatchObject({ x: 3, y: 1, w: 1, h: 2 });
    expect(lg["average-wait-time"]).toMatchObject({ x: 0, y: 3, w: 2, h: 2 });
    expect(lg["department-revenue"]).toMatchObject({ x: 2, y: 3, w: 2, h: 2 });

    const md = byId("md");
    expect(md["department-occupancy"]).toMatchObject({ x: 0, y: 2, w: 1, h: 2 });
    expect(md["inpatient-overview"]).toMatchObject({ x: 1, y: 2, w: 1, h: 1 });
    expect(md["average-wait-time"]).toMatchObject({ x: 1, y: 3, w: 1, h: 1 });
    expect(md["department-revenue"]).toMatchObject({ x: 0, y: 4, w: 1, h: 1 });
    expect(md["alerts-feed"]).toMatchObject({ x: 1, y: 4, w: 1, h: 2 });

    const sm = byId("sm");
    expect(sm["department-occupancy"]).toMatchObject({ x: 0, y: 4, w: 1, h: 2 });
    expect(sm["inpatient-overview"]).toMatchObject({ x: 0, y: 6, w: 1, h: 1 });
    expect(sm["average-wait-time"]).toMatchObject({ x: 0, y: 7, w: 1, h: 1 });
    expect(sm["department-revenue"]).toMatchObject({ x: 0, y: 8, w: 1, h: 1 });
    expect(sm["alerts-feed"]).toMatchObject({ x: 0, y: 9, w: 1, h: 2 });
  });

  it("registry size matrix matches pre-task definitions (no forced panel min h=2)", () => {
    const sizes = Object.fromEntries(
      WIDGET_REGISTRY.map((w) => [
        w.id,
        { d: w.defaultSize, min: w.minSize, max: w.maxSize },
      ]),
    );

    expect(sizes["patient-count"]).toEqual({
      d: { w: 1, h: 1 },
      min: { w: 1, h: 1 },
      max: { w: 2, h: 1 },
    });
    expect(sizes["department-occupancy"]).toEqual({
      d: { w: 1, h: 2 },
      min: { w: 1, h: 2 },
      max: { w: 2, h: 3 },
    });
    expect(sizes["inpatient-overview"]).toEqual({
      d: { w: 2, h: 1 },
      min: { w: 1, h: 1 },
      max: { w: 3, h: 2 },
    });
    expect(sizes["average-wait-time"]).toEqual({
      d: { w: 1, h: 1 },
      min: { w: 1, h: 1 },
      max: { w: 2, h: 2 },
    });
    expect(sizes["department-revenue"]).toEqual({
      d: { w: 1, h: 1 },
      min: { w: 1, h: 1 },
      max: { w: 2, h: 2 },
    });
    expect(sizes["alerts-feed"].min.h).toBe(1);
    expect(sizes["recent-activity"].min.h).toBe(1);
    expect(sizes["patient-vitals"].min.h).toBe(1);
  });
});
