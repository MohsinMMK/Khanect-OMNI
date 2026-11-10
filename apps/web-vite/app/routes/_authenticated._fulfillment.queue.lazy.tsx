import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useMemo, type ReactNode } from "react";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useQuery } from "@tanstack/react-query";
import { fulfillmentQueueQueryOptions, useTenantSessionQuery } from "@khanect/data-layer";
import type { FulfillmentQueueResult, FulfillmentQueueItem } from "@khanect/data-layer";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  ClipboardListIcon,
  ClockIcon,
  PlusIcon,
  SearchIcon,
  UserIcon,
} from "lucide-react";
import { QueueTypeBadge } from "../components/fulfillment/QueueTypeBadge";
import {
  FilterToggleGroup,
  QueueItemRow,
  QueueItemSheet,
  STATUS_LABELS,
  StatusBadge,
  TYPE_FILTERS,
  TYPE_LABELS,
  type QueueStatusUpdate,
  type TypeFilter,
} from "../components/fulfillment/queue-parts";
import { useUpdateQueueItemStatusMutation } from "@khanect/data-layer";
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
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Frame,
  FrameHeader,
  FramePanel,
  FrameTitle,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  toastManager,
} from "@khanect/ui";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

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
// Filters
// ---------------------------------------------------------------------------

type StatusFilter = "all" | FulfillmentQueueItem["status"];

const STATUS_FILTERS: StatusFilter[] = ["all", "pending", "in_progress", "completed", "cancelled"];

// ---------------------------------------------------------------------------
// Stat Tile (informational — no nav link on queue page)
// ---------------------------------------------------------------------------

function StatTile({ label, count, icon }: { label: string; count: number; icon: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl font-bold tabular-nums">{count}</CardTitle>
        <CardAction className="text-muted-foreground">{icon}</CardAction>
      </CardHeader>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

const PRIORITY_ORDER: Record<FulfillmentQueueItem["priority"], number> = {
  stat: 0,
  urgent: 1,
  routine: 2,
};

function FulfillmentQueuePage() {
  const sessionQuery = useTenantSessionQuery(webRuntime);
  const tenantId = sessionQuery.data?.tenantId ?? "";
  const queueQuery = useQuery(fulfillmentQueueQueryOptions(webRuntime, tenantId));
  const queueResult = queueQuery.data;

  // Fall back to demo data when the backend returns an empty list
  const isEmpty = queueResult ? queueResult.items.length === 0 : false;
  const items = queueResult && isEmpty ? DEMO_QUEUE.items : (queueResult?.items ?? []);
  const warning = queueResult?.warning;

  const [activeStatus, setActiveStatus] = useState<StatusFilter>("all");
  const [activeType, setActiveType] = useState<TypeFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState<FulfillmentQueueItem | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const updateQueueItemStatus = useUpdateQueueItemStatusMutation(webRuntime);

  // Per-status and per-type counts from the full unfiltered list (absolute totals)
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
      const matchesStatus = activeStatus === "all" || item.status === activeStatus;
      const matchesType = activeType === "all" || item.type === activeType;
      const matchesSearch =
        !q ||
        item.patient_name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesStatus && matchesType && matchesSearch;
    });
  }, [items, activeStatus, activeType, search]);

  const sortedItems = useMemo(() => {
    return [...filteredItems].sort((a, b) => {
      const prioDiff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      if (prioDiff !== 0) return prioDiff;
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    });
  }, [filteredItems]);

  function openItem(item: FulfillmentQueueItem) {
    setSelectedItem(item);
    setSheetOpen(true);
  }

  function updateStatus(id: string, status: QueueStatusUpdate) {
    updateQueueItemStatus.mutate(
      { id, status },
      {
        onSuccess: () => {
          toastManager.add({ type: "success", title: "Status updated" });
          setSheetOpen(false);
        },
      },
    );
  }

  return (
    <>
      <PageSurface>
        <PageHeader
          title="Fulfillment Queue"
          description="Process and manage pharmacy, lab & service orders"
          actions={
            <Button>
              <PlusIcon data-icon="inline-start" />
              New Order
            </Button>
          }
        />

        {queueQuery.error ? (
          <Alert>
            <CircleAlertIcon />
            <AlertDescription>
              Fulfillment queue could not be loaded. Check backend access and try again.
            </AlertDescription>
          </Alert>
        ) : null}

        {warning && (
          <Alert>
            <CircleAlertIcon />
            <AlertDescription>{warning}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile label="Total" count={items.length} icon={<ClipboardListIcon className="size-4" />} />
          <StatTile label="Pending" count={statusCounts.pending} icon={<ClockIcon className="size-4" />} />
          <StatTile
            label="In Progress"
            count={statusCounts.in_progress}
            icon={<UserIcon className="size-4" />}
          />
          <StatTile
            label="Completed Today"
            count={statusCounts.completed}
            icon={<CircleCheckIcon className="size-4" />}
          />
        </div>

        <div className="flex flex-col gap-3">
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patients, orders…"
            />
          </InputGroup>
          <FilterToggleGroup
            label="Filter by status"
            options={STATUS_FILTERS}
            labels={STATUS_LABELS}
            counts={statusCounts}
            value={activeStatus}
            onChange={setActiveStatus}
          />
          <FilterToggleGroup
            label="Filter by type"
            options={TYPE_FILTERS}
            labels={TYPE_LABELS}
            counts={typeCounts}
            value={activeType}
            onChange={setActiveType}
          />
        </div>

        <Frame>
          <FrameHeader className="flex-row items-center justify-between gap-2">
            <FrameTitle>Queue Items</FrameTitle>
            <Badge variant="secondary">{filteredItems.length}</Badge>
          </FrameHeader>
          {sortedItems.length === 0 ? (
            <FramePanel>
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <ClipboardListIcon />
                  </EmptyMedia>
                  <EmptyTitle>No items match</EmptyTitle>
                  <EmptyDescription>
                    No queue items match the current filters. Try clearing filters or check back
                    later.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </FramePanel>
          ) : (
            sortedItems.map((item) => (
              <QueueItemRow
                key={item.id}
                item={item}
                onOpen={openItem}
                badges={
                  <>
                    {item.source_type && <QueueTypeBadge type={item.source_type} />}
                    <StatusBadge status={item.status} />
                  </>
                }
              />
            ))
          )}
        </Frame>
      </PageSurface>

      <QueueItemSheet
        item={selectedItem}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onUpdateStatus={updateStatus}
      />
    </>
  );
}
