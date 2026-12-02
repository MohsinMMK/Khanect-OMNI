import type { ScheduleEvent, ScheduleEventStatus, ScheduleWindowInput } from "@khanect/data-layer";
import type { ScheduleCalendarItem } from "./ScheduleCalendar";

export type ScheduleViewMode = "day" | "week" | "month";

/** A status as a label and a stock coss Badge variant. Only cancelled is red, as before. */
interface StatusMeta {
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

/*
 * Dates on the schedule. The hospitals are in India and kloq draws Asia/Kolkata, so every surface
 * works in IST whatever the browser's (or the SSR server's) zone:
 * - a calendar *anchor* is a local Date whose own year/month/day is the IST day to show (that is
 *   how kloq reads its `date` prop, and how the date picker and `?date=` deep links hand dates over);
 * - "today" is today's IST date (`istToday`);
 * - a query window runs from IST 00:00 of the first day shown to IST 00:00 after the last
 *   (`scheduleWindow`), as UTC instants; the server treats `to` as exclusive.
 */

function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function addDays(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

/**
 * The 1st of the month `amount` months from `date`'s month, at local midnight (as kloq's month step).
 * Stepping to the 1st, not the same day, keeps 31 Jan → Feb from overflowing into March.
 */
function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

/** Weeks start on Sunday across the app; ScheduleCalendar passes the same value to kloq. */
export const WEEK_STARTS_ON = 0;

/** kloq's month view is always six weeks, from the week start on or before the 1st. */
const MONTH_GRID_DAYS = 42;

/** The first day (an anchor at local midnight) of the week that holds `date`. */
export function startOfWeek(date: Date): Date {
  const next = startOfDay(date);
  const day = (next.getDay() - WEEK_STARTS_ON + 7) % 7;
  next.setDate(next.getDate() - day);
  return next;
}

/** The hospitals' zone. Pass it to every `Intl.DateTimeFormat` so SSR and the browser agree. */
export const IST_TIME_ZONE = "Asia/Kolkata";

/** IST has no daylight saving: every Kolkata wall-clock time is UTC+05:30. */
const IST_OFFSET = "+05:30";
const IST_DAY = new Intl.DateTimeFormat("en-CA", {
  timeZone: IST_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const IST_TIME = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
});
const IST_DATE_LONG = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST_TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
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

/** The IST date of an instant, e.g. "Thursday, 12 November 2026". */
export function formatIstDate(date: Date): string {
  return IST_DATE_LONG.format(date);
}

/** An anchor's own calendar day (its local year/month/day) as `YYYY-MM-DD`. */
export function dayKeyOf(anchor: Date): string {
  const yyyy = String(anchor.getFullYear()).padStart(4, "0");
  const mm = String(anchor.getMonth() + 1).padStart(2, "0");
  const dd = String(anchor.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * `value` if it is a real calendar day written `YYYY-MM-DD`, else undefined. Rejects impossible
 * days such as `2026-02-31` (which `Date` would silently roll into March), so a `?date=` deep link
 * either names the day it says or is ignored.
 */
export function parseDayKey(value: unknown): string | undefined {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  return dayKeyOf(anchorFromDayKey(value)) === value ? value : undefined;
}

/** The anchor (local midnight) of a `YYYY-MM-DD` day. */
export function anchorFromDayKey(dayKey: string): Date {
  const [year, month, day] = dayKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Today's IST date as an anchor, so "Today" means the same day in every zone. */
export function istToday(now: Date = new Date()): Date {
  return anchorFromDayKey(istDayKey(now));
}

const IST_HOUR_FORMAT = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  hourCycle: "h23",
  timeZone: IST_TIME_ZONE,
});

/** Time-of-day greeting for the IST clock, so a UTC server and an IST browser agree. */
export function istGreeting(now: Date = new Date()): "Good morning" | "Good afternoon" | "Good evening" {
  const hour = Number(IST_HOUR_FORMAT.format(now));
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/** The events on an anchor's IST day, in time order. */
export function eventsForDay(events: ReadonlyArray<ScheduleEvent>, anchor: Date): ScheduleEvent[] {
  const dayKey = dayKeyOf(anchor);
  return events
    .filter((event) => istDayKey(new Date(event.scheduledAt)) === dayKey)
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
}

/** One step of the calendar nav: a day or a week on the anchor's calendar, or to the 1st of a month. */
export function stepDate(unit: ScheduleViewMode, date: Date, direction: -1 | 1): Date {
  return unit === "month" ? addMonths(date, direction) : addDays(date, direction * (unit === "week" ? 7 : 1));
}

/** The days kloq shows for a view around an anchor: the first one and how many. */
function visibleDays(view: ScheduleViewMode, anchor: Date): { first: Date; count: number } {
  switch (view) {
    case "day":
      return { first: startOfDay(anchor), count: 1 };
    case "week":
      return { first: startOfWeek(anchor), count: 7 };
    case "month":
      return {
        first: startOfWeek(new Date(anchor.getFullYear(), anchor.getMonth(), 1)),
        count: MONTH_GRID_DAYS,
      };
  }
}

/** The query window of what a view shows: IST 00:00 of its first day to IST 00:00 after its last. */
export function scheduleWindow(view: ScheduleViewMode, anchor: Date): { from: string; to: string } {
  const { first, count } = visibleDays(view, anchor);
  return {
    from: istDateAt(dayKeyOf(first), 0).toISOString(),
    to: istDateAt(dayKeyOf(addDays(first, count)), 0).toISOString(),
  };
}

/**
 * The query window of the week that holds `date`.
 * Route loaders prefetch `weekWindow(istToday())`, so the page's first query hits that cache.
 */
export function weekWindow(date: Date): { from: string; to: string } {
  return scheduleWindow("week", date);
}

const SCHEDULE_PAGE_SIZE = 200;

export interface ScheduleFilters {
  search?: string;
  status?: ScheduleEventStatus | "all";
  providerId?: string;
  patientId?: string;
}

/**
 * The admin and provider schedule's whole query input. Route loaders build theirs with the same
 * function so the first page query hits the prefetched cache entry.
 */
export function scheduleWindowInput(
  view: ScheduleViewMode,
  anchor: Date,
  filters: ScheduleFilters = {},
): ScheduleWindowInput {
  const { from, to } = scheduleWindow(view, anchor);
  return {
    from,
    to,
    search: filters.search?.trim() || undefined,
    status: !filters.status || filters.status === "all" ? undefined : [filters.status],
    providerId: filters.providerId?.trim() || undefined,
    patientId: filters.patientId?.trim() || undefined,
    sortBy: "scheduledAt",
    sortDirection: "asc",
    limit: SCHEDULE_PAGE_SIZE,
    offset: 0,
  };
}

/*
 * Titles read the anchor's own year/month/day: the day is put at UTC midnight and formatted in
 * UTC, so the browser's zone cannot shift it. Every format names the month.
 */
const titleFormat = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", ...options });
const DAY_TITLE = titleFormat({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
const MONTH_TITLE = titleFormat({ month: "long", year: "numeric" });
const DAY_NUMBER = titleFormat({ day: "numeric" });
const DAY_MONTH = titleFormat({ day: "numeric", month: "short" });
const DAY_MONTH_YEAR = titleFormat({ day: "numeric", month: "short", year: "numeric" });

function calendarDayUtc(anchor: Date): Date {
  return new Date(Date.UTC(anchor.getFullYear(), anchor.getMonth(), anchor.getDate()));
}

/** "Wednesday, 11 November 2026", "8 – 14 Nov 2026", "29 Nov – 5 Dec 2026", "November 2026". */
export function formatRangeForView(view: ScheduleViewMode, anchor: Date): string {
  if (view === "day") return DAY_TITLE.format(calendarDayUtc(anchor));
  if (view === "month") return MONTH_TITLE.format(calendarDayUtc(anchor));

  const start = startOfWeek(anchor);
  const end = addDays(start, 6);
  const endTitle = DAY_MONTH_YEAR.format(calendarDayUtc(end));
  if (start.getFullYear() !== end.getFullYear()) {
    return `${DAY_MONTH_YEAR.format(calendarDayUtc(start))} – ${endTitle}`;
  }
  const startTitle =
    start.getMonth() === end.getMonth()
      ? DAY_NUMBER.format(calendarDayUtc(start))
      : DAY_MONTH.format(calendarDayUtc(start));
  return `${startTitle} – ${endTitle}`;
}
