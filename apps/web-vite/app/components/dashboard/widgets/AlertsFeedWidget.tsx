import { useQuery } from "@tanstack/react-query";
import { Warning, Info, XCircle, Bell } from "@phosphor-icons/react";

import { Card, CardContent, CardHeader, CardTitle, cn } from "@khanect/ui";
import { alertsListQueryOptions } from "../../../lib/server-fns/alerts";

const severityConfig = {
  critical: {
    icon: XCircle,
    className: "text-destructive bg-destructive/10",
    label: "Critical",
  },
  warning: {
    icon: Warning,
    className: "text-amber-600 bg-amber-500/10",
    label: "Warning",
  },
  info: {
    icon: Info,
    className: "text-sky-600 bg-sky-500/10",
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

export function AlertsFeedWidget() {
  const { data: alerts, isLoading } = useQuery(alertsListQueryOptions);

  return (
    <Card className="h-full overflow-hidden border-transparent ring-0 bg-background/80 shadow-[0_0_16px_rgba(15,23,42,0.05)] backdrop-blur-sm">
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-base font-semibold">Active Alerts</CardTitle>
        <Bell className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col pt-0">
        {isLoading ? (
          <div className="flex-1 space-y-3 py-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : alerts && alerts.length > 0 ? (
          <div className="flex-1 space-y-2 overflow-y-auto py-1">
            {alerts.map((alert) => {
              const config = severityConfig[alert.severity];
              const Icon = config.icon;
              return (
                <div
                  key={alert.id}
                  className="flex items-start gap-3 rounded-lg border border-border/50 bg-card/50 p-3 transition-colors hover:bg-muted/50"
                >
                  <div
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full",
                      config.className,
                    )}
                  >
                    <Icon className="size-4" weight="fill" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium truncate">{alert.title}</p>
                      <span className="text-[11px] text-muted-foreground shrink-0">
                        {timeAgo(alert.created_at)}
                      </span>
                    </div>
                    {alert.message && (
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {alert.message}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center py-8">
            <p className="text-sm text-muted-foreground">No active alerts</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
