import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { DashboardLayoutValue, DataLayerRuntime } from "@khanect/data-layer";
import { dashboardLayoutKeys } from "@khanect/data-layer";

export const DEFAULT_LAYOUT: DashboardLayoutValue = {
  version: 1,
  layouts: {
    lg: [
      { i: "stats-row", x: 0, y: 0, w: 3, h: 1 },
      { i: "department-occupancy", x: 0, y: 1, w: 1, h: 2 },
      { i: "inpatient-overview", x: 1, y: 1, w: 2, h: 1 },
      { i: "average-wait-time", x: 1, y: 2, w: 1, h: 1 },
      { i: "department-revenue", x: 2, y: 2, w: 1, h: 1 },
    ],
    md: [
      { i: "stats-row", x: 0, y: 0, w: 2, h: 1 },
      { i: "department-occupancy", x: 0, y: 1, w: 1, h: 2 },
      { i: "inpatient-overview", x: 1, y: 1, w: 1, h: 1 },
      { i: "average-wait-time", x: 1, y: 2, w: 1, h: 1 },
      { i: "department-revenue", x: 0, y: 3, w: 1, h: 1 },
    ],
    sm: [
      { i: "stats-row", x: 0, y: 0, w: 1, h: 1 },
      { i: "department-occupancy", x: 0, y: 1, w: 1, h: 2 },
      { i: "inpatient-overview", x: 0, y: 3, w: 1, h: 1 },
      { i: "average-wait-time", x: 0, y: 4, w: 1, h: 1 },
      { i: "department-revenue", x: 0, y: 5, w: 1, h: 1 },
    ],
  },
  visibleWidgets: [
    "stats-row",
    "department-occupancy",
    "inpatient-overview",
    "average-wait-time",
    "department-revenue",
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
    queryKey: dashboardLayoutKeys.detail(userId),
    queryFn: async () => {
      const result = await runtime.dashboardLayout.get();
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
