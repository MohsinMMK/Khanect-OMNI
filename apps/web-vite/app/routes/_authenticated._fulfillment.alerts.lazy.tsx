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
import {
  CircleCheckIcon,
  OctagonAlertIcon,
  TrendingDownIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { createWebRuntime } from "../lib/data-layer/runtime";
import {
  Badge,
  Button,
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Frame,
  FrameHeader,
  FramePanel,
  FrameTitle,
  toastManager,
} from "@khanect/ui";
import { AdjustStockDialog } from "../components/fulfillment/AdjustStockDialog";
import { useState } from "react";
import type { InventoryItem } from "@khanect/data-layer";
import { PageHeader, PageSurface } from "../components/shell/page-kit";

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
        <Card>
          <CardHeader>
            <CardDescription>Low Stock</CardDescription>
            <CardAction>
              <TrendingDownIcon className="size-5 text-muted-foreground" />
            </CardAction>
            <CardTitle className="text-2xl font-bold tabular-nums">{lowStockCount}</CardTitle>
          </CardHeader>
          <CardFooter className="text-sm text-muted-foreground">Below reorder point</CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Expiring Soon</CardDescription>
            <CardAction>
              <TriangleAlertIcon className="size-5 text-muted-foreground" />
            </CardAction>
            <CardTitle className="text-2xl font-bold tabular-nums">{expiringSoonCount}</CardTitle>
          </CardHeader>
          <CardFooter className="text-sm text-muted-foreground">Within 30 days</CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Expired</CardDescription>
            <CardAction>
              <OctagonAlertIcon className="size-5 text-destructive" />
            </CardAction>
            <CardTitle className="text-2xl font-bold tabular-nums">{expiredCount}</CardTitle>
          </CardHeader>
          <CardFooter className="text-sm text-muted-foreground">Past expiry date</CardFooter>
        </Card>
      </div>

      <Frame>
        <FrameHeader>
          <FrameTitle role="heading" aria-level={2}>
            All Alerts
          </FrameTitle>
        </FrameHeader>
        {alertsResult.items.length === 0 ? (
          <FramePanel>
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <CircleCheckIcon />
                </EmptyMedia>
                <EmptyTitle>All Clear</EmptyTitle>
                <EmptyDescription>
                  No active alerts at this time. Stock levels are healthy and no items are expiring
                  soon.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </FramePanel>
        ) : (
          alertsResult.items.map((alert) => (
            <FramePanel
              key={alert.id}
              className="flex flex-wrap items-center justify-between gap-3 p-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                {alert.type === "low_stock" && (
                  <TrendingDownIcon className="size-5 shrink-0 text-muted-foreground" />
                )}
                {alert.type === "expiring_soon" && (
                  <TriangleAlertIcon className="size-5 shrink-0 text-muted-foreground" />
                )}
                {(alert.type === "expired" ||
                  alert.type === "overdue" ||
                  alert.type === "urgent_order") && (
                  <OctagonAlertIcon className="size-5 shrink-0 text-destructive" />
                )}
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="text-sm font-medium">{alert.title}</p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {alert.type.replace("_", " ")} •{" "}
                    {new Date(alert.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {/* Only expired / overdue / urgent alerts were red, and stay red. */}
                <Badge
                  variant={
                    alert.type === "low_stock" || alert.type === "expiring_soon" ? "outline" : "destructive"
                  }
                >
                  {alert.type.replace("_", " ")}
                </Badge>
                <Button size="sm" variant="outline" onClick={() => handleAdjustStock(alert.id)}>
                  Adjust stock
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    acknowledgeAlert.mutate(
                      { id: alert.id, status: "acknowledged" },
                      {
                        onSuccess: () =>
                          toastManager.add({ type: "success", title: "Alert acknowledged" }),
                        onError: () =>
                          toastManager.add({
                            type: "error",
                            title: "Couldn't acknowledge the alert. Try again.",
                          }),
                      },
                    );
                  }}
                >
                  Acknowledge
                </Button>
              </div>
            </FramePanel>
          ))
        )}
      </Frame>

      <AdjustStockDialog
        open={adjustOpen}
        onOpenChange={setAdjustOpen}
        item={adjustItem}
        runtime={webRuntime}
      />
    </>
  );
}
