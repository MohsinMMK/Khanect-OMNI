import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { facilitiesAlertsQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import { Alert, AlertDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities/alerts")({
  component: FacilitiesAlertsPage,
  pendingComponent: ContentSkeleton,
});

function FacilitiesAlertsPage() {
  const { data } = useSuspenseQuery(facilitiesAlertsQueryOptions(webRuntime));

  const severityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return <TriangleAlertIcon className="h-5 w-5 text-destructive" />;
      case "warning":
        return <CircleAlertIcon className="h-5 w-5 text-muted-foreground" />;
      default:
        return <InfoIcon className="h-5 w-5 text-primary" />;
    }
  };

  const severityClass = (severity: string) => {
    switch (severity) {
      case "critical":
        return "border-destructive/20 bg-destructive/5";
      case "warning":
        return "border-border/20 bg-secondary/5";
      default:
        return "border-border bg-card";
    }
  };

  const unresolvedAlerts = data.alerts.filter((a) => !a.resolved);
  const resolvedAlerts = data.alerts.filter((a) => a.resolved);

  return (
    <PageSurface>
      <PageHeader title={"Alerts"} description={"Priority notifications and warnings for facilities staff"} />

      {data.warning && (
        <Alert>
          <CircleAlertIcon className="h-5 w-5 text-muted-foreground" />
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      )}

      {unresolvedAlerts.length > 0 && (
        <div className="flex flex-col gap-4">
          <h2 className="flex items-center gap-2 text-lg font-medium">
            <TriangleAlertIcon className="h-5 w-5 text-destructive" />
            Active Alerts ({unresolvedAlerts.length})
          </h2>
          {unresolvedAlerts.map((alert) => (
            <Card key={alert.id} className={severityClass(alert.severity)}>
              <CardContent className="flex items-start gap-4 p-6">
                {severityIcon(alert.severity)}
                <div className="flex-1">
                  <h3 className="font-semibold">{alert.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Created: {new Date(alert.created_at).toLocaleString()}
                  </p>
                </div>
                <Badge
                  variant={
                    alert.severity === "critical"
                      ? "destructive"
                      : alert.severity === "warning"
                        ? "outline"
                        : "secondary"
                  }
                >
                  {alert.severity}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {resolvedAlerts.length > 0 && (
        <div className="flex flex-col gap-4">
          <h2 className="flex items-center gap-2 text-lg font-medium">
            <CircleCheckIcon className="h-5 w-5 text-primary" />
            Resolved ({resolvedAlerts.length})
          </h2>
          {resolvedAlerts.map((alert) => (
            <Card key={alert.id} className="opacity-75">
              <CardContent className="flex items-center gap-4 p-6">
                <CircleCheckIcon className="h-5 w-5 text-primary" />
                <div className="flex-1">
                  <h3 className="font-medium">{alert.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    Created: {new Date(alert.created_at).toLocaleString()}
                  </p>
                </div>
                <Badge variant="secondary">Resolved</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {data.alerts.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <CircleCheckIcon className="mx-auto mb-4 h-12 w-12 text-primary" />
            <h3 className="text-lg font-medium">All Clear</h3>
            <p className="mt-2 text-muted-foreground">No active alerts at the moment.</p>
          </CardContent>
        </Card>
      )}
    </PageSurface>
  );
}
