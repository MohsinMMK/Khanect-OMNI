import { useQuery } from "@tanstack/react-query";
import { BellIcon, CircleXIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";

import { cn } from "@khanect/ui";
import { alertsListQueryOptions } from "../../../lib/server-fns/alerts";
import {
  DashboardCardShell,
  dashboardControlClass,
  dashboardListBodyClass,
} from "../DashboardCardShell";
import { DashboardEmptyState } from "../DashboardEmptyState";

const severityConfig = {
  critical: {
    icon: CircleXIcon,
    className: "text-destructive bg-destructive/10",
    label: "Critical",
  },
  warning: {
    icon: TriangleAlertIcon,
    className: "text-muted-foreground bg-muted",
    label: "Warning",
  },
  info: {
    icon: InfoIcon,
    className: "text-muted-foreground bg-muted",
    label: "Info",
  },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function AlertsFeedWidget({ href }: { href?: string }) {
  const { data: alerts, isLoading } = useQuery(alertsListQueryOptions);

  return (
    <DashboardCardShell title="Active Alerts" href={href} contentClassName="p-2">
        {isLoading ? (
          <div
            data-slot="dashboard-list-body"
            className={`${dashboardControlClass} ${dashboardListBodyClass} flex flex-col gap-3`}
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : alerts && alerts.length > 0 ? (
          <div
            data-slot="dashboard-list-body"
            className={`${dashboardControlClass} ${dashboardListBodyClass} flex flex-col gap-0`}
          >
            {alerts.map((alert) => {
              const config = severityConfig[alert.severity];
              const Icon = config.icon;
              return (
                <div
                  key={alert.id}
                  className="flex items-start gap-3 border-b border-border/60 px-1 py-3 last:border-b-0 transition-colors hover:bg-muted/40"
                >
                  <div
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full",
                      config.className,
                    )}
                  >
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1 gap-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium truncate text-muted-foreground">{alert.title}</p>
                      <span className="text-[11px] text-muted-foreground shrink-0">
                        {timeAgo(alert.created_at)}
                      </span>
                    </div>
                    {alert.message && (
                      <p className="text-xs text-muted-foreground line-clamp-2">{alert.message}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <DashboardEmptyState
            icon={BellIcon}
            title="No active alerts"
            description="New clinical and operational alerts will appear here."
          />
        )}
    </DashboardCardShell>
  );
}
