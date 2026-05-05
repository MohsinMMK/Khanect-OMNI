import { useQuery } from "@tanstack/react-query";
import { statisticsOverviewQueryOptions } from "@khanect/data-layer";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Users, ArrowClockwise } from "@/components/icons/phosphor";
import { createWebRuntime } from "../../../lib/data-layer/runtime";
import { Button } from "@khanect/ui";
import { useQueryClient } from "@tanstack/react-query";

const webRuntime = createWebRuntime();

const cardClassName =
  "h-full border border-border bg-card text-card-foreground shadow-none";

export function PatientCountWidget() {
  const { data: stats } = useQuery({
    ...statisticsOverviewQueryOptions(webRuntime),
    enabled: typeof window !== "undefined",
  });
  const queryClient = useQueryClient();

  return (
    <Card className={cardClassName}>
      <CardHeader className="pb-1.5 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-xs"
            className="size-6 text-muted-foreground"
            onClick={() => queryClient.invalidateQueries({ queryKey: ["statistics", "overview"] })}
            aria-label="Refresh"
          >
            <ArrowClockwise className="size-3.5" />
          </Button>
          <Users className="size-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-2xl font-bold">{stats?.patientCount ?? 0}</p>
      </CardContent>
    </Card>
  );
}
