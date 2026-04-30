import { createLazyFileRoute } from "@tanstack/react-router";
import { useMemo, useState, useCallback, useRef } from "react";

import type { AverageWaitTimeDatum, TimePeriod } from "../components/dashboard/AverageWaitTimeCard";
import type { DepartmentRevenueDatum } from "../components/dashboard/DepartmentRevenueCard";
import type { DepartmentOccupancyItem } from "../components/dashboard/DepartmentOccupancyCard";
import type { InpatientOverviewDatum } from "../components/dashboard/InpatientOverviewCard";
import { DashboardGrid } from "../components/dashboard/DashboardGrid";
import { EditModeToolbar } from "../components/dashboard/EditModeToolbar";
import { WidgetPicker } from "../components/dashboard/WidgetPicker";
import { WIDGET_MAP } from "../components/dashboard/widgets/registry";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { useDashboardLayout } from "../lib/dashboard/useDashboardLayout";
import type { BedAvailabilityWidgetProps } from "../components/dashboard/widgets/BedAvailabilityWidget";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_admin/dashboard")({
  component: DashboardPage,
});

const PATIENT_DATA = [
  { month: "Jan", value: 85 },
  { month: "Feb", value: 92 },
  { month: "Mar", value: 78 },
  { month: "Apr", value: 105 },
  { month: "May", value: 118 },
  { month: "Jun", value: 125 },
  { month: "Jul", value: 134 },
  { month: "Aug", value: 128 },
  { month: "Sep", value: 110 },
  { month: "Oct", value: 95 },
  { month: "Nov", value: 88 },
  { month: "Dec", value: 102 },
] satisfies InpatientOverviewDatum[];

const DEPARTMENT_OCCUPANCY = [
  { name: "ICU", occupancy: 84, detail: "21 / 25 beds" },
  { name: "Emergency", occupancy: 68, detail: "34 / 50 beds" },
  { name: "Surgery", occupancy: 72, detail: "18 / 25 beds" },
  { name: "Pediatrics", occupancy: 56, detail: "14 / 25 beds" },
] satisfies DepartmentOccupancyItem[];

const WAIT_TIME_DATA: Record<TimePeriod, AverageWaitTimeDatum[]> = {
  "this-week": [
    { label: "M", minutes: 180 },
    { label: "T", minutes: 240 },
    { label: "W", minutes: 300 },
  ],
  "last-week": [
    { label: "M", minutes: 120 },
    { label: "T", minutes: 180 },
    { label: "W", minutes: 480 },
    { label: "Th", minutes: 360 },
    { label: "F", minutes: 240 },
    { label: "S", minutes: 300 },
    { label: "S", minutes: 150 },
  ],
  "last-month": [
    { label: "Wk1", minutes: 210 },
    { label: "Wk2", minutes: 300 },
    { label: "Wk3", minutes: 270 },
    { label: "Wk4", minutes: 360 },
  ],
};

const DEPARTMENT_REVENUE = [
  { name: "Surgery", revenue: 14 },
  { name: "ICU", revenue: 9.3 },
  { name: "Emergency", revenue: 6.8 },
  { name: "Pediatrics", revenue: 4 },
] satisfies DepartmentRevenueDatum[];

function DashboardPage() {
  const { session } = Route.useRouteContext() as { session: { userId: string } };
  const userId = session.userId ?? "";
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

  const widgetProps = useMemo(
    () => ({
      "bed-availability": { availability: "68 / 120" } satisfies BedAvailabilityWidgetProps,
      "department-occupancy": {
        occupancy: 22,
        comparisonLabel: "from yesterday",
        departments: DEPARTMENT_OCCUPANCY,
      },
      "inpatient-overview": { data: PATIENT_DATA },
      "average-wait-time": { data: WAIT_TIME_DATA },
      "department-revenue": { data: DEPARTMENT_REVENUE },
    }),
    [],
  );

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
