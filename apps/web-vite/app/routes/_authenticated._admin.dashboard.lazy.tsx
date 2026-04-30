import { createLazyFileRoute } from "@tanstack/react-router";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { useMemo, useState, useCallback, useRef } from "react";

import { DashboardGrid } from "../components/dashboard/DashboardGrid";
import { EditModeToolbar } from "../components/dashboard/EditModeToolbar";
import { WidgetPicker } from "../components/dashboard/WidgetPicker";
import { WIDGET_MAP } from "../components/dashboard/widgets/registry";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { useDashboardLayout } from "../lib/dashboard/useDashboardLayout";
import type { BedAvailabilityWidgetProps } from "../components/dashboard/widgets/BedAvailabilityWidget";
import { getDashboardStatsServerFn } from "../lib/server-fns/statistics";
import type { DashboardStatsResult } from "../lib/server/statistics-data";

const webRuntime = createWebRuntime();

const dashboardStatsQueryOptions = queryOptions<DashboardStatsResult>({
  queryKey: ["dashboard", "stats"],
  queryFn: () => getDashboardStatsServerFn(),
  staleTime: 30_000,
});

export const Route = createLazyFileRoute("/_authenticated/_admin/dashboard")({
  component: DashboardPage,
});

// Hardcoded chart data removed — widgets now query real data via statisticsOverviewQueryOptions

function DashboardPage() {
  const { session } = Route.useRouteContext() as { session: { userId: string } };
  const userId = session.userId ?? "";

  const { data: stats } = useQuery(dashboardStatsQueryOptions);
  const { layout, saveLayout, resetToDefault } = useDashboardLayout({
    runtime: webRuntime,
    userId,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const debounceRef = useRef<number | null>(null);

  const handleLayoutChange = useCallback(
    (nextLayout: typeof layout) => {
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
      debounceRef.current = window.setTimeout(() => {
        saveLayout(nextLayout);
      }, 800);
    },
    [saveLayout],
  );

  const handleToggleWidget = useCallback(
    (widgetId: string) => {
      const isVisible = layout.visibleWidgets.includes(widgetId);
      if (isVisible) {
        const canRemove = layout.visibleWidgets.length > 1;
        if (!canRemove) return;
        const nextVisible = layout.visibleWidgets.filter((id) => id !== widgetId);
        const nextLayouts = {
          lg: layout.layouts.lg.filter((item) => item.i !== widgetId),
          md: layout.layouts.md?.filter((item) => item.i !== widgetId),
          sm: layout.layouts.sm?.filter((item) => item.i !== widgetId),
        };
        handleLayoutChange({ ...layout, layouts: nextLayouts, visibleWidgets: nextVisible });
      } else {
        const def = WIDGET_MAP.get(widgetId);
        if (!def) return;
        const newItem = {
          i: widgetId,
          x: 0,
          y: Infinity,
          w: def.defaultSize.w,
          h: def.defaultSize.h,
        };
        const nextVisible = [...layout.visibleWidgets, widgetId];
        const nextLayouts = {
          lg: [...layout.layouts.lg, newItem],
          md: layout.layouts.md ? [...layout.layouts.md, newItem] : undefined,
          sm: layout.layouts.sm ? [...layout.layouts.sm, newItem] : undefined,
        };
        handleLayoutChange({ ...layout, layouts: nextLayouts, visibleWidgets: nextVisible });
      }
    },
    [layout, handleLayoutChange],
  );

  const widgetProps = useMemo(() => {
    const charts = stats?.charts;
    const deptOccupancy = charts?.departmentOccupancy ?? [];
    const avgOccupancy =
      deptOccupancy.length > 0
        ? Math.round(deptOccupancy.reduce((sum, d) => sum + d.occupancy, 0) / deptOccupancy.length)
        : 0;

    return {
      "bed-availability": {
        occupied: stats?.overview.occupiedBeds ?? 0,
        available: stats?.overview.availableBeds ?? 0,
        total: stats?.overview.occupancyCount ?? 0,
      } satisfies BedAvailabilityWidgetProps,
      "department-occupancy": {
        occupancy: avgOccupancy,
        comparisonLabel: "from yesterday",
        departments: deptOccupancy,
      },
      "inpatient-overview": { data: charts?.monthlyAdmissions ?? [] },
      "average-wait-time": {
        data: charts?.waitTimes ?? {
          "this-week": [],
          "last-week": [],
          "last-month": [],
        },
      },
      "department-revenue": { data: charts?.departmentRevenue ?? [] },
    };
  }, [stats]);

  return (
    <div className="flex min-h-full flex-col gap-3 overflow-hidden px-4 pt-4 pb-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Real-time hospital operations at a glance.
          </p>
        </div>
        <EditModeToolbar
          isEditing={isEditing}
          onToggleEdit={() => setIsEditing((v) => !v)}
          onReset={() => {
            resetToDefault();
            setIsEditing(false);
          }}
          onOpenPicker={() => setPickerOpen(true)}
        />
      </div>

      <div className="min-h-0 flex-1">
        <DashboardGrid
          layout={layout}
          isEditing={isEditing}
          onLayoutChange={handleLayoutChange}
          widgetProps={widgetProps}
        />
      </div>

      <WidgetPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        visibleWidgets={layout.visibleWidgets}
        onToggleWidget={handleToggleWidget}
      />
    </div>
  );
}
