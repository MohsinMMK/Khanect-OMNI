"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";

import { Badge } from "@/components/ui/badge";
import { KanbanCard } from "@/features/fulfillment/components/KanbanCard";
import {
  type FulfillmentLaneId,
  type FulfillmentTaskViewModel,
} from "@/features/fulfillment/lib/board-domain";
import { cn } from "@/lib/utils";

interface KanbanColumnProps {
  id: FulfillmentLaneId;
  title: string;
  tasks: FulfillmentTaskViewModel[];
  selectedIds: Set<string>;
  onSelectToggle: (taskId: string, checked: boolean) => void;
  onQuickMove: (taskId: string, lane: FulfillmentLaneId) => void;
  wipLimit?: number;
  isWipBlocked?: boolean;
}

const LANE_SURFACE: Record<FulfillmentLaneId, string> = {
  pending: "bg-warning/10",
  in_progress: "bg-info/10",
  completed: "bg-success/10",
  cancelled: "bg-muted/65",
};

const EMPTY_COPY: Record<FulfillmentLaneId, string> = {
  pending: "No pending requests.",
  in_progress: "No active work in progress.",
  completed: "No completed tasks yet.",
  cancelled: "No cancelled tasks.",
};

export function KanbanColumn({
  id,
  title,
  tasks,
  selectedIds,
  onSelectToggle,
  onQuickMove,
  wipLimit,
  isWipBlocked = false,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: { type: "lane", laneId: id },
  });

  return (
    <section className="flex h-full min-h-[420px] flex-col overflow-hidden rounded-2xl border border-border/60 bg-card/80">
      <header
        className={cn(
          "flex items-center justify-between gap-2 border-b px-3 py-2.5",
          LANE_SURFACE[id],
        )}
      >
        <div className="flex flex-col gap-0.5">
          <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
          <p className="text-[11px] text-muted-foreground">Operational lane</p>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge className="border-0 bg-background text-foreground">{tasks.length}</Badge>
          {typeof wipLimit === "number" ? (
            <Badge className={cn("border-0", isWipBlocked ? "bg-destructive/10 text-destructive" : "bg-info/10 text-info")}>
              WIP {tasks.length}/{wipLimit}
            </Badge>
          ) : null}
        </div>
      </header>

      <div
        className={cn(
          "flex-1 flex flex-col gap-2 overflow-y-auto p-2.5",
          isOver && "bg-primary/5",
          isOver && isWipBlocked && "bg-destructive/5",
        )}
        ref={setNodeRef}
      >
        <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <KanbanCard
              key={task.id}
              onQuickMove={onQuickMove}
              onSelectToggle={onSelectToggle}
              selected={selectedIds.has(task.id)}
              task={task}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 ? (
          <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-border bg-background/40 px-3 text-center text-xs text-muted-foreground">
            {EMPTY_COPY[id]}
          </div>
        ) : null}
      </div>
    </section>
  );
}

