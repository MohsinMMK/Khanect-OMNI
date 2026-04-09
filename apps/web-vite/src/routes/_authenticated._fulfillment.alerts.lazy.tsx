import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { fulfillmentAlertsQueryOptions, useTenantSessionQuery } from "@khanect/data-layer";
import { Warning, CheckCircle, WarningOctagon, TrendUp } from "@/components/icons/phosphor";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { Badge } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/alerts")({
  component: FulfillmentAlertsPage,
  pendingComponent: ContentSkeleton,
});

function FulfillmentAlertsPage() {
  const sessionQuery = useTenantSessionQuery(webRuntime);
  const tenantId = sessionQuery.data?.tenantId ?? "";
  const { data: alertsResult } = useSuspenseQuery(
    fulfillmentAlertsQueryOptions(webRuntime, tenantId),
  );

  const criticalCount = alertsResult.items.filter((a) => a.type === "urgent_order").length;
  const stockCount = alertsResult.items.filter((a) => a.type === "low_stock").length;
  const overdueCount = alertsResult.items.filter((a) => a.type === "overdue").length;

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Operational Alerts</h1>
        <p className="text-muted-foreground mt-1">
          Critical warnings and system notifications for fulfillment operations
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-l-4 border-l-destructive">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Critical Orders</p>
                <p className="text-2xl font-bold">{criticalCount}</p>
              </div>
              <WarningOctagon className="h-8 w-8 text-destructive" weight="duotone" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Require immediate attention</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-warning">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Low Stock Items</p>
                <p className="text-2xl font-bold">{stockCount}</p>
              </div>
              <TrendUp className="h-8 w-8 text-warning" weight="duotone" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Below minimum quantity</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Overdue Items</p>
                <p className="text-2xl font-bold">{overdueCount}</p>
              </div>
              <Warning className="h-8 w-8 text-muted-foreground" weight="duotone" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Past due date</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
        <h2 className="mb-4 text-lg font-semibold">All Alerts</h2>
        {alertsResult.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <CheckCircle className="mb-4 h-12 w-12 text-primary" weight="duotone" />
            <h3 className="text-lg font-semibold">All Clear</h3>
            <p className="text-sm text-muted-foreground">No active alerts at this time</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {alertsResult.items.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center justify-between py-3 px-4 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {alert.type === "urgent_order" && (
                    <WarningOctagon className="h-5 w-5 text-destructive" weight="fill" />
                  )}
                  {alert.type === "low_stock" && (
                    <TrendUp className="h-5 w-5 text-warning" weight="fill" />
                  )}
                  {alert.type === "overdue" && (
                    <Warning className="h-5 w-5 text-muted-foreground" weight="fill" />
                  )}
                  <div>
                    <p className="text-sm font-medium">{alert.title}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {alert.type.replace("_", " ")} •{" "}
                      {new Date(alert.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={
                    alert.type === "urgent_order"
                      ? "destructive"
                      : alert.type === "low_stock"
                        ? "outline"
                        : "secondary"
                  }
                >
                  {alert.type.replace("_", " ")}
                </Badge>
              </div>
            ))}
          </div>
        )}
        </CardContent>
      </Card>
    </div>
  );
}
