import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { statisticsOverviewQueryOptions } from "../lib/server-fns/statistics";
import { Alert, AlertDescription } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";

export const Route = createLazyFileRoute("/_authenticated/_admin/analytics")({
  component: AnalyticsPage,
  pendingComponent: ContentSkeleton,
});

function AnalyticsPage() {
  const { data } = useSuspenseQuery(statisticsOverviewQueryOptions);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-1">Hospital performance metrics and insights</p>
      </div>

      {data.warning && (
        <Alert>
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Patients"
          value={data.patientCount}
          description="Registered patients"
        />
        <StatCard
          title="Appointments Today"
          value={data.appointmentsTodayCount}
          description="Scheduled appointments"
        />
        <StatCard title="Staff Members" value={data.staffCount} description="Active staff" />
        <StatCard
          title="Revenue This Month"
          value={data.revenueThisMonth ? `₹${data.revenueThisMonth.toFixed(2)}` : "N/A"}
          description={data.revenueThisMonth ? "Total revenue" : "No data available"}
        />
      </div>

      <Card>
        <CardContent className="py-8">
          <div className="flex flex-col items-center justify-center text-center">
            <h3 className="mb-2 text-lg font-semibold">Advanced Analytics</h3>
            <p className="max-w-md text-sm text-muted-foreground">
              Detailed analytics dashboards with charts, trends, and reports will be available here.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string | number;
  description: string;
}) {
  return (
    <Card>
      <CardContent className="p-6">
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
      <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}
