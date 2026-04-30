import { useQuery } from "@tanstack/react-query";
import { statisticsOverviewQueryOptions } from "@khanect/data-layer";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Users } from "@phosphor-icons/react";
import { createWebRuntime } from "../../../lib/data-layer/runtime";

const webRuntime = createWebRuntime();

const cardClassName =
  "border-transparent ring-0 bg-background/80 shadow-[0_0_16px_rgba(15,23,42,0.05)] backdrop-blur-sm h-full";

export function PatientCountWidget() {
  const { data: stats } = useQuery({
    ...statisticsOverviewQueryOptions(webRuntime),
    enabled: typeof window !== "undefined",
  });

  return (
    <Card className={cardClassName}>
      <CardHeader className="pb-1.5 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
        <Users className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-2xl font-bold">{stats?.patientCount ?? 0}</p>
      </CardContent>
    </Card>
  );
}
