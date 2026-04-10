import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { patientsListQueryOptions, staffListQueryOptions } from "@khanect/data-layer";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";

import {
  AverageWaitTimeCard,
  type AverageWaitTimeDatum,
  type TimePeriod,
} from "../components/dashboard/AverageWaitTimeCard";
import {
  DepartmentRevenueCard,
  type DepartmentRevenueDatum,
} from "../components/dashboard/DepartmentRevenueCard";
import {
  DepartmentOccupancyCard,
  type DepartmentOccupancyItem,
} from "../components/dashboard/DepartmentOccupancyCard";
import { InpatientOverviewCard, type InpatientOverviewDatum } from "../components/dashboard/InpatientOverviewCard";
import { createWebRuntime } from "../lib/data-layer/runtime";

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

const dashboardCardClassName =
  "border-transparent ring-0 bg-background/80 shadow-[0_0_16px_rgba(15,23,42,0.05)] backdrop-blur-sm";

function DashboardPage() {
  // Use useQuery with enabled: false during SSR to prevent auth errors
  // JWT interceptor only runs on client, so we skip SSR for auth-required data
  const { data: patientsResult } = useQuery({
    ...patientsListQueryOptions(webRuntime),
    enabled: typeof window !== 'undefined',
  });
  const { data: staffResult } = useQuery({
    ...staffListQueryOptions(webRuntime),
    enabled: typeof window !== 'undefined',
  });

  return (
    <div className="flex min-h-full flex-col gap-3 overflow-hidden px-4 pt-4 pb-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">Real-time hospital operations at a glance.</p>
      </div>

      <div className="grid shrink-0 gap-3 md:grid-cols-3">
        <Card className={dashboardCardClassName}>
          <CardHeader className="pb-1.5"><CardTitle>Total Patients</CardTitle></CardHeader>
          <CardContent className="pt-0"><p className="text-2xl font-bold">{patientsResult?.patients.length ?? 0}</p></CardContent>
        </Card>
        <Card className={dashboardCardClassName}>
          <CardHeader className="pb-1.5"><CardTitle>Total Staff</CardTitle></CardHeader>
          <CardContent className="pt-0"><p className="text-2xl font-bold">{staffResult?.staff.length ?? 0}</p></CardContent>
        </Card>
        <Card className={dashboardCardClassName}>
          <CardHeader className="pb-1.5"><CardTitle>Bed Availability</CardTitle></CardHeader>
          <CardContent className="pt-0"><p className="text-2xl font-bold">68 / 120</p></CardContent>
        </Card>
      </div>

      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-3 lg:grid-rows-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-h-0 lg:row-span-2">
          <DepartmentOccupancyCard
            occupancy={22}
            comparisonLabel="from yesterday"
            departments={DEPARTMENT_OCCUPANCY}
          />
        </div>

        <div className="min-h-0 lg:col-span-2">
          <InpatientOverviewCard data={PATIENT_DATA} />
        </div>

        <AverageWaitTimeCard data={WAIT_TIME_DATA} />

        <DepartmentRevenueCard data={DEPARTMENT_REVENUE} />
      </div>
    </div>
  );
}
