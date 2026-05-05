import { useQuery } from "@tanstack/react-query";
import { statisticsOverviewQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../../../lib/data-layer/runtime";
import { KpiMetricCard } from "./KpiMetricCard";

const webRuntime = createWebRuntime();

export function StaffCountWidget() {
  const { data: stats } = useQuery({
    ...statisticsOverviewQueryOptions(webRuntime),
    enabled: typeof window !== "undefined",
  });

  const count = stats?.staffCount ?? 0;

  return (
    <KpiMetricCard
      title="Total Staff"
      value={count.toLocaleString("en-IN")}
      trend="8.2%"
      trendTone="positive"
      chart="area"
      series={[42, 41, 43, 40, 46, 48, 56, 52, 49, 51, 58, 62]}
    />
  );
}
