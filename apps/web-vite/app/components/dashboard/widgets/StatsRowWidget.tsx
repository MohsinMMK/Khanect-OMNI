import { useQuery } from "@tanstack/react-query";
import { statisticsOverviewQueryOptions } from "@khanect/data-layer";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { createWebRuntime } from "../../../lib/data-layer/runtime";

const webRuntime = createWebRuntime();

const dashboardCardClassName =
  "border-transparent ring-0 bg-background/80 shadow-[0_0_16px_rgba(15,23,42,0.05)] backdrop-blur-sm";

export interface StatsRowWidgetProps {
  bedAvailability?: string;
}

export function StatsRowWidget({ bedAvailability = "68 / 120" }: StatsRowWidgetProps) {
  const { data: stats } = useQuery({
    ...statisticsOverviewQueryOptions(webRuntime),
    enabled: typeof window !== "undefined",
  });

  return (
    <div className="grid h-full gap-3 grid-cols-2 lg:grid-cols-4">
      <Card className={dashboardCardClassName}>
        <CardHeader className="pb-1.5">
          <CardTitle>Total Patients</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-2xl font-bold">{stats?.patientCount ?? 0}</p>
        </CardContent>
      </Card>
      <Card className={dashboardCardClassName}>
        <CardHeader className="pb-1.5">
          <CardTitle>Total Staff</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-2xl font-bold">{stats?.staffCount ?? 0}</p>
        </CardContent>
      </Card>
      <Card className={dashboardCardClassName}>
        <CardHeader className="pb-1.5">
          <CardTitle>Bed Availability</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-2xl font-bold">{bedAvailability}</p>
        </CardContent>
      </Card>
      <Card className={dashboardCardClassName}>
        <CardHeader className="pb-1.5">
          <CardTitle>Today&apos;s Appointments</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-2xl font-bold">{stats?.appointmentsTodayCount ?? 0}</p>
        </CardContent>
      </Card>
    </div>
  );
}
