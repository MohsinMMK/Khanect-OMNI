import { createLazyFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { fulfillmentAlertsQueryOptions, useTenantSessionQuery } from "@khanect/data-layer";
import { Warning, CheckCircle, WarningOctagon, TrendUp } from "@phosphor-icons/react";
import { createWebRuntime } from "../lib/data-layer/runtime";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/alerts")({
  component: FulfillmentAlertsPage,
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
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Operational Alerts</h1>
        <p className="text-muted-foreground mt-1">
          Critical warnings and system notifications for fulfillment operations
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-l-4 border-l-destructive bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Critical Orders</p>
              <p className="text-2xl font-bold">{criticalCount}</p>
            </div>
            <WarningOctagon className="h-8 w-8 text-destructive" weight="duotone" />
          </div>
          <p className="text-xs text-muted-foreground mt-2">Require immediate attention</p>
        </div>

        <div className="rounded-xl border border-l-4 border-l-warning bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Low Stock Items</p>
              <p className="text-2xl font-bold">{stockCount}</p>
            </div>
            <TrendUp className="h-8 w-8 text-warning" weight="duotone" />
          </div>
          <p className="text-xs text-muted-foreground mt-2">Below minimum quantity</p>
        </div>

        <div className="rounded-xl border border-l-4 border-l-muted bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Overdue Items</p>
              <p className="text-2xl font-bold">{overdueCount}</p>
            </div>
            <Warning className="h-8 w-8 text-muted-foreground" weight="duotone" />
          </div>
          <p className="text-xs text-muted-foreground mt-2">Past due date</p>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">All Alerts</h2>
        {alertsResult.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <CheckCircle className="h-12 w-12 text-green-500 mb-4" weight="duotone" />
            <h3 className="text-lg font-semibold">All Clear</h3>
            <p className="text-sm text-muted-foreground">No active alerts at this time</p>
          </div>
        ) : (
          <div className="space-y-3">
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
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    alert.type === "urgent_order"
                      ? "bg-destructive/10 text-destructive"
                      : alert.type === "low_stock"
                        ? "bg-warning/10 text-warning"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {alert.type.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
