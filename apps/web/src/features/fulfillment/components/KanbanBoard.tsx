"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  closestCorners,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTenant } from "@/features/auth/context/TenantContext";
import { KanbanCard } from "@/features/fulfillment/components/KanbanCard";
import { KanbanColumn } from "@/features/fulfillment/components/KanbanColumn";
import {
  createHttpBoardAdapter,
  MOCK_FULFILLMENT_TASKS,
} from "@/features/fulfillment/lib/board-adapter";
import {
  computeBoardMetrics,
  filterTasks,
  LANE_CONFIG,
  sortTasksForLane,
  type FulfillmentLaneId,
  type FulfillmentTaskViewModel,
  type TaskPriority,
} from "@/features/fulfillment/lib/board-domain";
import { cn } from "@/lib/utils";

const boardAdapter = createHttpBoardAdapter("/api/v1/mobile/tasks", MOCK_FULFILLMENT_TASKS);
const LANE_ORDER: FulfillmentLaneId[] = ["pending", "in_progress", "completed", "cancelled"];
const PRIORITY_FILTERS: Array<{ label: string; value: TaskPriority | "all" }> = [
  { label: "All", value: "all" },
  { label: "Urgent", value: "urgent" },
  { label: "High", value: "high" },
  { label: "Medium", value: "medium" },
  { label: "Low", value: "low" },
];
const WIP_LIMITS: Partial<Record<FulfillmentLaneId, number>> = {
  in_progress: 4,
};

function resolveLaneFromDropId(
  overId: string,
  tasks: FulfillmentTaskViewModel[],
): FulfillmentLaneId | null {
  if (LANE_ORDER.includes(overId as FulfillmentLaneId)) {
    return overId as FulfillmentLaneId;
  }

  const overTask = tasks.find((task) => task.id === overId);
  return overTask?.status ?? null;
}

export function KanbanBoard() {
  const { profile } = useTenant();
  const actorId = profile?.id ?? "current-user";

  const [tasks, setTasks] = useState<FulfillmentTaskViewModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(new Set());
  const [mobileLane, setMobileLane] = useState<FulfillmentLaneId>("pending");
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all");
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const [myQueueOnly, setMyQueueOnly] = useState(false);
  const [notice, setNotice] = useState<{ tone: "neutral" | "success" | "error"; message: string } | null>(null);
  const [clock, setClock] = useState(() => Date.now());

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  useEffect(() => {
    let mounted = true;
    void (async () => {
      const data = await boardAdapter.fetchTasks();
      if (!mounted) return;
      setTasks(data);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const now = useMemo(() => new Date(clock), [clock]);

  const filteredTasks = useMemo(
    () =>
      filterTasks(
        tasks,
        {
          search,
          priorities: priorityFilter === "all" ? undefined : [priorityFilter],
          onlyOverdue,
          assigneeIds: myQueueOnly ? [actorId] : undefined,
        },
        now,
      ),
    [actorId, myQueueOnly, now, onlyOverdue, priorityFilter, search, tasks],
  );

  const metrics = useMemo(() => computeBoardMetrics(tasks, now), [tasks, now]);
  const filteredMetrics = useMemo(() => computeBoardMetrics(filteredTasks, now), [filteredTasks, now]);

  const laneTasks = useMemo(() => {
    return LANE_ORDER.reduce<Record<FulfillmentLaneId, FulfillmentTaskViewModel[]>>(
      (acc, lane) => {
        acc[lane] = sortTasksForLane(
          filteredTasks.filter((task) => task.status === lane),
          now,
        );
        return acc;
      },
      {
        pending: [],
        in_progress: [],
        completed: [],
        cancelled: [],
      },
    );
  }, [filteredTasks, now]);

  const activeTask = useMemo(
    () => tasks.find((task) => task.id === activeId) ?? null,
    [activeId, tasks],
  );

  const setStatusNotice = useCallback((message: string, tone: "neutral" | "success" | "error" = "neutral") => {
    setNotice({ message, tone });
  }, []);

  const commitTransition = useCallback(
    async (
      taskId: string,
      to: FulfillmentLaneId,
      source: "drag_drop" | "quick_action" | "bulk_action",
      reason?: string,
    ): Promise<boolean> => {
      const result = await boardAdapter.transitionTask({
        taskId,
        to,
        actorId,
        source,
        reason,
        wipLimits: WIP_LIMITS,
      });

      if (result.error) {
        setStatusNotice(result.error, "error");
        return false;
      }

      setTasks(result.tasks);
      if (result.event) {
        await boardAdapter.logTransition(result.event);
      }
      return true;
    },
    [actorId, setStatusNotice],
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setNotice(null);
    setActiveId(event.active.id as string);
  }, []);

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveId(null);

      if (!over) return;

      const taskId = active.id as string;
      const activeTaskSnapshot = tasks.find((task) => task.id === taskId);
      if (!activeTaskSnapshot) return;

      const targetLane = resolveLaneFromDropId(over.id as string, filteredTasks);
      if (!targetLane || targetLane === activeTaskSnapshot.status) return;

      const reason = targetLane === "cancelled" ? "Cancelled via drag and drop." : undefined;
      await commitTransition(taskId, targetLane, "drag_drop", reason);
    },
    [commitTransition, filteredTasks, tasks],
  );

  const handleQuickMove = useCallback(
    async (taskId: string, lane: FulfillmentLaneId) => {
      const reason = lane === "cancelled" ? "Cancelled via quick action." : undefined;
      await commitTransition(taskId, lane, "quick_action", reason);
    },
    [commitTransition],
  );

  const handleSelectToggle = useCallback((taskId: string, checked: boolean) => {
    setSelectedTaskIds((previous) => {
      const next = new Set(previous);
      if (checked) next.add(taskId);
      else next.delete(taskId);
      return next;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedTaskIds(new Set());
  }, []);

  const handleBulkMove = useCallback(
    async (lane: FulfillmentLaneId) => {
      const taskIds = Array.from(selectedTaskIds);
      if (taskIds.length === 0) return;

      const reason = lane === "cancelled" ? "Bulk cancellation by supervisor." : undefined;
      const result = await boardAdapter.bulkTransition({
        taskIds,
        to: lane,
        actorId,
        source: "bulk_action",
        reason,
        wipLimits: WIP_LIMITS,
      });

      setTasks(result.tasks);
      for (const event of result.events) {
        await boardAdapter.logTransition(event);
      }

      if (result.errors.length > 0) {
        setStatusNotice(`${result.errors.length} task(s) could not be moved.`, "error");
      } else {
        setStatusNotice(`${taskIds.length} task(s) moved to ${LANE_CONFIG[lane].label}.`, "success");
        clearSelection();
      }
    },
    [actorId, clearSelection, selectedTaskIds, setStatusNotice],
  );

  const handleAssignToMe = useCallback(() => {
    const taskIds = Array.from(selectedTaskIds);
    if (taskIds.length === 0) return;

    setTasks((previous) =>
      previous.map((task) =>
        selectedTaskIds.has(task.id)
          ? {
              ...task,
              assignedTo: actorId,
              updatedAt: new Date().toISOString(),
              lastTransitionAt: new Date().toISOString(),
              lastTransitionBy: actorId,
              lastTransitionReason: "Assigned to current user via bulk action.",
            }
          : task,
      ),
    );
    setStatusNotice(`${taskIds.length} task(s) assigned to you.`, "success");
  }, [actorId, selectedTaskIds, setStatusNotice]);

  const handleSetUrgent = useCallback(() => {
    const taskIds = Array.from(selectedTaskIds);
    if (taskIds.length === 0) return;

    (async () => {
      let updatedCount = 0;
      for (const taskId of taskIds) {
        const updated = await boardAdapter.updateTaskPriority(taskId, "urgent");
        if (!updated) continue;
        updatedCount += 1;
      }

      const latest = await boardAdapter.fetchTasks();
      setTasks(latest);

      if (updatedCount === 0) {
        setStatusNotice("No tasks were escalated.", "error");
        return;
      }

      setStatusNotice(`${updatedCount} task(s) escalated to urgent.`, "success");
    })();
  }, [selectedTaskIds, setStatusNotice]);

  const selectedCount = selectedTaskIds.size;

  return (
    <div className="flex h-full min-h-[620px] flex-col gap-4">
      <section className="grid grid-cols-2 gap-2 md:grid-cols-5">
        <div className="rounded-xl border border-border/60 bg-card px-3 py-2">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Total Queue</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">{metrics.total}</p>
        </div>
        <div className="rounded-xl border border-border/60 bg-card px-3 py-2">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">In Progress</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">{metrics.inProgress}</p>
        </div>
        <div className="rounded-xl border border-border/60 bg-card px-3 py-2">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Overdue</p>
          <p className="mt-1 text-xl font-semibold text-amber-700 tabular-nums">{metrics.overdue}</p>
        </div>
        <div className="rounded-xl border border-border/60 bg-card px-3 py-2">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">SLA Breached</p>
          <p className="mt-1 text-xl font-semibold text-red-700 tabular-nums">{metrics.breached}</p>
        </div>
        <div className="rounded-xl border border-border/60 bg-card px-3 py-2">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Visible Cards</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">{filteredMetrics.total}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-border/60 bg-card p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            className="w-full md:w-72"
            onChange={(event) => setSearch(event.currentTarget.value)}
            placeholder="Search task, patient, or location..."
            type="search"
            value={search}
          />
          {PRIORITY_FILTERS.map((priority) => (
            <Button
              className="h-8 px-3"
              key={priority.value}
              onClick={() => setPriorityFilter(priority.value)}
              size="sm"
              type="button"
              variant={priorityFilter === priority.value ? "default" : "outline"}
            >
              {priority.label}
            </Button>
          ))}
          <Button
            onClick={() => setOnlyOverdue((value) => !value)}
            size="sm"
            type="button"
            variant={onlyOverdue ? "default" : "outline"}
          >
            Overdue
          </Button>
          <Button
            onClick={() => setMyQueueOnly((value) => !value)}
            size="sm"
            type="button"
            variant={myQueueOnly ? "default" : "outline"}
          >
            My Queue
          </Button>
        </div>

        {selectedCount > 0 ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted/30 p-2">
            <Badge className="border-0 bg-primary/15 text-primary">{selectedCount} selected</Badge>
            <Button onClick={() => void handleBulkMove("in_progress")} size="sm" type="button" variant="outline">
              Move to In Progress
            </Button>
            <Button onClick={() => void handleBulkMove("completed")} size="sm" type="button" variant="outline">
              Move to Completed
            </Button>
            <Button onClick={() => void handleBulkMove("cancelled")} size="sm" type="button" variant="outline">
              Cancel
            </Button>
            <Button onClick={handleAssignToMe} size="sm" type="button" variant="outline">
              Assign to Me
            </Button>
            <Button onClick={handleSetUrgent} size="sm" type="button" variant="outline">
              Mark Urgent
            </Button>
            <Button onClick={clearSelection} size="sm" type="button" variant="ghost">
              Clear
            </Button>
          </div>
        ) : null}

        {notice ? (
          <div
            className={cn(
              "mt-3 rounded-lg border px-3 py-2 text-sm",
              notice.tone === "error" && "border-red-200 bg-red-50 text-red-700",
              notice.tone === "success" && "border-emerald-200 bg-emerald-50 text-emerald-700",
              notice.tone === "neutral" && "border-border bg-muted/40 text-foreground/80",
            )}
          >
            {notice.message}
          </div>
        ) : null}
      </section>

      <div className="md:hidden">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {LANE_ORDER.map((lane) => (
            <Button
              className="h-7 px-2.5 text-xs"
              key={lane}
              onClick={() => setMobileLane(lane)}
              size="sm"
              type="button"
              variant={mobileLane === lane ? "default" : "outline"}
            >
              {LANE_CONFIG[lane].label}
            </Button>
          ))}
        </div>
      </div>

      <DndContext
        collisionDetection={closestCorners}
        onDragEnd={(event) => void handleDragEnd(event)}
        onDragStart={handleDragStart}
        sensors={sensors}
      >
        {loading ? (
          <div className="flex h-[460px] items-center justify-center rounded-2xl border border-dashed border-border bg-card text-sm text-muted-foreground">
            Loading fulfillment board...
          </div>
        ) : (
          <>
            <div className="md:hidden">
              <KanbanColumn
                id={mobileLane}
                isWipBlocked={
                  typeof WIP_LIMITS[mobileLane] === "number" &&
                  laneTasks[mobileLane].length >= (WIP_LIMITS[mobileLane] as number)
                }
                onQuickMove={handleQuickMove}
                onSelectToggle={handleSelectToggle}
                selectedIds={selectedTaskIds}
                tasks={laneTasks[mobileLane]}
                title={LANE_CONFIG[mobileLane].label}
                wipLimit={WIP_LIMITS[mobileLane]}
              />
            </div>

            <div className="hidden min-h-0 flex-1 overflow-x-auto md:block">
              <div className="grid h-full min-w-[1120px] grid-cols-4 gap-3">
                {LANE_ORDER.map((lane) => (
                  <KanbanColumn
                    id={lane}
                    isWipBlocked={
                      typeof WIP_LIMITS[lane] === "number" &&
                      laneTasks[lane].length >= (WIP_LIMITS[lane] as number)
                    }
                    key={lane}
                    onQuickMove={handleQuickMove}
                    onSelectToggle={handleSelectToggle}
                    selectedIds={selectedTaskIds}
                    tasks={laneTasks[lane]}
                    title={LANE_CONFIG[lane].label}
                    wipLimit={WIP_LIMITS[lane]}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        <DragOverlay>
          {activeTask ? <KanbanCard isOverlay task={activeTask} /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
