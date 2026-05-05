import { useQuery } from "@tanstack/react-query";
import { statisticsOverviewQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../../../lib/data-layer/runtime";
import { KpiMetricCard } from "./KpiMetricCard";

const webRuntime = createWebRuntime();

export function AppointmentsTodayWidget() {
  const { data: stats } = useQuery({
    ...statisticsOverviewQueryOptions(webRuntime),
    enabled: typeof window !== "undefined",
  });

  const count = stats?.appointmentsTodayCount ?? 0;

  return (
    <KpiMetricCard
      title="Today's Appointments"
      value={count.toLocaleString("en-IN")}
      trend="5.4%"
      trendTone="positive"
      chart="grouped-bars"
      series={[28, 34, 30, 38, 42, 36, 44, 50, 46, 58, 52, 62]}
    />
  );
}
