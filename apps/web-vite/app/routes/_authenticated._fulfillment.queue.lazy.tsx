import { createLazyFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { fulfillmentQueueQueryOptions, useTenantSessionQuery } from "@khanect/data-layer";
import { ClipboardText, CheckCircle, Clock, User, Plus, Funnel } from "@phosphor-icons/react";
import { useState } from "react";
import { createWebRuntime } from "../lib/data-layer/runtime";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/queue")({
  component: FulfillmentQueuePage,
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
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Service Queue</h1>
          <p className="text-muted-foreground mt-1">Batch process pending orders and requests</p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" />
          Add to Queue
        </button>
      </div>

      {queueResult.warning && (
        <div className="rounded-lg border border-warning/50 bg-warning/10 px-4 py-3 text-sm text-warning">
          {queueResult.warning}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total</p>
              <p className="text-2xl font-bold">{queueResult.items.length}</p>
            </div>
            <ClipboardText className="h-8 w-8 text-muted-foreground" weight="duotone" />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold">{pendingCount}</p>
            </div>
            <Clock className="h-8 w-8 text-warning" weight="duotone" />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">In Progress</p>
              <p className="text-2xl font-bold">{inProgressCount}</p>
            </div>
            <User className="h-8 w-8 text-primary" weight="duotone" />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Completed</p>
              <p className="text-2xl font-bold">{completedCount}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500" weight="duotone" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Queue Items</h2>
          <div className="flex items-center gap-2">
            <Funnel className="h-4 w-4 text-muted-foreground" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-sm border rounded-lg px-3 py-1.5 bg-background"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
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
          <div className="space-y-3">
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
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      item.priority === "stat"
                        ? "bg-destructive/10 text-destructive"
                        : item.priority === "urgent"
                          ? "bg-warning/10 text-warning"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {item.priority}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      item.status === "completed"
                        ? "bg-green-100 text-green-700"
                        : item.status === "in_progress"
                          ? "bg-primary/10 text-primary"
                          : item.status === "cancelled"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {item.status.replace("_", " ")}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
