import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  fulfillmentQueueQueryOptions,
  useTenantSessionQuery,
} from "@khanect/data-layer";
import type {
  FulfillmentQueueResult,
  FulfillmentQueueItem,
} from "@khanect/data-layer";
import {
  ClipboardText,
  Clock,
  CheckCircle,
  User,
  Plus,
  Package,
  Drop,
  Stethoscope,
  Wrench,
  WarningCircle,
  MagnifyingGlass,
} from "@/components/icons/phosphor";
import { QueueTypeBadge } from "../components/fulfillment/QueueTypeBadge";
import { useUpdateQueueItemStatusMutation } from "@khanect/data-layer";
import { Alert, AlertDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Input } from "@khanect/ui";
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
import { createWebRuntime } from "../lib/data-layer/runtime";
import { toast } from "sonner";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/queue")({
  component: FulfillmentQueuePage,
  pendingComponent: ContentSkeleton,
});

// ---------------------------------------------------------------------------
// Demo data — shown when the backend returns no queue items
// ---------------------------------------------------------------------------

const NOW = Date.now();

const DEMO_QUEUE: FulfillmentQueueResult = {
  items: [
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
      type: "pharmacy",
      patient_name: "Omar Sharif",
      description: "Insulin Glargine 100U/mL — 3 vials (ICU)",
      status: "pending",
      priority: "urgent",
      created_at: new Date(NOW - 23 * 60_000).toISOString(),
    },
    {
      id: "demo-q3",
      type: "lab",
      patient_name: "Fatima Malik",
      description: "CBC with differential + blood culture × 2",
      status: "pending",
      priority: "urgent",
      created_at: new Date(NOW - 12 * 60_000).toISOString(),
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
      status: "pending",
      priority: "urgent",
      created_at: new Date(NOW - 67 * 60_000).toISOString(),
    },
    {
      id: "demo-q6",
      type: "lab",
      patient_name: "Hira Baig",
      description: "Lipid panel + HbA1c — fasting sample collected",
      status: "in_progress",
      priority: "urgent",
      created_at: new Date(NOW - 90 * 60_000).toISOString(),
    },
    {
      id: "demo-q7",
      type: "pharmacy",
      patient_name: "Khalid Mehmood",
      description: "Metformin 500mg × 60 tabs — OPD discharge",
      status: "in_progress",
      priority: "routine",
      created_at: new Date(NOW - 105 * 60_000).toISOString(),
    },
    {
      id: "demo-q8",
      type: "pharmacy",
      patient_name: "Sana Iqbal",
      description: "Ceftriaxone 1g IV — post-op prophylaxis",
      status: "completed",
      priority: "routine",
      created_at: new Date(NOW - 180 * 60_000).toISOString(),
    },
    {
      id: "demo-q9",
      type: "lab",
      patient_name: "Tariq Hussain",
      description: "Urine R/E + culture sensitivity",
      status: "completed",
      priority: "routine",
      created_at: new Date(NOW - 210 * 60_000).toISOString(),
    },
    {
      id: "demo-q10",
      type: "service",
      patient_name: "Ward A — Bed 7",
      description: "Wheelchair transport to radiology",
      status: "cancelled",
      priority: "routine",
      created_at: new Date(NOW - 240 * 60_000).toISOString(),
    },
  ],
  pageInfo: { hasMore: false, total: 10, limit: 100, offset: 0 },
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type StatusFilter =
  | "all"
  | "pending"
  | "in_progress"
  | "completed"
  | "cancelled";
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
    case "pharmacy":
      return "bg-primary/10 text-primary";
    case "lab":
      return "bg-warning/10 text-warning";
    case "diagnostic":
      return "bg-secondary text-secondary-foreground";
    case "service":
      return "bg-muted text-muted-foreground";
    case "prescription":
      return "bg-primary/10 text-primary";
    case "requisition":
      return "bg-secondary text-secondary-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function queuePriorityAccent(priority: FulfillmentQueueItem["priority"]): string {
  switch (priority) {
    case "stat":
      return "border-l-4 border-l-destructive";
    case "urgent":
      return "border-l-4 border-l-warning";
    default:
      return "border-l-4 border-l-border";
  }
}

function TypeIcon({
  type,
  className,
}: {
  type: FulfillmentQueueItem["type"];
  className?: string;
}) {
  switch (type) {
    case "pharmacy":
      return <Package className={className} />;
    case "lab":
      return <Drop className={className} />;
    case "diagnostic":
      return <Stethoscope className={className} />;
    case "service":
      return <Wrench className={className} />;
    case "prescription":
      return <Package className={className} />;
    case "requisition":
      return <Wrench className={className} />;
    default:
      return <Wrench className={className} />;
  }
}

const TYPE_LABELS: Record<FulfillmentQueueItem["type"] | "all", string> = {
  all: "All",
  pharmacy: "Pharmacy",
  lab: "Lab",
  diagnostic: "Diagnostic",
  service: "Service",
  prescription: "Prescription",
  requisition: "Requisition",
};

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: "All",
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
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
      return <Badge variant="destructive">Cancelled</Badge>;
    default:
      return <Badge variant="outline">Pending</Badge>;
  }
}

// ---------------------------------------------------------------------------
// Stat Tile (informational — no nav link on queue page)
// ---------------------------------------------------------------------------

function StatTile({
  label,
  count,
  icon,
  iconBg,
  valueClass,
}: {
  label: string;
  count: number;
  icon: React.ReactNode;
  iconBg?: string;
  valueClass?: string;
}) {
  return (
    <Card>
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
          <p
            className={cn(
              "text-xl font-semibold tabular-nums leading-none",
              valueClass,
            )}
          >
            {count}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {label}
          </p>
        </div>
      </CardContent>
    </Card>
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
      onKeyDown={(e) =>
        (e.key === "Enter" || e.key === " ") && onOpen(item)
      }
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
        <p className="truncate text-sm font-medium leading-snug">
          {item.patient_name}
        </p>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
          {item.description}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <PriorityBadge priority={item.priority} />
          {item.source_type && <QueueTypeBadge type={item.source_type} />}
          <StatusBadge status={item.status} />
          <span className="text-[11px] text-muted-foreground">
            <time dateTime={item.created_at}>{timeAgo(item.created_at)}</time>
          </span>
        </div>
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
  updateQueueItemStatus,
  onStatusUpdated,
}: {
  item: FulfillmentQueueItem | null;
  open: boolean;
  onClose: () => void;
  updateQueueItemStatus: ReturnType<typeof import("@khanect/data-layer").useUpdateQueueItemStatusMutation>;
  onStatusUpdated: () => void;
}) {
  if (!item) return null;

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:max-w-[460px]"
      >
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="text-base">{item.patient_name}</SheetTitle>
          <SheetDescription className="line-clamp-2">
            {item.description}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-5 overflow-y-auto px-6 py-5">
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
                <span className="text-sm font-medium">
                  {TYPE_LABELS[item.type]}
                </span>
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
              <time dateTime={item.created_at} className="text-sm font-medium">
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
                <Button
                  size="sm"
                  onClick={() => {
                    updateQueueItemStatus.mutate({ id: item.id, status: "in_progress" }, {
                      onSuccess: () => {
                        toast.success("Status updated");
                        onStatusUpdated();
                      },
                    });
                  }}
                >
                  Process Order
                </Button>
              )}
              {item.status === "in_progress" && (
                <Button
                  size="sm"
                  className="bg-success/10 text-success border border-success/20 hover:bg-success/20"
                  onClick={() => {
                    updateQueueItemStatus.mutate({ id: item.id, status: "completed" }, {
                      onSuccess: () => {
                        toast.success("Status updated");
                        onStatusUpdated();
                      },
                    });
                  }}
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

function FulfillmentQueuePage() {
  const sessionQuery = useTenantSessionQuery(webRuntime);
  const tenantId = sessionQuery.data?.tenantId ?? "";
  const { data: queueResult } = useSuspenseQuery(
    fulfillmentQueueQueryOptions(webRuntime, tenantId),
  );

  // Fall back to demo data when the backend returns an empty list
  const isEmpty = queueResult.items.length === 0;
  const items = isEmpty ? DEMO_QUEUE.items : queueResult.items;
  const warning = queueResult.warning;

  const [activeStatus, setActiveStatus] = useState<StatusFilter>("all");
  const [activeType, setActiveType] = useState<TypeFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState<FulfillmentQueueItem | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const updateQueueItemStatus = useUpdateQueueItemStatusMutation(webRuntime);

  // Stats from full unfiltered list
  const pendingCount = useMemo(
    () => items.filter((i) => i.status === "pending").length,
    [items],
  );
  const inProgressCount = useMemo(
    () => items.filter((i) => i.status === "in_progress").length,
    [items],
  );
  const completedCount = useMemo(
    () => items.filter((i) => i.status === "completed").length,
    [items],
  );

  // Per-status and per-type counts from full list (absolute totals)
  const statusCounts = useMemo(
    () => ({
      all: items.length,
      pending: items.filter((i) => i.status === "pending").length,
      in_progress: items.filter((i) => i.status === "in_progress").length,
      completed: items.filter((i) => i.status === "completed").length,
      cancelled: items.filter((i) => i.status === "cancelled").length,
    }),
    [items],
  );

  const typeCounts = useMemo(
    () => ({
      all: items.length,
      pharmacy: items.filter((i) => i.type === "pharmacy").length,
      lab: items.filter((i) => i.type === "lab").length,
      diagnostic: items.filter((i) => i.type === "diagnostic").length,
      service: items.filter((i) => i.type === "service").length,
    }),
    [items],
  );

  // Combined filter: status + type + search
  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesStatus =
        activeStatus === "all" || item.status === activeStatus;
      const matchesType =
        activeType === "all" || item.type === activeType;
      const matchesSearch =
        !q ||
        item.patient_name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesStatus && matchesType && matchesSearch;
    });
  }, [items, activeStatus, activeType, search]);

  const priorityOrder = { stat: 0, urgent: 1, routine: 2 };
  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => {
      const prioDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (prioDiff !== 0) return prioDiff;
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    });
  }, [filteredItems]);

  function openItem(item: FulfillmentQueueItem) {
    setSelectedItem(item);
    setSheetOpen(true);
  }

  return (
    <>
      <div className="flex flex-col gap-6 p-6">
        {/* ── Header ──────────────────────────────────────────────── */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Fulfillment Queue
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Process and manage pharmacy, lab &amp; service orders
            </p>
          </div>
          <Button>
            <Plus data-icon="inline-start" />
            New Order
          </Button>
        </div>

        {/* ── Warning banner ──────────────────────────────────────── */}
        {warning && (
          <Alert>
            <WarningCircle className="size-4 text-warning" />
            <AlertDescription>{warning}</AlertDescription>
          </Alert>
        )}

        {/* ── Stats strip ─────────────────────────────────────────── */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            label="Total"
            count={items.length}
            icon={<ClipboardText className="size-4 text-muted-foreground" />}
          />
          <StatTile
            label="Pending"
            count={pendingCount}
            icon={
              <Clock
                className={cn(
                  "size-4",
                  pendingCount > 0 ? "text-warning" : "text-muted-foreground",
                )}
              />
            }
            iconBg={pendingCount > 0 ? "bg-warning/10" : undefined}
            valueClass={pendingCount > 0 ? "text-warning" : undefined}
          />
          <StatTile
            label="In Progress"
            count={inProgressCount}
            icon={
              <User
                className={cn(
                  "size-4",
                  inProgressCount > 0
                    ? "text-primary"
                    : "text-muted-foreground",
                )}
              />
            }
            iconBg={inProgressCount > 0 ? "bg-primary/10" : undefined}
            valueClass={inProgressCount > 0 ? "text-primary" : undefined}
          />
          <StatTile
            label="Completed Today"
            count={completedCount}
            icon={
              <CheckCircle
                className={cn(
                  "size-4",
                  completedCount > 0
                    ? "text-success"
                    : "text-muted-foreground",
                )}
              />
            }
            iconBg={completedCount > 0 ? "bg-success/10" : undefined}
            valueClass={completedCount > 0 ? "text-success" : undefined}
          />
        </div>

        {/* ── Search ──────────────────────────────────────────────── */}
        <div className="relative">
          <MagnifyingGlass className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patients, orders…"
            className="pl-9"
          />
        </div>

        {/* ── Status filter pills ──────────────────────────────────── */}
        <div className="flex flex-wrap gap-1.5" aria-live="polite">
          {(
            [
              "all",
              "pending",
              "in_progress",
              "completed",
              "cancelled",
            ] as StatusFilter[]
          ).map((s) => (
            <button
              key={s}
              onClick={() => setActiveStatus(s)}
              className={cn(
                "inline-flex h-7 items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors duration-150",
                activeStatus === s
                  ? "border-primary/30 bg-primary/10 text-primary"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {STATUS_LABELS[s]}
              <span className="text-[10px] tabular-nums">
                {statusCounts[s]}
              </span>
            </button>
          ))}
        </div>

        {/* ── Type filter pills ────────────────────────────────────── */}
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              "all",
              "pharmacy",
              "lab",
              "diagnostic",
              "service",
            ] as TypeFilter[]
          ).map((t) => (
            <button
              key={t}
              onClick={() => setActiveType(t)}
              className={cn(
                "inline-flex h-7 items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors duration-150",
                activeType === t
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

        {/* ── Queue items list ─────────────────────────────────────── */}
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">
                Queue Items
              </CardTitle>
              <Badge variant="secondary">{filteredItems.length}</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {sortedItems.length === 0 ? (
              <div className="p-6">
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia>
                      <ClipboardText className="size-6 text-muted-foreground" />
                    </EmptyMedia>
                    <EmptyTitle>No items match</EmptyTitle>
                    <EmptyDescription>
                      No queue items match the current filters. Try clearing filters or check back later.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              </div>
            ) : (
              <div className="flex flex-col">
                {sortedItems.map((item, i) => (
                  <div key={item.id}>
                    <div className="px-2">
                      <QueueItemRow item={item} onOpen={openItem} />
                    </div>
                    {i < sortedItems.length - 1 && (
                      <Separator className="mx-4" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Queue item detail sheet */}
      <QueueItemSheet
        item={selectedItem}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        updateQueueItemStatus={updateQueueItemStatus}
        onStatusUpdated={() => setSheetOpen(false)}
      />
    </>
  );
}
