import { createLazyFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useState, useMemo, type KeyboardEvent, type ReactNode } from "react";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { fulfillmentBoardQueryOptions } from "../lib/server-fns/fulfillment";
import type {
  FulfillmentBoardResult,
  FulfillmentQueueItem,
  FulfillmentAlert,
} from "@khanect/data-layer";
import {
  ArrowRightIcon,
  BellIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  ClipboardListIcon,
  ClockIcon,
  DropletIcon,
  OctagonAlertIcon,
  PackageIcon,
  PlusIcon,
  StethoscopeIcon,
  WrenchIcon,
} from "lucide-react";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Frame,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
  ToggleGroup,
  ToggleGroupItem,
  cn,
} from "@khanect/ui";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/fulfillment")({
  component: FulfillmentBoardPage,
  pendingComponent: ContentSkeleton,
});

function FulfillmentBoardPage() {
  const pathname = useRouterState().location.pathname.replace(/\/$/, "");

  if (pathname !== "/fulfillment") {
    return <Outlet />;
  }

  return <FulfillmentBoardContent />;
}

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

/** Hover and keyboard focus for coss surfaces that act as a link or button. */
const interactiveSurface =
  "cursor-pointer outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";

function timeAgo(isoStr: string): string {
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function TypeIcon({ type, className }: { type: FulfillmentQueueItem["type"]; className?: string }) {
  switch (type) {
    case "pharmacy":
    case "prescription":
      return <PackageIcon className={className} />;
    case "lab":
      return <DropletIcon className={className} />;
    case "diagnostic":
      return <StethoscopeIcon className={className} />;
    default:
      return <WrenchIcon className={className} />;
  }
}

function AlertTypeIcon({
  type,
  className,
}: {
  type: FulfillmentAlert["type"];
  className?: string;
}) {
  switch (type) {
    case "low_stock":
      return <PackageIcon className={className} />;
    case "urgent_order":
      return <OctagonAlertIcon className={className} />;
    case "overdue":
      return <ClockIcon className={className} />;
  }
}

function alertTypeLabel(type: FulfillmentAlert["type"]): string {
  switch (type) {
    case "low_stock":
      return "Low Stock";
    case "urgent_order":
      return "Urgent Order";
    case "overdue":
      return "Overdue";
    case "expiring_soon":
      return "Expiring Soon";
    case "expired":
      return "Expired";
    default:
      return "Alert";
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

const TYPE_FILTERS: TypeFilter[] = ["all", "pharmacy", "lab", "diagnostic", "service"];

// ---------------------------------------------------------------------------
// Badges (stock coss variants; only STAT was red, and stays red)
// ---------------------------------------------------------------------------

function PriorityBadge({ priority }: { priority: FulfillmentQueueItem["priority"] }) {
  switch (priority) {
    case "stat":
      return <Badge variant="error">STAT</Badge>;
    case "urgent":
      return <Badge variant="outline">Urgent</Badge>;
    default:
      return <Badge variant="secondary">Routine</Badge>;
  }
}

function StatusBadge({ status }: { status: FulfillmentQueueItem["status"] }) {
  switch (status) {
    case "in_progress":
      return <Badge>In Progress</Badge>;
    case "completed":
      return <Badge>Completed</Badge>;
    case "cancelled":
      return <Badge variant="secondary">Cancelled</Badge>;
    default:
      return <Badge variant="outline">Pending</Badge>;
  }
}

// ---------------------------------------------------------------------------
// Stat Tile: the coss Card is the link
// ---------------------------------------------------------------------------

function StatTile({
  label,
  count,
  icon,
  valueClass,
  href,
}: {
  label: string;
  count: number;
  icon: ReactNode;
  valueClass?: string;
  href: string;
}) {
  return (
    <Card render={<Link to={href} />} className={interactiveSurface}>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className={cn("text-2xl font-bold tabular-nums", valueClass)}>{count}</CardTitle>
        <CardAction>{icon}</CardAction>
      </CardHeader>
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
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onOpen(item);
  }

  return (
    <FramePanel
      role="button"
      tabIndex={0}
      onClick={() => onOpen(item)}
      onKeyDown={handleKeyDown}
      className={cn("flex items-start gap-3 p-3", interactiveSurface)}
    >
      <TypeIcon type={item.type} className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate text-sm font-medium">{item.patient_name}</p>
        <p className="line-clamp-1 text-xs text-muted-foreground">{item.description}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          <PriorityBadge priority={item.priority} />
          <Badge variant="outline">{TYPE_LABELS[item.type]}</Badge>
          <time dateTime={item.created_at} className="text-xs text-muted-foreground">
            {timeAgo(item.created_at)}
          </time>
        </div>
      </div>
    </FramePanel>
  );
}

// ---------------------------------------------------------------------------
// Alert Row
// ---------------------------------------------------------------------------

function AlertRow({ alert }: { alert: FulfillmentAlert }) {
  return (
    <FramePanel className="flex items-start gap-3 p-3">
      <AlertTypeIcon
        type={alert.type}
        className={cn(
          "mt-0.5 size-4 shrink-0",
          alert.type === "urgent_order" ? "text-destructive" : "text-muted-foreground",
        )}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate text-sm font-medium">{alert.title}</p>
        <p className="text-xs text-muted-foreground">
          {alertTypeLabel(alert.type)} · <time dateTime={alert.created_at}>{timeAgo(alert.created_at)}</time>
        </p>
      </div>
    </FramePanel>
  );
}

// ---------------------------------------------------------------------------
// Queue Item Detail Drawer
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
    <Drawer open={open} onOpenChange={(isOpen) => !isOpen && onClose()} position="right">
      <DrawerPopup showCloseButton className="sm:max-w-[460px]">
        <DrawerHeader>
          <DrawerTitle>{item.patient_name}</DrawerTitle>
          <DrawerDescription className="line-clamp-2">{item.description}</DrawerDescription>
        </DrawerHeader>

        <DrawerPanel>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Type</dt>
              <dd className="flex items-center gap-2 font-medium">
                <TypeIcon type={item.type} className="size-4 text-muted-foreground" />
                {TYPE_LABELS[item.type]}
              </dd>
            </div>
            <div className="flex flex-col items-start gap-1">
              <dt className="text-xs text-muted-foreground">Status</dt>
              <dd>
                <StatusBadge status={item.status} />
              </dd>
            </div>
            <div className="flex flex-col items-start gap-1">
              <dt className="text-xs text-muted-foreground">Priority</dt>
              <dd>
                <PriorityBadge priority={item.priority} />
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">Received</dt>
              <dd className="font-medium">
                <time dateTime={item.created_at}>{timeAgo(item.created_at)}</time>
              </dd>
            </div>
          </dl>
        </DrawerPanel>

        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
          {item.status === "pending" && <Button>Process Order</Button>}
          {item.status === "in_progress" && <Button>Mark Complete</Button>}
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

function FulfillmentBoardContent() {
  const { data: board } = useSuspenseQuery(fulfillmentBoardQueryOptions);

  // Use demo data when no real board data is available
  const isEmpty =
    board.stats.queue_count === 0 &&
    board.stats.alert_count === 0 &&
    board.stats.completed_today === 0 &&
    board.recent_queue.length === 0 &&
    board.recent_alerts.length === 0;
  const activeBoard = isEmpty ? DEMO_BOARD : board;
  const hasAlerts = activeBoard.stats.alert_count > 0;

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

  // Per-type counts for the type filter
  const typeCounts = useMemo(
    () => ({
      all: activeBoard.recent_queue.length,
      pharmacy: activeBoard.recent_queue.filter((i) => i.type === "pharmacy").length,
      lab: activeBoard.recent_queue.filter((i) => i.type === "lab").length,
      diagnostic: activeBoard.recent_queue.filter((i) => i.type === "diagnostic").length,
      service: activeBoard.recent_queue.filter((i) => i.type === "service").length,
    }),
    [activeBoard.recent_queue],
  );

  function openItem(item: FulfillmentQueueItem) {
    setSelectedItem(item);
    setSheetOpen(true);
  }

  return (
    <>
      <PageSurface>
        <PageHeader
          title="Fulfillment Center"
          description="Audit-first ops for pharmacy, lab & supply"
          actions={
            <Button>
              <PlusIcon data-icon="inline-start" />
              New Order
            </Button>
          }
        />

        {board.warning && (
          <Alert>
            <CircleAlertIcon />
            <AlertDescription>{board.warning}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatTile
            label="Pending Queue"
            count={activeBoard.stats.queue_count}
            icon={<ClipboardListIcon className="size-4 text-muted-foreground" />}
            href="/queue"
          />
          <StatTile
            label="Active Alerts"
            count={activeBoard.stats.alert_count}
            icon={
              <BellIcon
                className={cn("size-4", hasAlerts ? "text-destructive" : "text-muted-foreground")}
              />
            }
            valueClass={hasAlerts ? "text-destructive" : undefined}
            href="/alerts"
          />
          <StatTile
            label="Completed Today"
            count={activeBoard.stats.completed_today}
            icon={<CircleCheckIcon className="size-4 text-muted-foreground" />}
            href="/fulfillment/schedule"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Frame>
            <FrameHeader className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <FrameTitle>Recent Queue Items</FrameTitle>
                <Badge variant="secondary">{activeBoard.stats.queue_count}</Badge>
              </div>
              <ToggleGroup
                aria-label="Filter by type"
                aria-live="polite"
                size="sm"
                className="flex-wrap"
                value={[typeFilter]}
                onValueChange={(next) => {
                  if (next[0]) setTypeFilter(next[0] as TypeFilter);
                }}
              >
                {TYPE_FILTERS.map((t) => (
                  <ToggleGroupItem key={t} value={t}>
                    {TYPE_LABELS[t]}{" "}
                    <span className="tabular-nums text-muted-foreground">{typeCounts[t]}</span>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </FrameHeader>
            {filteredQueue.length === 0 ? (
              <FramePanel>
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <ClipboardListIcon />
                    </EmptyMedia>
                    <EmptyTitle>
                      No {typeFilter !== "all" ? TYPE_LABELS[typeFilter] : ""} items
                    </EmptyTitle>
                    <EmptyDescription>No queue items match this filter.</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              </FramePanel>
            ) : (
              filteredQueue.map((item) => <QueueItemRow key={item.id} item={item} onOpen={openItem} />)
            )}
            <FrameFooter className="py-2">
              <Button variant="link" size="sm" className="px-0" render={<Link to="/queue" />}>
                View all queue
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </FrameFooter>
          </Frame>

          <Frame>
            <FrameHeader className="flex-row items-center justify-between gap-2">
              <FrameTitle>Active Alerts</FrameTitle>
              {hasAlerts && <Badge variant="error">{activeBoard.stats.alert_count}</Badge>}
            </FrameHeader>
            {activeBoard.recent_alerts.length === 0 ? (
              <FramePanel>
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <CircleCheckIcon />
                    </EmptyMedia>
                    <EmptyTitle>All clear</EmptyTitle>
                    <EmptyDescription>No active alerts at this time.</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              </FramePanel>
            ) : (
              activeBoard.recent_alerts.map((alert) => <AlertRow key={alert.id} alert={alert} />)
            )}
            <FrameFooter className="py-2">
              <Button variant="link" size="sm" className="px-0" render={<Link to="/alerts" />}>
                View all alerts
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </FrameFooter>
          </Frame>
        </div>
      </PageSurface>

      <QueueItemSheet item={selectedItem} open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </>
  );
}
