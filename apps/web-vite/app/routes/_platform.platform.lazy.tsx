import { createLazyFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import {
  platformOverviewQueryOptions,
  recentPlatformActivityQueryOptions,
  type PlatformActivityItem,
} from "../lib/server-fns/platform";
import { PlatformHospitalsTable } from "../components/tables/platform-hospitals-table";
import {
  Buildings,
  Users,
  Building,
  TrendUp,
  Heartbeat,
  CheckCircle,
  WarningCircle,
  XCircle,
  ScrollText,
  Eye,
  Pencil,
  Plus,
  Trash,
  Lock,
  Power,
  Download,
  Funnel,
  X,
} from "@/components/icons/hugeicons";
import { buttonVariants, Badge, Button } from "@khanect/ui";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@khanect/ui";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_platform/platform")({
  component: PlatformOverviewPage,
  pendingComponent: ContentSkeleton,
});

type OutcomeFilter = "all" | "success" | "denied" | "failure";

function PlatformHealthBadge({
  stats,
}: {
  stats: { inactiveHospitals: number; recentAuditFailures: number; recentAuditDenials: number };
}) {
  if (stats.recentAuditFailures > 0) {
    return <Badge variant="destructive">Critical</Badge>;
  }
  if (stats.inactiveHospitals > 0 || stats.recentAuditDenials > 0) {
    return <Badge variant="warning">Attention</Badge>;
  }
  return <Badge variant="success">Healthy</Badge>;
}

function HealthIndicator({
  icon: Icon,
  iconClass,
  label,
}: {
  icon: typeof CheckCircle;
  iconClass: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon className={`size-4 ${iconClass}`} />
      <span className="text-sm">{label}</span>
    </div>
  );
}

function ActivityIcon({ action }: { action: string }) {
  const iconClass = "size-3.5";
  switch (action) {
    case "view":
      return <Eye className={iconClass} />;
    case "create":
    case "insert":
      return <Plus className={iconClass} />;
    case "update":
      return <Pencil className={iconClass} />;
    case "delete":
      return <Trash className={iconClass} />;
    case "login":
    case "logout":
      return <Lock className={iconClass} />;
    case "toggle":
      return <Power className={iconClass} />;
    case "export":
      return <Download className={iconClass} />;
    default:
      return <ScrollText className={iconClass} />;
  }
}

function ActivityOutcomeDot({ outcome }: { outcome: PlatformActivityItem["outcome"] }) {
  return (
    <span
      className={`size-2 rounded-full ${
        outcome === "success"
          ? "bg-success"
          : outcome === "denied"
            ? "bg-warning"
            : "bg-destructive"
      }`}
      title={outcome}
    />
  );
}

function formatTimeAgo(value: string): string {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function PlatformOverviewPage() {
  const pathname = useRouterState().location.pathname.replace(/\/$/, "");

  if (pathname !== "/platform") {
    return <Outlet />;
  }

  return <PlatformOverviewContent />;
}

function PlatformOverviewContent() {
  const { data: stats } = useSuspenseQuery(platformOverviewQueryOptions);
  const { data: activity } = useSuspenseQuery(recentPlatformActivityQueryOptions);
  const [outcomeFilter, setOutcomeFilter] = useState<OutcomeFilter>("all");

  const filteredActivity = useMemo(() => {
    if (outcomeFilter === "all") return activity.items;
    return activity.items.filter((item) => item.outcome === outcomeFilter);
  }, [activity.items, outcomeFilter]);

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
    <PageSurface>
      <PageHeader
        title="Platform Overview"
        description="Cross-tenant statistics and system health"
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between gap-y-0 pb-2">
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

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ScrollText className="size-4 text-primary" />
              <CardTitle className="text-base">Recent Activity</CardTitle>
            </div>
            <span className="text-xs text-muted-foreground">Last 10 events</span>
          </div>
          <CardDescription>Platform-wide audit trail</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {(["all", "success", "denied", "failure"] as OutcomeFilter[]).map((f) => (
              <Button
                key={f}
                variant={outcomeFilter === f ? "secondary" : "outline"}
                size="sm"
                className="h-7 text-xs capitalize"
                onClick={() => setOutcomeFilter(f)}
              >
                {f}
              </Button>
            ))}
            {outcomeFilter !== "all" && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-muted-foreground"
                onClick={() => setOutcomeFilter("all")}
              >
                <X data-icon="inline-end" />
                Clear
              </Button>
            )}
          </div>
          {filteredActivity.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Funnel className="size-5 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                No activity matches the selected filter.
              </p>
              <Button variant="link" size="sm" onClick={() => setOutcomeFilter("all")}>
                Clear filter
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {filteredActivity.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-lg border p-2.5 transition-colors hover:bg-muted/40"
                >
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <ActivityIcon action={item.action} />
                  </div>
                  <div className="flex flex-1 flex-col gap-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium capitalize">{item.action}</span>
                      <span className="text-xs text-muted-foreground">{item.resource}</span>
                      <ActivityOutcomeDot outcome={item.outcome} />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {item.hospitalName && <span className="truncate">{item.hospitalName}</span>}
                      {item.actorName && <span className="truncate">by {item.actorName}</span>}
                      {item.actorRole && <span className="truncate">({item.actorRole})</span>}
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatTimeAgo(item.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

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
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Platform Health</CardTitle>
              <PlatformHealthBadge stats={stats} />
            </div>
            <CardDescription>Real-time system indicators</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <HealthIndicator
                icon={stats.inactiveHospitals > 0 ? WarningCircle : CheckCircle}
                iconClass={stats.inactiveHospitals > 0 ? "text-warning" : "text-success"}
                label={`${stats.inactiveHospitals} inactive ${stats.inactiveHospitals === 1 ? "hospital" : "hospitals"}`}
              />
              <HealthIndicator
                icon={stats.recentAuditFailures > 0 ? XCircle : CheckCircle}
                iconClass={stats.recentAuditFailures > 0 ? "text-destructive" : "text-success"}
                label={`${stats.recentAuditFailures} failures (24h)`}
              />
              <HealthIndicator
                icon={stats.recentAuditDenials > 0 ? WarningCircle : CheckCircle}
                iconClass={stats.recentAuditDenials > 0 ? "text-warning" : "text-success"}
                label={`${stats.recentAuditDenials} denials (24h)`}
              />
              <HealthIndicator
                icon={Heartbeat}
                iconClass="text-muted-foreground"
                label={`${stats.recentAuditEvents} events (24h)`}
              />
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-2">
              {stats.inactiveHospitals === 0 &&
              stats.recentAuditFailures === 0 &&
              stats.recentAuditDenials === 0 ? (
                <>
                  <CheckCircle className="size-4 text-success" />
                  <span className="text-sm">All systems operational</span>
                </>
              ) : (
                <>
                  <WarningCircle className="size-4 text-warning" />
                  <span className="text-sm">Attention required — review indicators above</span>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </PageSurface>
  );
}
