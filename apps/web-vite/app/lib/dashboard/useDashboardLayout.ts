import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { DashboardLayoutValue, DataLayerRuntime } from "@khanect/data-layer";
import { dashboardLayoutKeys } from "@khanect/data-layer";

/**
 * DEFAULT_LAYOUT version 7 — compact desktop composition without empty row spans.
 *
 * v6 restored responsive differentiation but retained an oversized lg h=4
 * occupancy panel. v7 keeps compact md/sm heights and uses two balanced lg
 * analytical rows.
 *
 * Differentiated geometry (intentional):
 * - KPI: h=1
 * - LG panels: h=2 in balanced 1+2+1 and 2+2 rows
 * - MD/SM Occupancy + Alerts: h=2
 * - MD/SM Inpatient + Wait + Revenue: h=1
 */
export const DEFAULT_LAYOUT: DashboardLayoutValue = {
  version: 7,
  layouts: {
    lg: [
      // Row 1: four 1×1 stat cards across all columns
      { i: "patient-count", x: 0, y: 0, w: 1, h: 1 },
      { i: "staff-count", x: 1, y: 0, w: 1, h: 1 },
      { i: "appointments-today", x: 2, y: 0, w: 1, h: 1 },
      { i: "bed-availability", x: 3, y: 0, w: 1, h: 1 },

      // Rows 2-3: occupancy + inpatient overview + alerts (1+2+1)
      { i: "department-occupancy", x: 0, y: 1, w: 1, h: 2 },
      { i: "inpatient-overview", x: 1, y: 1, w: 2, h: 2 },
      { i: "alerts-feed", x: 3, y: 1, w: 1, h: 2 },

      // Rows 4-5: balanced analytical pair (2+2)
      { i: "average-wait-time", x: 0, y: 3, w: 2, h: 2 },
      { i: "department-revenue", x: 2, y: 3, w: 2, h: 2 },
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

export const DASHBOARD_LAYOUT_LOAD_ERROR_MESSAGE =
  "Failed to load dashboard layout. Please try again.";
export const DASHBOARD_LAYOUT_SAVE_ERROR_MESSAGE =
  "Failed to save dashboard layout. Please try again.";

/**
 * Non-destructive in-memory migration: preserve every saved breakpoint item
 * x/y/w/h and visibleWidgets; only normalize version. Never writes to the server.
 */
export function migrateDashboardLayout(
  saved: DashboardLayoutValue,
  currentVersion: number = DEFAULT_LAYOUT.version,
): DashboardLayoutValue {
  if (saved.version === currentVersion) {
    return saved;
  }
  return {
    version: currentVersion,
    layouts: saved.layouts,
    visibleWidgets: saved.visibleWidgets,
  };
}

function toSafeErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message && !/supabase|postgres|PGRST|current_tenant|postgrest/i.test(error.message)) {
    // Prefer server SafeMessage strings when present
    if (
      error.message === DASHBOARD_LAYOUT_LOAD_ERROR_MESSAGE ||
      error.message === DASHBOARD_LAYOUT_SAVE_ERROR_MESSAGE ||
      error.message.includes("not authorized") ||
      error.message.includes("Failed to load") ||
      error.message.includes("Failed to save")
    ) {
      return error.message;
    }
  }
  return fallback;
}

export function useDashboardLayout({
  runtime,
  userId,
}: {
  runtime: DataLayerRuntime;
  userId: string;
}) {
  const queryClient = useQueryClient();
  const layoutQueryKey = useMemo(
    () => [...dashboardLayoutKeys.detail(userId), DEFAULT_LAYOUT.version],
    [userId],
  );

  const query = useQuery({
    // Include version in queryKey so layout schema changes invalidate old cache
    queryKey: layoutQueryKey,
    queryFn: async () => {
      const result = await runtime.dashboardLayout.get();
      if (result == null) {
        return DEFAULT_LAYOUT;
      }
      // Non-destructive: keep saved geometry; bump version in memory only
      return migrateDashboardLayout(result);
    },
    enabled: typeof window !== "undefined" && Boolean(userId),
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const mutation = useMutation({
    mutationFn: async (value: DashboardLayoutValue) => {
      return runtime.dashboardLayout.update(value);
    },
    onSuccess: (_data, variables) => {
      // Cache only the exact successfully saved value — no optimistic pretend-success
      queryClient.setQueryData(layoutQueryKey, variables);
    },
  });

  const saveLayout = useCallback(
    (value: DashboardLayoutValue) => {
      mutation.mutate(value);
    },
    [mutation],
  );

  /** Explicit user action only — sole path that replaces geometry with defaults. */
  const resetToDefault = useCallback(() => {
    mutation.mutate(DEFAULT_LAYOUT);
  }, [mutation]);

  const layout = useMemo(() => query.data ?? DEFAULT_LAYOUT, [query.data]);

  const fetchError = query.isError
    ? toSafeErrorMessage(query.error, DASHBOARD_LAYOUT_LOAD_ERROR_MESSAGE)
    : null;
  const saveError = mutation.isError
    ? toSafeErrorMessage(mutation.error, DASHBOARD_LAYOUT_SAVE_ERROR_MESSAGE)
    : null;

  return {
    layout,
    isLoading: query.isLoading,
    isPending: mutation.isPending,
    isFetchError: query.isError,
    fetchError,
    isSaveError: mutation.isError,
    saveError,
    saveLayout,
    resetToDefault,
  };
}
