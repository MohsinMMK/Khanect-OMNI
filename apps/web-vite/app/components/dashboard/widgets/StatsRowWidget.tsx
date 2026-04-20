import { useQuery } from "@tanstack/react-query";
import { patientsListQueryOptions, staffListQueryOptions } from "@khanect/data-layer";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { createWebRuntime } from "../../../lib/data-layer/runtime";

const webRuntime = createWebRuntime();

const dashboardCardClassName =
  "border-transparent ring-0 bg-background/80 shadow-[0_0_16px_rgba(15,23,42,0.05)] backdrop-blur-sm";

export interface StatsRowWidgetProps {
  bedAvailability?: string;
}

export function StatsRowWidget({ bedAvailability = "68 / 120" }: StatsRowWidgetProps) {
  const { data: patientsResult } = useQuery({
    ...patientsListQueryOptions(webRuntime),
    enabled: typeof window !== "undefined",
  });
  const { data: staffResult } = useQuery({
    ...staffListQueryOptions(webRuntime),
    enabled: typeof window !== "undefined",
  });

  return (
    <div className="grid h-full gap-3 md:grid-cols-3">
      <Card className={dashboardCardClassName}>
        <CardHeader className="pb-1.5">
          <CardTitle>Total Patients</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-2xl font-bold">{patientsResult?.patients.length ?? 0}</p>
        </CardContent>
      </Card>
      <Card className={dashboardCardClassName}>
        <CardHeader className="pb-1.5">
          <CardTitle>Total Staff</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-2xl font-bold">{staffResult?.staff.length ?? 0}</p>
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
    </div>
  );
}
