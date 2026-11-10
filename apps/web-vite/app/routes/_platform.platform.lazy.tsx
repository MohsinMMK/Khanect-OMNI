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
  ArrowRightIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleXIcon,
  DownloadIcon,
  EyeIcon,
  FunnelIcon,
  HeartPulseIcon,
  LockIcon,
  PencilIcon,
  PlusIcon,
  PowerIcon,
  ScrollTextIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import {
  Alert,
  AlertTitle,
  Badge,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  Frame,
  FrameDescription,
  FramePanel,
  FrameTitle,
} from "@khanect/ui";
import {
  DataCard,
  PageHeader,
  PageSection,
  PageSurface,
  StatCard,
  StatCardGrid,
} from "../components/shell/PageSurface";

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
    return <Badge variant="outline">Attention</Badge>;
  }
  return <Badge variant="secondary">Healthy</Badge>;
}

function HealthIndicator({
  icon: Icon,
  iconClass,
  label,
}: {
  icon: typeof CircleCheckIcon;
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
      return <EyeIcon className={iconClass} />;
    case "create":
    case "insert":
      return <PlusIcon className={iconClass} />;
    case "update":
      return <PencilIcon className={iconClass} />;
    case "delete":
      return <Trash2Icon className={iconClass} />;
    case "login":
    case "logout":
      return <LockIcon className={iconClass} />;
    case "toggle":
      return <PowerIcon className={iconClass} />;
    case "export":
      return <DownloadIcon className={iconClass} />;
    default:
      return <ScrollTextIcon className={iconClass} />;
  }
}

function ActivityOutcomeDot({ outcome }: { outcome: PlatformActivityItem["outcome"] }) {
  return (
    <span
      className={`size-2 rounded-full ${
        outcome === "success"
          ? "bg-primary"
          : outcome === "denied"
            ? "bg-secondary"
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

  return (
    <PageSurface>
      <PageHeader
        title="Platform Overview"
        description="Cross-tenant statistics and system health"
      />

      <StatCardGrid className="@xl/main:grid-cols-2 @5xl/main:grid-cols-4 lg:grid-cols-4">
        <StatCard
          title="Total Hospitals"
          value={String(stats.totalHospitals)}
          footerPrimary="Across all tenants"
          footerSecondary="Registered hospital tenants"
          trendTone="neutral"
        />
        <StatCard
          title="Active Hospitals"
          value={String(stats.activeHospitals)}
          footerPrimary="Currently operational"
          footerSecondary={`${stats.inactiveHospitals} inactive`}
          trendTone="neutral"
        />
        <StatCard
          title="Total Users"
          value={String(stats.totalUsers)}
          footerPrimary="Non-admin users"
          footerSecondary="Across all hospitals"
          trendTone="neutral"
        />
        <StatCard
          title="New This Month"
          value={String(stats.newThisMonth)}
          trend={stats.newThisMonth > 0 ? `+${stats.newThisMonth}` : "0"}
          trendTone={stats.newThisMonth > 0 ? "positive" : "neutral"}
          footerPrimary="Hospitals added"
          footerSecondary="Current calendar month"
        />
      </StatCardGrid>

      <PageSection title="Hospitals" description="Summary of registered tenants">
        <PlatformHospitalsTable variant="summary" />
      </PageSection>

      <DataCard
        title="Recent Activity"
        description="Platform-wide audit trail · last 10 events"
        action={<ScrollTextIcon className="size-4 text-muted-foreground" />}
        contentClassName="flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "success", "denied", "failure"] as OutcomeFilter[]).map((f) => (
            <Button
              key={f}
              variant={outcomeFilter === f ? "secondary" : "outline"}
              size="xs"
              className="capitalize"
              onClick={() => setOutcomeFilter(f)}
            >
              {f}
            </Button>
          ))}
          {outcomeFilter !== "all" && (
            <Button variant="ghost" size="xs" onClick={() => setOutcomeFilter("all")}>
              <XIcon data-icon="inline-end" />
              Clear
            </Button>
          )}
        </div>
        {filteredActivity.length === 0 ? (
          <Empty className="gap-4 py-8 md:py-8">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FunnelIcon />
              </EmptyMedia>
              <EmptyDescription>No activity matches the selected filter.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="link" size="sm" onClick={() => setOutcomeFilter("all")}>
                Clear filter
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <Frame role="list" aria-label="Recent activity">
            {filteredActivity.map((item) => (
              <FramePanel key={item.id} role="listitem" className="flex items-center gap-3 p-3">
                <div
                  className="flex size-8 shrink-0 items-center justify-center text-muted-foreground"
                  aria-hidden="true"
                >
                  <ActivityIcon action={item.action} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <FrameTitle className="capitalize">{item.action}</FrameTitle>
                    <span className="text-xs text-muted-foreground">{item.resource}</span>
                    <ActivityOutcomeDot outcome={item.outcome} />
                  </div>
                  <FrameDescription className="flex items-center gap-2 text-xs">
                    {item.hospitalName && <span className="truncate">{item.hospitalName}</span>}
                    {item.actorName && <span className="truncate">by {item.actorName}</span>}
                    {item.actorRole && <span className="truncate">({item.actorRole})</span>}
                  </FrameDescription>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatTimeAgo(item.createdAt)}
                </span>
              </FramePanel>
            ))}
          </Frame>
        )}
      </DataCard>

      <div className="grid gap-4 md:grid-cols-2">
        <DataCard
          title="Quick Actions"
          description="Manage hospitals and users across the platform"
        >
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" size="sm" render={<Link to="/platform/hospitals" />}>
              View Hospitals
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
            <Button variant="outline" size="sm" render={<Link to="/platform/users" />}>
              View Users
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
        </DataCard>

        <DataCard
          title="Platform Health"
          description="Real-time system indicators"
          action={<PlatformHealthBadge stats={stats} />}
        >
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <HealthIndicator
                icon={stats.inactiveHospitals > 0 ? CircleAlertIcon : CircleCheckIcon}
                iconClass={stats.inactiveHospitals > 0 ? "text-muted-foreground" : "text-primary"}
                label={`${stats.inactiveHospitals} inactive ${stats.inactiveHospitals === 1 ? "hospital" : "hospitals"}`}
              />
              <HealthIndicator
                icon={stats.recentAuditFailures > 0 ? CircleXIcon : CircleCheckIcon}
                iconClass={stats.recentAuditFailures > 0 ? "text-destructive" : "text-primary"}
                label={`${stats.recentAuditFailures} failures (24h)`}
              />
              <HealthIndicator
                icon={stats.recentAuditDenials > 0 ? CircleAlertIcon : CircleCheckIcon}
                iconClass={stats.recentAuditDenials > 0 ? "text-muted-foreground" : "text-primary"}
                label={`${stats.recentAuditDenials} denials (24h)`}
              />
              <HealthIndicator
                icon={HeartPulseIcon}
                iconClass="text-muted-foreground"
                label={`${stats.recentAuditEvents} events (24h)`}
              />
            </div>
            {stats.inactiveHospitals === 0 &&
            stats.recentAuditFailures === 0 &&
            stats.recentAuditDenials === 0 ? (
              <Alert>
                <CircleCheckIcon />
                <AlertTitle>All systems operational</AlertTitle>
              </Alert>
            ) : (
              <Alert>
                <CircleAlertIcon />
                <AlertTitle>Attention required — review indicators above</AlertTitle>
              </Alert>
            )}
          </div>
        </DataCard>
      </div>
    </PageSurface>
  );
}
