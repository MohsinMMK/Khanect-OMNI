import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { DashboardLayoutValue, DataLayerRuntime } from "@khanect/data-layer";
import { dashboardLayoutKeys } from "@khanect/data-layer";

export const DEFAULT_LAYOUT: DashboardLayoutValue = {
  version: 4,
  layouts: {
    lg: [
      // Row 1: four 1×1 stat cards across all columns
      { i: "patient-count", x: 0, y: 0, w: 1, h: 1 },
      { i: "staff-count", x: 1, y: 0, w: 1, h: 1 },
      { i: "appointments-today", x: 2, y: 0, w: 1, h: 1 },
      { i: "bed-availability", x: 3, y: 0, w: 1, h: 1 },

      // Col 1 (x=0): department occupancy spans rows 2-5
      { i: "department-occupancy", x: 0, y: 1, w: 1, h: 4 },

      // Cols 2-3 (x=1..2): inpatient overview spans rows 2-3
      { i: "inpatient-overview", x: 1, y: 1, w: 2, h: 2 },

      // Col 4 (x=3): active alerts spans rows 2-3
      { i: "alerts-feed", x: 3, y: 1, w: 1, h: 2 },

      // Cols 2-3 (x=1..2): average wait time spans rows 4-5
      { i: "average-wait-time", x: 1, y: 3, w: 2, h: 2 },

      // Col 4 (x=3): department revenue spans rows 4-5
      { i: "department-revenue", x: 3, y: 3, w: 1, h: 2 },
    ],
    md: [
      { i: "patient-count", x: 0, y: 0, w: 1, h: 1 },
      { i: "staff-count", x: 1, y: 0, w: 1, h: 1 },
      { i: "appointments-today", x: 0, y: 1, w: 1, h: 1 },
      { i: "bed-availability", x: 1, y: 1, w: 1, h: 1 },
      { i: "department-occupancy", x: 0, y: 2, w: 1, h: 2 },
      { i: "inpatient-overview", x: 1, y: 2, w: 1, h: 1 },
      { i: "average-wait-time", x: 1, y: 3, w: 1, h: 1 },
      { i: "department-revenue", x: 0, y: 4, w: 1, h: 1 },
      { i: "alerts-feed", x: 1, y: 4, w: 1, h: 2 },
    ],
    sm: [
      { i: "patient-count", x: 0, y: 0, w: 1, h: 1 },
      { i: "staff-count", x: 0, y: 1, w: 1, h: 1 },
      { i: "appointments-today", x: 0, y: 2, w: 1, h: 1 },
      { i: "bed-availability", x: 0, y: 3, w: 1, h: 1 },
      { i: "department-occupancy", x: 0, y: 4, w: 1, h: 2 },
      { i: "inpatient-overview", x: 0, y: 6, w: 1, h: 1 },
      { i: "average-wait-time", x: 0, y: 7, w: 1, h: 1 },
      { i: "department-revenue", x: 0, y: 8, w: 1, h: 1 },
      { i: "alerts-feed", x: 0, y: 9, w: 1, h: 2 },
    ],
  },
  visibleWidgets: [
    "patient-count",
    "staff-count",
    "appointments-today",
    "bed-availability",
    "department-occupancy",
    "inpatient-overview",
    "average-wait-time",
    "department-revenue",
    "alerts-feed",
  ],
};

export function useDashboardLayout({
  runtime,
  userId,
}: {
  runtime: DataLayerRuntime;
  userId: string;
}) {
  const queryClient = useQueryClient();

  const query = useQuery({
    // Include version in queryKey so layout changes invalidate old cache
    queryKey: [...dashboardLayoutKeys.detail(userId), DEFAULT_LAYOUT.version],
    queryFn: async () => {
      const result = await runtime.dashboardLayout.get();
      // Reset to default if layout version changed (e.g., column count update)
      if (result && result.version !== DEFAULT_LAYOUT.version) {
        return DEFAULT_LAYOUT;
      }
      return result ?? DEFAULT_LAYOUT;
    },
    enabled: typeof window !== "undefined" && Boolean(userId),
    staleTime: 1000 * 60 * 5,
  });

  const mutation = useMutation({
    mutationFn: async (value: DashboardLayoutValue) => {
      return runtime.dashboardLayout.update(value);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardLayoutKeys.detail(userId) });
    },
  });

  const saveLayout = useCallback(
    (value: DashboardLayoutValue) => {
      mutation.mutate(value);
    },
    [mutation],
  );

  const resetToDefault = useCallback(() => {
    mutation.mutate(DEFAULT_LAYOUT);
  }, [mutation]);

  const layout = useMemo(() => query.data ?? DEFAULT_LAYOUT, [query.data]);

  return {
    layout,
    isLoading: query.isLoading,
    isPending: mutation.isPending,
    saveLayout,
    resetToDefault,
  };
}
