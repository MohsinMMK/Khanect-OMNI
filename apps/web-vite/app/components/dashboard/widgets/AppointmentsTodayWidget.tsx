import { useQuery } from "@tanstack/react-query";
import { statisticsOverviewQueryOptions } from "@khanect/data-layer";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { CalendarCheck } from "@/components/icons/phosphor";
import { createWebRuntime } from "../../../lib/data-layer/runtime";

const webRuntime = createWebRuntime();

const cardClassName =
  "h-full border border-border bg-card text-card-foreground shadow-none";

export function AppointmentsTodayWidget() {
  const { data: stats } = useQuery({
    ...statisticsOverviewQueryOptions(webRuntime),
    enabled: typeof window !== "undefined",
  });

  return (
    <Card className={cardClassName}>
      <CardHeader className="pb-1.5 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium">Today&apos;s Appointments</CardTitle>
        <CalendarCheck className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-2xl font-bold">{stats?.appointmentsTodayCount ?? 0}</p>
      </CardContent>
    </Card>
  );
}
