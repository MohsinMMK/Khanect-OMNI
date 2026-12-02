import type { KeyboardEvent, ReactNode } from "react";
import type { FulfillmentQueueItem } from "@khanect/data-layer";
import { DropletIcon, PackageIcon, StethoscopeIcon, WrenchIcon } from "lucide-react";
import {
  Badge,
  Button,
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  FramePanel,
  ToggleGroup,
  ToggleGroupItem,
  cn,
  type BadgeProps,
} from "@khanect/ui";

/**
 * Queue-item parts shared by the fulfillment board (`/fulfillment`) and the full queue (`/queue`).
 * Route-specific behaviour comes in through props: the row's extra badges and the drawer's status
 * actions.
 */

type QueueItemType = FulfillmentQueueItem["type"];
type QueueItemStatus = FulfillmentQueueItem["status"];
type QueueItemPriority = FulfillmentQueueItem["priority"];
type BadgeVariant = NonNullable<BadgeProps["variant"]>;

/** Status the drawer can move an item to. */
export type QueueStatusUpdate = Extract<QueueItemStatus, "in_progress" | "completed">;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Hover and keyboard focus for coss surfaces that act as a link or button. */
export const interactiveSurface =
  "cursor-pointer outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";

/** Coarse relative age: "just now", "12m ago", "3h ago", "2d ago". Future timestamps read "just now". */
export function timeAgo(isoStr: string, now: number = Date.now()): string {
  const mins = Math.floor((now - new Date(isoStr).getTime()) / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function TypeIcon({ type, className }: { type: QueueItemType; className?: string }) {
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

export const TYPE_LABELS: Record<QueueItemType | "all", string> = {
  all: "All",
  pharmacy: "Pharmacy",
  lab: "Lab",
  diagnostic: "Diagnostic",
  service: "Service",
  prescription: "Prescription",
  requisition: "Requisition",
};

export type TypeFilter = "all" | "pharmacy" | "lab" | "diagnostic" | "service";
export const TYPE_FILTERS: TypeFilter[] = ["all", "pharmacy", "lab", "diagnostic", "service"];

export const STATUS_LABELS: Record<QueueItemStatus | "all", string> = {
  all: "All",
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

// ---------------------------------------------------------------------------
// Badges (stock coss variants; only STAT and cancelled are red)
// ---------------------------------------------------------------------------

const PRIORITY_BADGES: Record<QueueItemPriority, { label: string; variant: BadgeVariant }> = {
  stat: { label: "STAT", variant: "destructive" },
  urgent: { label: "Urgent", variant: "outline" },
  routine: { label: "Routine", variant: "secondary" },
};

export function PriorityBadge({ priority }: { priority: QueueItemPriority }) {
  const { label, variant } = PRIORITY_BADGES[priority];
  return <Badge variant={variant}>{label}</Badge>;
}

const STATUS_BADGE_VARIANTS: Record<QueueItemStatus, BadgeVariant> = {
  pending: "outline",
  in_progress: "default",
  completed: "default",
  cancelled: "destructive",
};

export function StatusBadge({ status }: { status: QueueItemStatus }) {
  return <Badge variant={STATUS_BADGE_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>;
}

// ---------------------------------------------------------------------------
// Filters: one-of coss ToggleGroup (pressing the selected option keeps it selected)
// ---------------------------------------------------------------------------

export function FilterToggleGroup<T extends string>({
  label,
  options,
  labels,
  counts,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  labels: Record<T, string>;
  counts: Record<T, number>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <ToggleGroup
      aria-label={label}
      aria-live="polite"
      size="sm"
      className="flex-wrap"
      value={[value]}
      onValueChange={(next) => {
        if (next[0]) onChange(next[0] as T);
      }}
    >
      {options.map((option) => (
        <ToggleGroupItem key={option} value={option}>
          {labels[option]}{" "}
          <span className="tabular-nums text-muted-foreground">{counts[option]}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

// ---------------------------------------------------------------------------
// Queue Item Row
// ---------------------------------------------------------------------------

export function QueueItemRow({
  item,
  onOpen,
  badges,
}: {
  item: FulfillmentQueueItem;
  onOpen: (item: FulfillmentQueueItem) => void;
  /** Route-specific badges shown after the priority badge and before the age. */
  badges?: ReactNode;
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
          {badges}
          <time dateTime={item.created_at} className="text-xs text-muted-foreground">
            {timeAgo(item.created_at)}
          </time>
        </div>
      </div>
    </FramePanel>
  );
}

// ---------------------------------------------------------------------------
// Queue Item Detail Drawer
// ---------------------------------------------------------------------------

export function QueueItemSheet({
  item,
  open,
  onClose,
  onUpdateStatus,
}: {
  item: FulfillmentQueueItem | null;
  open: boolean;
  onClose: () => void;
  /** Wires the Process Order / Mark Complete actions. Without it they render but do nothing. */
  onUpdateStatus?: (id: string, status: QueueStatusUpdate) => void;
}) {
  if (!item) return null;

  const id = item.id;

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
          {item.status === "pending" && (
            <Button onClick={onUpdateStatus && (() => onUpdateStatus(id, "in_progress"))}>
              Process Order
            </Button>
          )}
          {item.status === "in_progress" && (
            <Button onClick={onUpdateStatus && (() => onUpdateStatus(id, "completed"))}>
              Mark Complete
            </Button>
          )}
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
