"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { formatDistanceToNowStrict } from "date-fns";
import type { ComponentType } from "react";
import {
  Clock3,
  FlaskConical,
  GripVertical,
  Package,
  Pill,
  TriangleAlert,
  UserRound,
} from "@/components/icons/phosphor";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  computeSlaState,
  type FulfillmentLaneId,
  type FulfillmentTaskViewModel,
  type TaskPriority,
  type TaskType,
} from "@/features/fulfillment/lib/board-domain";
import { cn } from "@/lib/utils";

interface KanbanCardProps {
  task: FulfillmentTaskViewModel;
  selected?: boolean;
  isOverlay?: boolean;
  onSelectToggle?: (taskId: string, checked: boolean) => void;
  onQuickMove?: (taskId: string, lane: FulfillmentLaneId) => void;
}

const TYPE_META: Record<TaskType, { label: string; icon: ComponentType<{ className?: string }> }> = {
  rx: { label: "Pharmacy", icon: Pill },
  lab: { label: "Lab", icon: FlaskConical },
  supply: { label: "Supply", icon: Package },
  service: { label: "Service", icon: Package },
};

const PRIORITY_META: Record<TaskPriority, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-info/10 text-info",
  high: "bg-warning/10 text-warning",
  urgent: "bg-destructive/10 text-destructive",
};

const SLA_META = {
  on_track: {
    label: "On Track",
    className: "bg-success/15 text-success",
    strip: "from-success/80 to-success",
  },
  warning: {
    label: "At Risk",
    className: "bg-warning/15 text-warning",
    strip: "from-warning/80 to-warning",
  },
  breached: {
    label: "Breached",
    className: "bg-destructive/15 text-destructive",
    strip: "from-destructive/80 to-destructive",
  },
} as const;

function getDueLabel(dueAt?: string | null): string {
  if (!dueAt) return "No due window";
  const dueDate = new Date(dueAt);
  if (Number.isNaN(dueDate.getTime())) return "Invalid due time";
  return `Due ${formatDistanceToNowStrict(dueDate, { addSuffix: true })}`;
}

function getAuditLabel(task: FulfillmentTaskViewModel): string {
  const reference = task.lastTransitionAt ?? task.updatedAt;
  const date = new Date(reference);
  if (Number.isNaN(date.getTime())) return "Updated recently";
  const by = task.lastTransitionBy ? ` by ${task.lastTransitionBy}` : "";
  return `Moved ${formatDistanceToNowStrict(date, { addSuffix: true })}${by}`;
}

const QUICK_MOVE_OPTIONS: Array<{ lane: FulfillmentLaneId; label: string }> = [
  { lane: "in_progress", label: "Start" },
  { lane: "completed", label: "Complete" },
  { lane: "cancelled", label: "Cancel" },
];

export function KanbanCard({
  task,
  selected = false,
  isOverlay = false,
  onSelectToggle,
  onQuickMove,
}: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: "task", taskId: task.id },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const slaState = computeSlaState(task);
  const Icon = TYPE_META[task.type].icon;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn("touch-none", isDragging && "opacity-50", isOverlay && "w-[320px]")}
    >
      <Card
        className={cn(
          "overflow-hidden border transition-colors",
          selected ? "border-primary/50 ring-1 ring-primary/30" : "border-border/70",
          "bg-card shadow-xs hover:shadow-sm",
        )}
      >
        <div className={cn("h-1 bg-gradient-to-r", SLA_META[slaState].strip)} />
        <CardContent className="p-3">
          <div className="flex items-start gap-2">
            {!isOverlay ? (
              <input
                aria-label={`Select ${task.title}`}
                checked={selected}
                className="mt-1 h-3.5 w-3.5 accent-primary"
                onChange={(event) => onSelectToggle?.(task.id, event.currentTarget.checked)}
                type="checkbox"
              />
            ) : null}

            <button
              {...attributes}
              {...listeners}
              aria-label="Drag task"
              className={cn(
                "mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-muted-foreground",
                "cursor-grab active:cursor-grabbing hover:bg-muted",
              )}
              type="button"
            >
              <GripVertical className="h-3.5 w-3.5" />
            </button>

            <div className="min-w-0 flex-1 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    <Badge className="h-5 px-1.5 text-[10px]" variant="outline">
                      {TYPE_META[task.type].label}
                    </Badge>
                  </div>
                  <h4 className="line-clamp-2 text-sm leading-tight font-semibold">{task.title}</h4>
                  <p className="text-xs text-muted-foreground">{task.patientLabel}</p>
                </div>
                <Badge className={cn("border-0 capitalize", PRIORITY_META[task.priority])}>
                  {task.priority}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge className={cn("border-0", SLA_META[slaState].className)}>{SLA_META[slaState].label}</Badge>
                <div className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Clock3 className="h-3.5 w-3.5" />
                  <span>{getDueLabel(task.dueAt)}</span>
                </div>
              </div>

              <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                {slaState === "breached" ? <TriangleAlert className="h-3.5 w-3.5 text-destructive" /> : <UserRound className="h-3.5 w-3.5" />}
                <span className="truncate">{getAuditLabel(task)}</span>
              </div>

              {!isOverlay && onQuickMove ? (
                <div className="flex flex-wrap gap-1 pt-1">
                  {QUICK_MOVE_OPTIONS.filter((option) => option.lane !== task.status).map((option) => (
                    <Button
                      className="h-6 px-2 text-[10px]"
                      key={`${task.id}-${option.lane}`}
                      onClick={() => onQuickMove(task.id, option.lane)}
                      size="sm"
                      type="button"
                      variant="ghost"
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
