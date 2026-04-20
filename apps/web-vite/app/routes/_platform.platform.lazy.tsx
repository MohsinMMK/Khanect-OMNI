import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { platformOverviewQueryOptions } from "../lib/server-fns/platform";
import { PlatformHospitalsTable } from "../components/tables/platform-hospitals-table";
import { Buildings, Users, Building, TrendUp } from "@/components/icons/phosphor";
import { buttonVariants } from "@khanect/ui";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@khanect/ui";

export const Route = createLazyFileRoute("/_platform/platform")({
  component: PlatformOverviewPage,
  pendingComponent: ContentSkeleton,
});

function PlatformOverviewPage() {
  const { data: stats } = useSuspenseQuery(platformOverviewQueryOptions);

  const statCards = [
    {
      title: "Total Hospitals",
      value: stats.totalHospitals,
      icon: Buildings,
      description: "Across all tenants",
    },
    {
      title: "Active Hospitals",
      value: stats.activeHospitals,
      icon: Building,
      description: "Currently operational",
    },
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      description: "Non-admin users",
    },
    {
      title: "New This Month",
      value: stats.newThisMonth,
      icon: TrendUp,
      description: "Hospitals added",
    },
  ];

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Platform Overview</h1>
        <p className="mt-1 text-muted-foreground">Cross-tenant statistics and system health</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" weight="duotone" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6">
        <PlatformHospitalsTable variant="summary" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Actions</CardTitle>
            <CardDescription>Manage hospitals and users across the platform</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-4">
            <Link
              to="/platform/hospitals"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              View Hospitals →
            </Link>
            <Link
              to="/platform/users"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              View Users →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">System Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-success" />
              <span className="text-sm">All systems operational</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Platform running normally across all regions
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
