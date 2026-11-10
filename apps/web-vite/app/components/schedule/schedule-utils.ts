import type { ScheduleEvent, ScheduleEventStatus } from "@khanect/data-layer";
import type { ScheduleCalendarItem } from "./ScheduleCalendar";

export type ScheduleViewMode = "day" | "week" | "month";

export const HOUR_HEIGHT = 72;
export const DAY_START_HOUR = 7;
export const DAY_END_HOUR = 20;
export const DAY_HOURS = DAY_END_HOUR - DAY_START_HOUR;

/** A status as a label and a stock coss Badge variant. Only cancelled is red, as before. */
export interface StatusMeta {
  label: string;
  badge: "default" | "secondary" | "outline" | "destructive";
}

export const STATUS_META: Record<ScheduleEventStatus, StatusMeta> = {
  confirmed: { label: "Confirmed", badge: "default" },
  scheduled: { label: "Scheduled", badge: "outline" },
  completed: { label: "Completed", badge: "secondary" },
  cancelled: { label: "Cancelled", badge: "destructive" },
  no_show: { label: "No show", badge: "outline" },
};

/** Schedule events as ScheduleCalendar items: the end comes from the duration, red only when cancelled. */
export function scheduleItems(
  events: ReadonlyArray<ScheduleEvent>,
  titleFor: (event: ScheduleEvent) => string,
): ScheduleCalendarItem[] {
  return events.map((event) => {
    const start = new Date(event.scheduledAt);
    return {
      id: event.id,
      title: titleFor(event),
      start: start.toISOString(),
      end: new Date(start.getTime() + event.durationMinutes * 60_000).toISOString(),
      red: event.status === "cancelled",
    };
  });
}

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

export function eventsForDay(events: ReadonlyArray<ScheduleEvent>, date: Date): ScheduleEvent[] {
  return events
    .filter((event) => isSameDay(new Date(event.scheduledAt), date))
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
}

export function formatTime(iso: string | Date): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/** IST has no daylight saving: every Kolkata wall-clock time is UTC+05:30. */
const IST_OFFSET = "+05:30";
const IST_DAY = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const IST_TIME = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
});

/** The Asia/Kolkata calendar day of an instant, as `YYYY-MM-DD`. */
export function istDayKey(date: Date): string {
  return IST_DAY.format(date);
}

/** The instant of a wall-clock time on an Asia/Kolkata day (`YYYY-MM-DD`). */
export function istDateAt(dayKey: string, hours: number, minutes = 0): Date {
  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  return new Date(`${dayKey}T${hh}:${mm}:00${IST_OFFSET}`);
}

/** A time of day as the calendar shows it: Asia/Kolkata, en-IN. */
export function formatIstTime(date: Date): string {
  return IST_TIME.format(date);
}

/** One step of the calendar nav: a day, a week or a month, on the local calendar. */
export function stepDate(unit: ScheduleViewMode, date: Date, direction: -1 | 1): Date {
  return unit === "month" ? addMonths(date, direction) : addDays(date, direction * (unit === "week" ? 7 : 1));
}

/**
 * The query window of the week that holds `date`: its first local midnight up to the next week's.
 * Route loaders prefetch `weekWindow(new Date())`, so the page's first query hits that cache.
 */
export function weekWindow(date: Date): { from: string; to: string } {
  const start = startOfWeek(date);
  return { from: start.toISOString(), to: addDays(start, 7).toISOString() };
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
