import type { ScheduleEvent, ScheduleEventStatus } from "@khanect/data-layer";

export type ScheduleViewMode = "day" | "week" | "month";

export const HOUR_HEIGHT = 72;
export const DAY_START_HOUR = 7;
export const DAY_END_HOUR = 20;
export const DAY_HOURS = DAY_END_HOUR - DAY_START_HOUR;

export interface StatusMeta {
  label: string;
  badge: string;
  card: string;
  bar: string;
  dot: string;
  ring: string;
}

export const STATUS_META: Record<ScheduleEventStatus, StatusMeta> = {
  confirmed: {
    label: "Confirmed",
    badge: "border-transparent bg-success/15 text-success",
    card: "bg-success/10 hover:bg-success/15 ring-success/20",
    bar: "bg-success",
    dot: "bg-success shadow-[0_0_0_3px_color-mix(in_oklab,var(--success)_18%,transparent)]",
    ring: "ring-success/30",
  },
  scheduled: {
    label: "Scheduled",
    badge: "border-transparent bg-info/15 text-info",
    card: "bg-info/10 hover:bg-info/15 ring-info/20",
    bar: "bg-info",
    dot: "bg-info shadow-[0_0_0_3px_color-mix(in_oklab,var(--info)_18%,transparent)]",
    ring: "ring-info/30",
  },
  completed: {
    label: "Completed",
    badge: "border-transparent bg-secondary text-secondary-foreground",
    card: "bg-muted/60 hover:bg-muted ring-muted-foreground/15",
    bar: "bg-muted-foreground/60",
    dot: "bg-muted-foreground/60",
    ring: "ring-muted-foreground/20",
  },
  cancelled: {
    label: "Cancelled",
    badge: "border-transparent bg-destructive/15 text-destructive",
    card: "bg-destructive/10 hover:bg-destructive/15 ring-destructive/20 line-through decoration-destructive/40",
    bar: "bg-destructive",
    dot: "bg-destructive",
    ring: "ring-destructive/30",
  },
  no_show: {
    label: "No show",
    badge: "border-transparent bg-warning/15 text-warning",
    card: "bg-warning/10 hover:bg-warning/15 ring-warning/20",
    bar: "bg-warning",
    dot: "bg-warning",
    ring: "ring-warning/30",
  },
};

export const STATUS_ORDER: ScheduleEventStatus[] = [
  "scheduled",
  "confirmed",
  "completed",
  "cancelled",
  "no_show",
];

export function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function endOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

export function addDays(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function addMonths(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setMonth(next.getMonth() + amount);
  return next;
}

export function startOfWeek(date: Date): Date {
  const next = startOfDay(date);
  const day = next.getDay();
  next.setDate(next.getDate() - day);
  return next;
}

export function endOfWeek(date: Date): Date {
  const next = startOfWeek(date);
  return endOfDay(addDays(next, 6));
}

export function startOfMonth(date: Date): Date {
  const next = startOfDay(date);
  next.setDate(1);
  return next;
}

export function endOfMonth(date: Date): Date {
  const next = startOfMonth(date);
  next.setMonth(next.getMonth() + 1);
  next.setDate(0);
  return endOfDay(next);
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function getWindow(view: ScheduleViewMode, anchor: Date): { from: string; to: string } {
  switch (view) {
    case "day":
      return { from: startOfDay(anchor).toISOString(), to: endOfDay(anchor).toISOString() };
    case "week":
      return { from: startOfWeek(anchor).toISOString(), to: endOfWeek(anchor).toISOString() };
    case "month": {
      // Pad month grid by 6 days on each side so the calendar grid is complete
      const padStart = addDays(startOfMonth(anchor), -6);
      const padEnd = addDays(endOfMonth(anchor), 6);
      return { from: padStart.toISOString(), to: padEnd.toISOString() };
    }
  }
}

export function getMonthGridDays(anchor: Date): Date[] {
  const first = startOfMonth(anchor);
  const offset = first.getDay();
  const gridStart = addDays(first, -offset);
  return Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
}

export function getWeekDays(anchor: Date): Date[] {
  const start = startOfWeek(anchor);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function eventsForDay(events: ReadonlyArray<ScheduleEvent>, date: Date): ScheduleEvent[] {
  return events
    .filter((event) => isSameDay(new Date(event.scheduledAt), date))
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
}

export function formatTime(iso: string | Date): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatHourLabel(hour: number): string {
  const date = new Date();
  date.setHours(hour, 0, 0, 0);
  return date.toLocaleTimeString([], { hour: "numeric" });
}

export function formatRangeForView(view: ScheduleViewMode, anchor: Date): string {
  if (view === "day") {
    return anchor.toLocaleDateString([], {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }
  if (view === "week") {
    const start = startOfWeek(anchor);
    const end = addDays(start, 6);
    const sameMonth = start.getMonth() === end.getMonth();
    const startStr = start.toLocaleDateString([], {
      month: "short",
      day: "numeric",
    });
    const endStr = end.toLocaleDateString([], {
      month: sameMonth ? undefined : "short",
      day: "numeric",
      year: "numeric",
    });
    return `${startStr} – ${endStr}`;
  }
  return anchor.toLocaleDateString([], { month: "long", year: "numeric" });
}

export interface PositionedEvent {
  event: ScheduleEvent;
  start: Date;
  endMinutes: number;
  startMinutes: number;
  top: number;
  height: number;
  column: number;
  columnCount: number;
}

/**
 * Lay out events for a single day in collision-free columns.
 * Events that overlap in time get assigned to side-by-side columns.
 */
export function layoutDayEvents(
  events: ReadonlyArray<ScheduleEvent>,
  options: { hourHeight?: number; startHour?: number } = {},
): PositionedEvent[] {
  const hourHeight = options.hourHeight ?? HOUR_HEIGHT;
  const startHour = options.startHour ?? DAY_START_HOUR;

  const sorted = [...events].sort((a, b) => {
    const aStart = new Date(a.scheduledAt).getTime();
    const bStart = new Date(b.scheduledAt).getTime();
    if (aStart !== bStart) return aStart - bStart;
    return b.durationMinutes - a.durationMinutes;
  });

  type Cluster = { items: PositionedEvent[]; endMinutes: number };
  const clusters: Cluster[] = [];

  for (const event of sorted) {
    const start = new Date(event.scheduledAt);
    const startMinutes = start.getHours() * 60 + start.getMinutes();
    const endMinutes = startMinutes + event.durationMinutes;
    const top = ((startMinutes - startHour * 60) / 60) * hourHeight;
    const height = (event.durationMinutes / 60) * hourHeight;

    let cluster = clusters[clusters.length - 1];
    if (!cluster || startMinutes >= cluster.endMinutes) {
      cluster = { items: [], endMinutes };
      clusters.push(cluster);
    }

    // Find the lowest free column index inside the active cluster
    const usedColumns = new Set(
      cluster.items.filter((item) => item.endMinutes > startMinutes).map((item) => item.column),
    );
    let column = 0;
    while (usedColumns.has(column)) column++;

    cluster.items.push({
      event,
      start,
      startMinutes,
      endMinutes,
      top,
      height,
      column,
      columnCount: 1,
    });
    cluster.endMinutes = Math.max(cluster.endMinutes, endMinutes);
  }

  // Normalise columnCount per cluster
  for (const cluster of clusters) {
    const max = cluster.items.reduce((acc, item) => Math.max(acc, item.column + 1), 1);
    for (const item of cluster.items) {
      item.columnCount = max;
    }
  }

  return clusters.flatMap((cluster) => cluster.items);
}

export function getCurrentTimeOffset(
  hourHeight: number = HOUR_HEIGHT,
  startHour: number = DAY_START_HOUR,
): number {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes() - startHour * 60;
  return (minutes / 60) * hourHeight;
}

export function isWithinViewportHours(now: Date = new Date()): boolean {
  const hour = now.getHours();
  return hour >= DAY_START_HOUR && hour < DAY_END_HOUR;
}
