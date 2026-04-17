import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { fulfillmentBoardQueryOptions } from "../lib/server-fns/fulfillment";
import type { FulfillmentBoardResult, FulfillmentQueueItem, FulfillmentAlert } from "@khanect/data-layer";
import {
  ClipboardText,
  WarningCircle,
  Bell,
  WarningOctagon,
  CheckCircle,
  Plus,
  Package,
  Drop,
  Stethoscope,
  Wrench,
  Clock,
  ArrowRight,
} from "@/components/icons/phosphor";
import { Alert, AlertDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Separator } from "@khanect/ui";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@khanect/ui";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";

export const Route = createLazyFileRoute(
  "/_authenticated/_fulfillment/fulfillment",
)({
  component: FulfillmentBoardPage,
  pendingComponent: ContentSkeleton,
});

// ---------------------------------------------------------------------------
// Demo data — shown when the backend returns no board data
// ---------------------------------------------------------------------------

const NOW = Date.now();

const DEMO_BOARD: FulfillmentBoardResult = {
  stats: { queue_count: 14, alert_count: 3, completed_today: 28 },
  recent_queue: [
    {
      id: "demo-q1",
      type: "pharmacy",
      patient_name: "Raza Ahmed Khan",
      description: "Paracetamol 500mg × 20 tabs — IP Bed 12",
      status: "pending",
      priority: "stat",
      created_at: new Date(NOW - 5 * 60_000).toISOString(),
    },
    {
      id: "demo-q2",
      type: "lab",
      patient_name: "Fatima Malik",
      description: "CBC with differential + blood culture × 2",
      status: "in_progress",
      priority: "urgent",
      created_at: new Date(NOW - 12 * 60_000).toISOString(),
    },
    {
      id: "demo-q3",
      type: "pharmacy",
      patient_name: "Omar Sharif",
      description: "Insulin Glargine 100U/mL — 3 vials (ICU)",
      status: "pending",
      priority: "urgent",
      created_at: new Date(NOW - 23 * 60_000).toISOString(),
    },
    {
      id: "demo-q4",
      type: "diagnostic",
      patient_name: "Amna Hussain",
      description: "Portable chest X-ray — ICU Ward B",
      status: "pending",
      priority: "routine",
      created_at: new Date(NOW - 45 * 60_000).toISOString(),
    },
    {
      id: "demo-q5",
      type: "service",
      patient_name: "Ward B — Bed 14",
      description: "IV line replacement + post-procedure blood draw",
      status: "in_progress",
      priority: "urgent",
      created_at: new Date(NOW - 67 * 60_000).toISOString(),
    },
  ],
  recent_alerts: [
    {
      id: "demo-a1",
      title: "Paracetamol 500mg — Critical Low Stock",
      type: "low_stock",
      created_at: new Date(NOW - 8 * 60_000).toISOString(),
      resolved: false,
    },
    {
      id: "demo-a2",
      title: "Insulin Glargine — Urgent ICU Order",
      type: "urgent_order",
      created_at: new Date(NOW - 18 * 60_000).toISOString(),
      resolved: false,
    },
    {
      id: "demo-a3",
      title: "Blood Culture — Lab Report Overdue",
      type: "overdue",
      created_at: new Date(NOW - 35 * 60_000).toISOString(),
      resolved: false,
    },
  ],
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type TypeFilter = "all" | "pharmacy" | "lab" | "diagnostic" | "service";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function timeAgo(isoStr: string): string {
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function typeIconBg(type: FulfillmentQueueItem["type"]): string {
  switch (type) {
    case "pharmacy":   return "bg-primary/10 text-primary";
    case "lab":        return "bg-warning/10 text-warning";
    case "diagnostic": return "bg-secondary text-secondary-foreground";
    case "service":    return "bg-muted text-muted-foreground";
    case "prescription": return "bg-primary/10 text-primary";
    case "requisition":  return "bg-secondary text-secondary-foreground";
    default:             return "bg-muted text-muted-foreground";
  }
}

function queuePriorityAccent(priority: FulfillmentQueueItem["priority"]): string {
  switch (priority) {
    case "stat":    return "border-l-4 border-l-destructive";
    case "urgent":  return "border-l-4 border-l-warning";
    default:        return "border-l-4 border-l-border";
  }
}

function TypeIcon({ type, className }: { type: FulfillmentQueueItem["type"]; className?: string }) {
  switch (type) {
    case "pharmacy":   return <Package className={className} />;
    case "lab":        return <Drop className={className} />;
    case "diagnostic": return <Stethoscope className={className} />;
    case "service":    return <Wrench className={className} />;
    case "prescription": return <Package className={className} />;
    case "requisition":  return <Wrench className={className} />;
    default:             return <Wrench className={className} />;
  }
}

function AlertTypeIcon({ type, className }: { type: FulfillmentAlert["type"]; className?: string }) {
  switch (type) {
    case "low_stock":    return <Package className={className} />;
    case "urgent_order": return <WarningOctagon className={className} />;
    case "overdue":      return <Clock className={className} />;
  }
}

function alertIconBg(type: FulfillmentAlert["type"]): string {
  return type === "urgent_order"
    ? "bg-destructive/10 text-destructive"
    : "bg-warning/10 text-warning";
}

function alertTypeLabel(type: FulfillmentAlert["type"]): string {
  switch (type) {
    case "low_stock":    return "Low Stock";
    case "urgent_order": return "Urgent Order";
    case "overdue":      return "Overdue";
    case "expiring_soon": return "Expiring Soon";
    case "expired":       return "Expired";
    default:              return "Alert";
  }
}

const TYPE_LABELS: Record<FulfillmentQueueItem["type"] | "all", string> = {
  all:        "All",
  pharmacy:   "Pharmacy",
  lab:        "Lab",
  diagnostic: "Diagnostic",
  service:    "Service",
  prescription: "Prescription",
  requisition:  "Requisition",
};

// ---------------------------------------------------------------------------
// Priority Badge
// ---------------------------------------------------------------------------

function PriorityBadge({ priority }: { priority: FulfillmentQueueItem["priority"] }) {
  switch (priority) {
    case "stat":
      return (
        <Badge className="bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/10">
          STAT
        </Badge>
      );
    case "urgent":
      return (
        <Badge className="bg-warning/10 text-warning border border-warning/20 hover:bg-warning/10">
          Urgent
        </Badge>
      );
    default:
      return <Badge variant="secondary">Routine</Badge>;
  }
}

// ---------------------------------------------------------------------------
// Status Badge
// ---------------------------------------------------------------------------

function StatusBadge({ status }: { status: FulfillmentQueueItem["status"] }) {
  switch (status) {
    case "in_progress":
      return (
        <Badge className="bg-primary/10 text-primary border border-primary/20 hover:bg-primary/10">
          In Progress
        </Badge>
      );
    case "completed":
      return (
        <Badge className="bg-success/10 text-success border border-success/20 hover:bg-success/10">
          Completed
        </Badge>
      );
    case "cancelled":
      return <Badge variant="secondary">Cancelled</Badge>;
    default:
      return <Badge variant="outline">Pending</Badge>;
  }
}

// ---------------------------------------------------------------------------
// Stat Tile
// ---------------------------------------------------------------------------

function StatTile({
  label,
  count,
  icon,
  iconBg,
  valueClass,
  href,
}: {
  label: string;
  count: number;
  icon: React.ReactNode;
  iconBg?: string;
  valueClass?: string;
  href: string;
}) {
  return (
    <Link
      to={href as any}
      search={{} as any}
      className="block"
    >
      <Card className="cursor-pointer transition-shadow hover:shadow-md">
        <CardContent className="flex items-center gap-3 p-4">
          <div
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-lg",
              iconBg ?? "bg-muted",
            )}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <p className={cn("text-xl font-semibold tabular-nums leading-none", valueClass)}>
              {count}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{label}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Queue Item Row
// ---------------------------------------------------------------------------

function QueueItemRow({
  item,
  onOpen,
}: {
  item: FulfillmentQueueItem;
  onOpen: (item: FulfillmentQueueItem) => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(item)}
      onKeyDown={(e) => e.key === "Enter" && onOpen(item)}
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-lg p-3 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        queuePriorityAccent(item.priority),
      )}
    >
      {/* Type icon */}
      <div
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
          typeIconBg(item.type),
        )}
      >
        <TypeIcon type={item.type} className="size-4" />
      </div>

      {/* Main content */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium leading-snug">{item.patient_name}</p>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{item.description}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <PriorityBadge priority={item.priority} />
          <Badge variant="outline">{TYPE_LABELS[item.type]}</Badge>
          <span className="text-[11px] text-muted-foreground">
            <time dateTime={item.created_at}>{timeAgo(item.created_at)}</time>
          </span>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Alert Row
// ---------------------------------------------------------------------------

function AlertRow({ alert }: { alert: FulfillmentAlert }) {
  return (
    <div className="flex items-start gap-3 rounded-lg p-3">
      <div
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
          alertIconBg(alert.type),
        )}
      >
        <AlertTypeIcon type={alert.type} className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium leading-snug">{alert.title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {alertTypeLabel(alert.type)}{" "}
          <span className="text-[11px]">
            · <time dateTime={alert.created_at}>{timeAgo(alert.created_at)}</time>
          </span>
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Queue Item Detail Sheet
// ---------------------------------------------------------------------------

function QueueItemSheet({
  item,
  open,
  onClose,
}: {
  item: FulfillmentQueueItem | null;
  open: boolean;
  onClose: () => void;
}) {
  if (!item) return null;

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-[460px]">
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="text-base">{item.patient_name}</SheetTitle>
          <SheetDescription className="line-clamp-2">{item.description}</SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-5 overflow-y-auto px-6 py-5">
          {/* Details grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1 rounded-lg bg-muted/50 p-3">
              <span className="text-xs text-muted-foreground">Type</span>
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "flex size-6 items-center justify-center rounded",
                    typeIconBg(item.type),
                  )}
                >
                  <TypeIcon type={item.type} className="size-3.5" />
                </div>
                <span className="text-sm font-medium">{TYPE_LABELS[item.type]}</span>
              </div>
            </div>

            <div className="flex flex-col gap-1 rounded-lg bg-muted/50 p-3">
              <span className="text-xs text-muted-foreground">Status</span>
              <div className="mt-0.5">
                <StatusBadge status={item.status} />
              </div>
            </div>

            <div className="flex flex-col gap-1 rounded-lg bg-muted/50 p-3">
              <span className="text-xs text-muted-foreground">Priority</span>
              <div className="mt-0.5">
                <PriorityBadge priority={item.priority} />
              </div>
            </div>

            <div className="flex flex-col gap-1 rounded-lg bg-muted/50 p-3">
              <span className="text-xs text-muted-foreground">Received</span>
              <time
                dateTime={item.created_at}
                className="text-sm font-medium"
              >
                {timeAgo(item.created_at)}
              </time>
            </div>
          </div>
        </div>

        <SheetFooter className="mt-auto border-t border-border px-6 py-4">
          <div className="flex w-full items-center justify-between">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            <div className="flex gap-2">
              {item.status === "pending" && (
                <Button size="sm">Process Order</Button>
              )}
              {item.status === "in_progress" && (
                <Button
                  size="sm"
                  className="bg-success/10 text-success border border-success/20 hover:bg-success/20"
                >
                  Mark Complete
                </Button>
              )}
            </div>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

function FulfillmentBoardPage() {
  const { data: board } = useSuspenseQuery(fulfillmentBoardQueryOptions);

  // Use demo data when no real board data is available
  const isEmpty =
    board.stats.queue_count === 0 &&
    board.stats.alert_count === 0 &&
    board.stats.completed_today === 0 &&
    board.recent_queue.length === 0 &&
    board.recent_alerts.length === 0;
  const activeBoard = isEmpty ? DEMO_BOARD : board;

  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [selectedItem, setSelectedItem] = useState<FulfillmentQueueItem | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Queue filtered by type
  const filteredQueue = useMemo(
    () =>
      typeFilter === "all"
        ? activeBoard.recent_queue
        : activeBoard.recent_queue.filter((item) => item.type === typeFilter),
    [activeBoard.recent_queue, typeFilter],
  );

  // Per-type counts for filter pills
  const typeCounts = useMemo(
    () => ({
      all:        activeBoard.recent_queue.length,
      pharmacy:   activeBoard.recent_queue.filter((i) => i.type === "pharmacy").length,
      lab:        activeBoard.recent_queue.filter((i) => i.type === "lab").length,
      diagnostic: activeBoard.recent_queue.filter((i) => i.type === "diagnostic").length,
      service:    activeBoard.recent_queue.filter((i) => i.type === "service").length,
    }),
    [activeBoard.recent_queue],
  );

  function openItem(item: FulfillmentQueueItem) {
    setSelectedItem(item);
    setSheetOpen(true);
  }

  return (
    <>
      <div className="flex flex-col gap-6 p-6">
        {/* ── Header ─────────────────────────────────────────────── */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Fulfillment Center</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Audit-first ops for pharmacy, lab &amp; supply
            </p>
          </div>
          <Button>
            <Plus data-icon="inline-start" />
            New Order
          </Button>
        </div>

        {/* ── Warning banner ──────────────────────────────────────── */}
        {board.warning && (
          <Alert>
            <WarningCircle className="size-4 text-warning" />
            <AlertDescription>{board.warning}</AlertDescription>
          </Alert>
        )}

        {/* ── Stats strip ─────────────────────────────────────────── */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatTile
            label="Pending Queue"
            count={activeBoard.stats.queue_count}
            icon={<ClipboardText className="size-4 text-muted-foreground" />}
            href="/queue"
          />
          <StatTile
            label="Active Alerts"
            count={activeBoard.stats.alert_count}
            icon={
              <Bell
                className={cn(
                  "size-4",
                  activeBoard.stats.alert_count > 0
                    ? "text-destructive"
                    : "text-muted-foreground",
                )}
              />
            }
            iconBg={
              activeBoard.stats.alert_count > 0 ? "bg-destructive/10" : "bg-muted"
            }
            valueClass={
              activeBoard.stats.alert_count > 0 ? "text-destructive" : undefined
            }
            href="/alerts"
          />
          <StatTile
            label="Completed Today"
            count={activeBoard.stats.completed_today}
            icon={
              <CheckCircle
                className={cn(
                  "size-4",
                  activeBoard.stats.completed_today > 0
                    ? "text-success"
                    : "text-muted-foreground",
                )}
              />
            }
            iconBg={
              activeBoard.stats.completed_today > 0 ? "bg-success/10" : "bg-muted"
            }
            valueClass={
              activeBoard.stats.completed_today > 0 ? "text-success" : undefined
            }
            href="/fulfillment/schedule"
          />
        </div>

        {/* ── Two-column operational grid ─────────────────────────── */}
        <div className="grid gap-4 md:grid-cols-2">

          {/* Queue panel */}
          <Card className="overflow-hidden">
            <CardHeader className="border-b border-border pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Recent Queue Items</CardTitle>
                <Badge variant="secondary">{activeBoard.stats.queue_count}</Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-0 p-4">
              {/* Type filter pills */}
              <div
                className="mb-3 flex flex-wrap gap-1.5"
                aria-live="polite"
              >
                {(
                  ["all", "pharmacy", "lab", "diagnostic", "service"] as TypeFilter[]
                ).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTypeFilter(t)}
                    className={cn(
                      "inline-flex h-7 items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors duration-150",
                      typeFilter === t
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {TYPE_LABELS[t]}
                    <span className="text-[10px] tabular-nums">
                      {typeCounts[t]}
                    </span>
                  </button>
                ))}
              </div>

              <Separator className="mb-3" />

              {/* Queue items */}
              {filteredQueue.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia>
                      <ClipboardText className="size-6 text-muted-foreground" />
                    </EmptyMedia>
                    <EmptyTitle>No {typeFilter !== "all" ? TYPE_LABELS[typeFilter] : ""} items</EmptyTitle>
                    <EmptyDescription>No queue items match this filter.</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <div className="flex flex-col gap-0.5">
                  {filteredQueue.map((item) => (
                    <QueueItemRow key={item.id} item={item} onOpen={openItem} />
                  ))}
                </div>
              )}
            </CardContent>
            <div className="border-t border-border px-4 py-3">
              <Link
                to={"/queue" as any}
                search={{} as any}
                className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
              >
                View all queue
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </Card>

          {/* Alerts panel */}
          <Card className="overflow-hidden">
            <CardHeader className="border-b border-border pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Active Alerts</CardTitle>
                {activeBoard.stats.alert_count > 0 && (
                  <Badge className="bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/10">
                    {activeBoard.stats.alert_count}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-0 p-4">
              {activeBoard.recent_alerts.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia>
                      <CheckCircle className="size-6 text-success" />
                    </EmptyMedia>
                    <EmptyTitle>All clear</EmptyTitle>
                    <EmptyDescription>No active alerts at this time.</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <div className="flex flex-col gap-0.5">
                  {activeBoard.recent_alerts.map((alert, i) => (
                    <div key={alert.id}>
                      <AlertRow alert={alert} />
                      {i < activeBoard.recent_alerts.length - 1 && (
                        <Separator className="mx-3" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            <div className="border-t border-border px-4 py-3">
              <Link
                to={"/alerts" as any}
                search={{} as any}
                className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
              >
                View all alerts
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </Card>
        </div>
      </div>

      {/* Queue item detail sheet */}
      <QueueItemSheet
        item={selectedItem}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
      />
    </>
  );
}
