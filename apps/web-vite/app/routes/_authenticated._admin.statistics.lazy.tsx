import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { statisticsOverviewQueryOptions } from "../lib/server-fns/statistics";
import { Alert, AlertDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";

export const Route = createLazyFileRoute("/_authenticated/_admin/statistics")({
  component: StatisticsPage,
  pendingComponent: ContentSkeleton,
});

function StatisticsPage() {
  const { data } = useSuspenseQuery(statisticsOverviewQueryOptions);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Statistics</h1>
        <p className="mt-1 text-muted-foreground">Hospital operational statistics and KPIs</p>
      </div>

      {data.warning && (
        <Alert>
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Patients" value={data.patientCount} trend="+12%" trendUp={true} />
        <StatCard
          title="Today's Appointments"
          value={data.appointmentsTodayCount}
          trend="+5%"
          trendUp={true}
        />
        <StatCard title="Staff on Duty" value={data.staffCount} trend="0%" trendUp={null} />
        <StatCard
          title="Monthly Revenue"
          value={data.revenueThisMonth ? `₹${(data.revenueThisMonth / 1000).toFixed(1)}k` : "N/A"}
          trend="-3%"
          trendUp={false}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <h3 className="mb-4 font-semibold">Department Overview</h3>
            <p className="text-sm text-muted-foreground">
              Department statistics will be displayed here.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <h3 className="mb-4 font-semibold">Recent Activity</h3>
            <p className="text-sm text-muted-foreground">
              Recent hospital activity will be displayed here.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  trend,
  trendUp,
}: {
  title: string;
  value: string | number;
  trend: string;
  trendUp: boolean | null;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <p className="text-sm text-muted-foreground">{title}</p>
      <div className="flex items-baseline gap-2 mt-2">
        <p className="text-3xl font-bold">{value}</p>
        <Badge
          variant={trendUp === true ? "secondary" : trendUp === false ? "destructive" : "outline"}
        >
          {trend}
        </Badge>
      </div>
      </CardContent>
    </Card>
  );
}
