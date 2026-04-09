import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { fulfillmentBoardQueryOptions } from "../lib/server-fns/fulfillment";
import { ClipboardText, Warning, CheckCircle, Plus } from "@/components/icons/phosphor";

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/fulfillment")({
  component: FulfillmentBoardPage,
  pendingComponent: ContentSkeleton,
});

function FulfillmentBoardPage() {
  const { data: board } = useSuspenseQuery(fulfillmentBoardQueryOptions);

  const statCards = [
    {
      title: "Pending Queue",
      value: board.stats.queue_count,
      icon: ClipboardText,
      description: "Items awaiting processing",
      href: "/queue",
    },
    {
      title: "Active Alerts",
      value: board.stats.alert_count,
      icon: Warning,
      description: "Requires attention",
      href: "/alerts",
    },
    {
      title: "Completed Today",
      value: board.stats.completed_today,
      icon: CheckCircle,
      description: "Items processed",
      href: "/fulfillment/schedule",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Fulfillment Center</h1>
          <p className="text-muted-foreground mt-1">
            Audit-first Kanban for pharmacy, lab, and supply operations
          </p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" />
          New Order
        </button>
      </div>

      {board.warning && (
        <div className="rounded-lg border border-warning/50 bg-warning/10 px-4 py-3 text-sm text-warning">
          {board.warning}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {statCards.map((stat) => (
          <Link
            key={stat.title}
            to={stat.href as any}
            search={{} as any}
            className="rounded-xl border bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex flex-row items-center justify-between space-y-0 pb-2">
              <p className="text-sm font-medium">{stat.title}</p>
              <stat.icon className="h-4 w-4 text-muted-foreground" weight="duotone" />
            </div>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="text-base font-semibold mb-4">Recent Queue Items</h3>
          {board.recent_queue.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recent queue items</p>
          ) : (
            <div className="space-y-3">
              {board.recent_queue.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium">{item.patient_name}</p>
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  </div>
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
                </div>
              ))}
            </div>
          )}
          <Link
            to={"/queue" as any}
            search={{} as any}
            className="text-sm text-primary hover:underline mt-4 inline-block"
          >
            View all queue →
          </Link>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="text-base font-semibold mb-4">Active Alerts</h3>
          {board.recent_alerts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active alerts</p>
          ) : (
            <div className="space-y-3">
              {board.recent_alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium">{alert.title}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {alert.type.replace("_", " ")}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      alert.type === "low_stock"
                        ? "bg-warning/10 text-warning"
                        : alert.type === "urgent_order"
                          ? "bg-destructive/10 text-destructive"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {alert.type.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          )}
          <Link
            to={"/alerts" as any}
            search={{} as any}
            className="text-sm text-primary hover:underline mt-4 inline-block"
          >
            View all alerts →
          </Link>
        </div>
      </div>
    </div>
  );
}
