import { useQuery } from "@tanstack/react-query";
import { Warning, Info, XCircle, Bell } from "@/components/icons/phosphor";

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
    className: "text-warning bg-warning/10",
    label: "Warning",
  },
  info: {
    icon: Info,
    className: "text-info bg-info/10",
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
    <Card className="h-full gap-0 overflow-hidden border border-border bg-secondary p-1.5 text-card-foreground shadow-none">
      <CardHeader className="flex flex-row items-center justify-between pl-3 pr-10 pb-2 pt-1">
        <CardTitle className="text-base font-semibold">Active Alerts</CardTitle>
        <Bell className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-card px-4 pb-4 pt-4">
        {isLoading ? (
          <div className="flex-1 gap-y-3 py-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : alerts && alerts.length > 0 ? (
          <div className="flex-1 gap-y-2 overflow-y-auto py-1">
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
                  <div className="min-w-0 flex-1 gap-y-0.5">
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
