import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { fulfillmentQueueQueryOptions, useTenantSessionQuery } from "@khanect/data-layer";
import { ClipboardText, CheckCircle, Clock, User, Plus, Funnel } from "@/components/icons/phosphor";
import { useState } from "react";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/queue")({
  component: FulfillmentQueuePage,
  pendingComponent: ContentSkeleton,
});

function FulfillmentQueuePage() {
  const sessionQuery = useTenantSessionQuery(webRuntime);
  const tenantId = sessionQuery.data?.tenantId ?? "";
  const { data: queueResult } = useSuspenseQuery(
    fulfillmentQueueQueryOptions(webRuntime, tenantId),
  );
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const filteredItems = queueResult.items.filter((item) => {
    if (filterStatus === "all") return true;
    return item.status === filterStatus;
  });

  const pendingCount = queueResult.items.filter((i) => i.status === "pending").length;
  const inProgressCount = queueResult.items.filter((i) => i.status === "in_progress").length;
  const completedCount = queueResult.items.filter((i) => i.status === "completed").length;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "pharmacy":
        return "💊";
      case "lab":
        return "🧪";
      case "diagnostic":
        return "🔬";
      default:
        return "📋";
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Service Queue</h1>
          <p className="text-muted-foreground mt-1">Batch process pending orders and requests</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add to Queue
        </Button>
      </div>

      {queueResult.warning && (
        <Card>
          <CardContent className="py-3 text-sm text-muted-foreground">
            {queueResult.warning}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{queueResult.items.length}</p>
              </div>
              <ClipboardText className="h-8 w-8 text-muted-foreground" weight="duotone" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">{pendingCount}</p>
              </div>
              <Clock className="h-8 w-8 text-warning" weight="duotone" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">{inProgressCount}</p>
              </div>
              <User className="h-8 w-8 text-primary" weight="duotone" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{completedCount}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-primary" weight="duotone" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Queue Items</h2>
          <div className="flex items-center gap-2">
            <Funnel className="h-4 w-4 text-muted-foreground" />
            <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value ?? "all")}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardText
              className="h-12 w-12 text-muted-foreground mx-auto mb-4"
              weight="duotone"
            />
            <h3 className="text-lg font-semibold">No items in queue</h3>
            <p className="text-sm text-muted-foreground">Add items to get started</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{getTypeIcon(item.type)}</span>
                  <div>
                    <p className="text-sm font-medium">{item.patient_name}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {item.type} • {item.description.slice(0, 50)}
                      {item.description.length > 50 ? "..." : ""}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge
                    variant={
                      item.priority === "stat"
                        ? "destructive"
                        : item.priority === "urgent"
                          ? "outline"
                          : "secondary"
                    }
                  >
                    {item.priority}
                  </Badge>
                  <Badge
                    variant={
                      item.status === "completed"
                        ? "secondary"
                        : item.status === "in_progress"
                          ? "default"
                          : item.status === "cancelled"
                            ? "destructive"
                            : "outline"
                    }
                  >
                    {item.status.replace("_", " ")}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
        </CardContent>
      </Card>
    </div>
  );
}
