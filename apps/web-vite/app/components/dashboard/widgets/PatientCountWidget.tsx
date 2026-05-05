import { useQuery } from "@tanstack/react-query";
import { statisticsOverviewQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../../../lib/data-layer/runtime";
import { KpiMetricCard } from "./KpiMetricCard";

const webRuntime = createWebRuntime();

export function PatientCountWidget() {
  const { data: stats } = useQuery({
    ...statisticsOverviewQueryOptions(webRuntime),
    enabled: typeof window !== "undefined",
  });

  const count = stats?.patientCount ?? 0;

  return (
    <KpiMetricCard
      title="Total Patients"
      value={count.toLocaleString("en-IN")}
      trend="12.5%"
      trendTone="positive"
      chart="bars"
      series={[38, 44, 49, 52, 55, 61, 66, 72, 70, 73, 78, 82, 86, 90]}
    />
  );
}
