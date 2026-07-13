import { useQuery } from "@tanstack/react-query";
import { statisticsOverviewQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../../../lib/data-layer/runtime";
import { KpiMetricCard } from "./KpiMetricCard";

const webRuntime = createWebRuntime();

export function AppointmentsTodayWidget({ href }: { href?: string }) {
  const { data: stats } = useQuery({
    ...statisticsOverviewQueryOptions(webRuntime),
    enabled: typeof window !== "undefined",
  });

  const count = stats?.appointmentsTodayCount ?? 0;

  return (
    <KpiMetricCard
      href={href}
      title="Today's Appointments"
      value={count.toLocaleString("en-IN")}
      trend="+5.4%"
      trendTone="positive"
      footerPrimary="Strong booking volume today"
      footerSecondary="Scheduled visits for today"
    />
  );
}
