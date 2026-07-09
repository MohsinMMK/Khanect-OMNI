import { Suspense } from "react";
import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  fulfillmentAlertsQueryOptions,
  fulfillmentInventoryQueryOptions,
  useTenantSessionQuery,
  useAcknowledgeAlertMutation,
} from "@khanect/data-layer";
import { Warning, CheckCircle, WarningOctagon, TrendUp } from "@/components/icons/hugeicons";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { Badge } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { AdjustStockDialog } from "../components/fulfillment/AdjustStockDialog";
import { toast } from "sonner";
import { useState } from "react";
import type { InventoryItem } from "@khanect/data-layer";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/alerts")({
  component: FulfillmentAlertsPage,
  pendingComponent: ContentSkeleton,
});

function FulfillmentAlertsPage() {
  return (
    <PageSurface>
      <PageHeader
        title="Operational Alerts"
        description="Critical warnings and system notifications for fulfillment operations."
      />
      <Suspense fallback={<ContentSkeleton />}>
        <FulfillmentAlertsContent />
      </Suspense>
    </PageSurface>
  );
}

function FulfillmentAlertsContent() {
  const sessionQuery = useTenantSessionQuery(webRuntime);
  const tenantId = sessionQuery.data?.tenantId ?? "";
  const { data: alertsResult } = useSuspenseQuery(
    fulfillmentAlertsQueryOptions(webRuntime, tenantId),
  );
  const { data: inventoryResult } = useSuspenseQuery(
    fulfillmentInventoryQueryOptions(webRuntime, tenantId),
  );
  const acknowledgeAlert = useAcknowledgeAlertMutation(webRuntime);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustItem, setAdjustItem] = useState<InventoryItem | null>(null);

  const lowStockCount = alertsResult.items.filter((a) => a.type === "low_stock").length;
  const expiringSoonCount = alertsResult.items.filter((a) => a.type === "expiring_soon").length;
  const expiredCount = alertsResult.items.filter((a) => a.type === "expired").length;

  function handleAdjustStock(alertId: string) {
    const inv = inventoryResult.items.find(
      (i) => alertId.endsWith(i.id) || alertId === `low-${i.id}` || alertId === `exp-${i.id}`,
    );
    if (inv) {
      setAdjustItem(inv);
      setAdjustOpen(true);
    }
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="ring-warning/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Low Stock</p>
                <p className="text-2xl font-bold">{lowStockCount}</p>
              </div>
              <TrendUp className="h-8 w-8 text-muted-foreground" weight="duotone" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Below reorder point</p>
          </CardContent>
        </Card>

        <Card className="ring-info/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Expiring Soon</p>
                <p className="text-2xl font-bold">{expiringSoonCount}</p>
              </div>
              <Warning className="h-8 w-8 text-muted-foreground" weight="duotone" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Within 30 days</p>
          </CardContent>
        </Card>

        <Card className="ring-destructive/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold">{expiredCount}</p>
              </div>
              <WarningOctagon className="h-8 w-8 text-destructive" weight="duotone" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Past expiry date</p>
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
              <p className="text-sm text-muted-foreground">
                No active alerts at this time. Stock levels are healthy and no items are expiring
                soon.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {alertsResult.items.map((alert) => {
                const badgeClass =
                  alert.type === "low_stock"
                    ? "bg-muted text-muted-foreground border border-border/20"
                    : alert.type === "expiring_soon"
                      ? "bg-muted text-muted-foreground border border-border/20"
                      : "bg-destructive/10 text-destructive border border-destructive/20";
                return (
                  <div
                    key={alert.id}
                    className="flex items-center justify-between rounded-3xl border px-4 py-3 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      {alert.type === "low_stock" && (
                        <TrendUp className="h-5 w-5 text-muted-foreground" weight="fill" />
                      )}
                      {alert.type === "expiring_soon" && (
                        <Warning className="h-5 w-5 text-muted-foreground" weight="fill" />
                      )}
                      {(alert.type === "expired" ||
                        alert.type === "overdue" ||
                        alert.type === "urgent_order") && (
                        <WarningOctagon className="h-5 w-5 text-destructive" weight="fill" />
                      )}
                      <div>
                        <p className="text-sm font-medium">{alert.title}</p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {alert.type.replace("_", " ")} •{" "}
                          {new Date(alert.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={badgeClass}>{alert.type.replace("_", " ")}</Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleAdjustStock(alert.id)}
                      >
                        Adjust stock
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          acknowledgeAlert.mutate(
                            { id: alert.id, status: "acknowledged" },
                            {
                              onSuccess: () => toast.success("Alert acknowledged"),
                            },
                          );
                        }}
                      >
                        Acknowledge
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <AdjustStockDialog
        open={adjustOpen}
        onOpenChange={setAdjustOpen}
        item={adjustItem}
        runtime={webRuntime}
      />
    </>
  );
}
