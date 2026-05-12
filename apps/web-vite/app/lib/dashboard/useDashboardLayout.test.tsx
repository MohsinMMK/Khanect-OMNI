import { describe, expect, it, vi, beforeEach } from "vite-plus/test";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { DashboardLayoutValue, DataLayerRuntime } from "@khanect/data-layer";

import { useDashboardLayout, DEFAULT_LAYOUT } from "./useDashboardLayout";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("useDashboardLayout", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  it("falls back to DEFAULT_LAYOUT when server returns null", async () => {
    const runtime: DataLayerRuntime = {
      ...({} as unknown as DataLayerRuntime),
      dashboardLayout: {
        get: vi.fn().mockResolvedValue(null),
        update: vi.fn().mockResolvedValue({ success: true }),
      },
    };

    const { result } = renderHook(() => useDashboardLayout({ runtime, userId: "user-1" }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.layout).toEqual(DEFAULT_LAYOUT);
  });

  it("returns server layout when present", async () => {
    const serverLayout: DashboardLayoutValue = {
      version: 4,
      layouts: {
        lg: [{ i: "patient-count", x: 0, y: 0, w: 1, h: 1 }],
      },
      visibleWidgets: ["patient-count"],
    };

    const runtime: DataLayerRuntime = {
      ...({} as unknown as DataLayerRuntime),
      dashboardLayout: {
        get: vi.fn().mockResolvedValue(serverLayout),
        update: vi.fn().mockResolvedValue({ success: true }),
      },
    };

    const { result } = renderHook(() => useDashboardLayout({ runtime, userId: "user-1" }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.layout).toEqual(serverLayout));
  });

  it("calls update mutation on saveLayout", async () => {
    const update = vi.fn().mockResolvedValue({ success: true });
    const runtime: DataLayerRuntime = {
      ...({} as unknown as DataLayerRuntime),
      dashboardLayout: {
        get: vi.fn().mockResolvedValue(null),
        update,
      },
    };

    const { result } = renderHook(() => useDashboardLayout({ runtime, userId: "user-1" }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    result.current.saveLayout(DEFAULT_LAYOUT);
    await waitFor(() => expect(update).toHaveBeenCalledWith(DEFAULT_LAYOUT));
  });
});
