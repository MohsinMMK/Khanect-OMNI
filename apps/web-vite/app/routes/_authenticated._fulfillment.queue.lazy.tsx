import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useMemo, type ReactNode } from "react";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useQuery } from "@tanstack/react-query";
import { fulfillmentQueueQueryOptions, useTenantSessionQuery } from "@khanect/data-layer";
import type { FulfillmentQueueItem } from "@khanect/data-layer";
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
import { PageHeader, PageSurface } from "../components/shell/page-kit";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/queue")({
  component: FulfillmentQueuePage,
  pendingComponent: ContentSkeleton,
});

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

  const items = queueResult?.items ?? [];
  // The tenant's queue really is empty (loaded, no items) — as opposed to filters hiding items.
  const isQueueEmpty = queueResult !== undefined && items.length === 0;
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
        onError: () => {
          toastManager.add({ type: "error", title: "Couldn't update the status. Try again." });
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
                  {isQueueEmpty ? (
                    <>
                      <EmptyTitle>Queue is empty</EmptyTitle>
                      <EmptyDescription>
                        There are no pharmacy, lab or service orders for this hospital yet.
                      </EmptyDescription>
                    </>
                  ) : (
                    <>
                      <EmptyTitle>No items match</EmptyTitle>
                      <EmptyDescription>
                        No queue items match the current filters. Try clearing filters or check
                        back later.
                      </EmptyDescription>
                    </>
                  )}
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
