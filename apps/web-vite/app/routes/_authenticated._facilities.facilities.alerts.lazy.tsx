import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { facilitiesAlertsQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  Badge,
  Card,
  CardPanel,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@khanect/ui";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities/alerts")({
  component: FacilitiesAlertsPage,
  pendingComponent: ContentSkeleton,
});

const SEVERITY_ICON = {
  critical: TriangleAlertIcon,
  warning: CircleAlertIcon,
  info: InfoIcon,
} as const;

const SEVERITY_BADGE = {
  critical: "destructive",
  warning: "outline",
  info: "secondary",
} as const;

function createdLabel(createdAt: string) {
  return `Created: ${new Date(createdAt).toLocaleString()}`;
}

function FacilitiesAlertsPage() {
  const { data } = useSuspenseQuery(facilitiesAlertsQueryOptions(webRuntime));

  const unresolvedAlerts = data.alerts.filter((a) => !a.resolved);
  const resolvedAlerts = data.alerts.filter((a) => a.resolved);

  return (
    <PageSurface>
      <PageHeader title={"Alerts"} description={"Priority notifications and warnings for facilities staff"} />

      {data.warning && (
        <Alert>
          <CircleAlertIcon />
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      )}

      {unresolvedAlerts.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="flex items-center gap-2 text-lg font-medium">
            <TriangleAlertIcon className="size-5 text-destructive" />
            Active Alerts ({unresolvedAlerts.length})
          </h2>
          {unresolvedAlerts.map((alert) => {
            const Icon = SEVERITY_ICON[alert.severity];
            return (
              <Alert key={alert.id} variant={alert.severity === "critical" ? "error" : "default"}>
                <Icon />
                <AlertTitle>{alert.title}</AlertTitle>
                <AlertDescription>{createdLabel(alert.created_at)}</AlertDescription>
                <AlertAction>
                  <Badge variant={SEVERITY_BADGE[alert.severity]}>{alert.severity}</Badge>
                </AlertAction>
              </Alert>
            );
          })}
        </section>
      )}

      {resolvedAlerts.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="flex items-center gap-2 text-lg font-medium">
            <CircleCheckIcon className="size-5 text-primary" />
            Resolved ({resolvedAlerts.length})
          </h2>
          {resolvedAlerts.map((alert) => (
            <Alert key={alert.id}>
              <CircleCheckIcon />
              <AlertTitle>{alert.title}</AlertTitle>
              <AlertDescription>{createdLabel(alert.created_at)}</AlertDescription>
              <AlertAction>
                <Badge variant="secondary">Resolved</Badge>
              </AlertAction>
            </Alert>
          ))}
        </section>
      )}

      {data.alerts.length === 0 && (
        <Card>
          <CardPanel>
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <CircleCheckIcon />
                </EmptyMedia>
                <EmptyTitle>All Clear</EmptyTitle>
                <EmptyDescription>No active alerts at the moment.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </CardPanel>
        </Card>
      )}
    </PageSurface>
  );
}
