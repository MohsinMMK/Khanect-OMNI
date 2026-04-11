import * as React from "react";
import type { ScheduleEvent } from "@khanect/data-layer";
import { cn } from "@khanect/ui";
import {
  DAY_END_HOUR,
  DAY_HOURS,
  DAY_START_HOUR,
  STATUS_META,
  eventsForDay,
  formatHourLabel,
  formatTime,
  getCurrentTimeOffset,
  getWeekDays,
  isSameDay,
  layoutDayEvents,
} from "./schedule-utils";
import { CurrentTimeIndicator } from "./CurrentTimeIndicator";

interface WeekTimelineViewProps {
  events: ReadonlyArray<ScheduleEvent>;
  anchor: Date;
  onSelectEvent: (event: ScheduleEvent) => void;
  onSelectDay?: (date: Date) => void;
  selectedId?: string | null;
  resolvePatient?: (event: ScheduleEvent) => string;
}

const HOURS = Array.from({ length: DAY_HOURS + 1 }, (_, i) => DAY_START_HOUR + i);
const COMPACT_HOUR_HEIGHT = 56;

export function WeekTimelineView({
  events,
  anchor,
  onSelectEvent,
  onSelectDay,
  selectedId,
  resolvePatient,
}: WeekTimelineViewProps) {
  const days = React.useMemo(() => getWeekDays(anchor), [anchor]);
  const today = new Date();
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!scrollRef.current) return;
    const offset = getCurrentTimeOffset(COMPACT_HOUR_HEIGHT);
    if (offset > 0 && days.some((day) => isSameDay(day, today))) {
      scrollRef.current.scrollTop = Math.max(offset - 120, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchor]);

  return (
    <div
      ref={scrollRef}
      className="relative max-h-[calc(100vh-22rem)] min-h-[34rem] overflow-auto rounded-3xl border border-border/70 bg-card shadow-sm"
    >
      {/* Sticky header row */}
      <div
        className="sticky top-0 z-30 grid border-b border-border/60 bg-card/95 backdrop-blur"
        style={{ gridTemplateColumns: "4rem repeat(7, minmax(8rem, 1fr))" }}
      >
        <div className="border-r border-border/60" />
        {days.map((day) => {
          const isToday = isSameDay(day, today);
          const dayEventsCount = events.filter((event) =>
            isSameDay(new Date(event.scheduledAt), day),
          ).length;
          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelectDay?.(day)}
              className={cn(
                "group flex flex-col items-center gap-1 border-r border-border/60 px-3 py-3 text-center transition-colors last:border-r-0",
                isToday ? "bg-primary/[0.06]" : "hover:bg-muted/40",
              )}
            >
              <span className="text-[0.625rem] font-semibold uppercase tracking-wider text-muted-foreground">
                {day.toLocaleDateString([], { weekday: "short" })}
              </span>
              <span
                className={cn(
                  "inline-flex size-9 items-center justify-center rounded-full font-heading text-base font-semibold tabular-nums transition-all",
                  isToday
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/30"
                    : "text-foreground group-hover:bg-muted",
                )}
              >
                {day.getDate()}
              </span>
              {dayEventsCount > 0 ? (
                <span className="text-[0.625rem] text-muted-foreground tabular-nums">
                  {dayEventsCount} {dayEventsCount === 1 ? "event" : "events"}
                </span>
              ) : (
                <span className="text-[0.625rem] text-muted-foreground/50">—</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Body grid */}
      <div
        className="relative grid"
        style={{
          gridTemplateColumns: "4rem repeat(7, minmax(8rem, 1fr))",
          height: `${COMPACT_HOUR_HEIGHT * DAY_HOURS}px`,
        }}
      >
        {/* Hour gutter */}
        <div className="sticky left-0 z-20 border-r border-border/60 bg-card">
          {HOURS.slice(0, -1).map((hour, idx) => (
            <div
              key={hour}
              className="absolute right-2 text-[0.625rem] font-semibold uppercase tracking-wider text-muted-foreground"
              style={{ top: `${idx * COMPACT_HOUR_HEIGHT - 6}px` }}
            >
              {formatHourLabel(hour)}
            </div>
          ))}
        </div>

        {/* Day columns */}
        {days.map((day) => {
          const isToday = isSameDay(day, today);
          const dayEvents = eventsForDay(events, day);
          const positioned = layoutDayEvents(dayEvents, { hourHeight: COMPACT_HOUR_HEIGHT });
          return (
            <div
              key={day.toISOString()}
              className={cn(
                "relative border-r border-border/60 last:border-r-0",
                isToday && "bg-primary/[0.04]",
              )}
            >
              {/* Hour grid */}
              {HOURS.slice(0, -1).map((hour, idx) => (
                <div
                  key={hour}
                  className={cn(
                    "absolute inset-x-0 border-t border-dashed border-border/40",
                    idx % 2 === 0 && "bg-muted/[0.04]",
                  )}
                  style={{
                    top: `${idx * COMPACT_HOUR_HEIGHT}px`,
                    height: `${COMPACT_HOUR_HEIGHT}px`,
                  }}
                />
              ))}

              {isToday ? (
                <CurrentTimeIndicator showLabel={false} className="left-0 right-0" />
              ) : null}

              {/* Events */}
              {positioned.map((item) => {
                const meta = STATUS_META[item.event.status];
                const widthPercent = 100 / item.columnCount;
                const leftPercent = widthPercent * item.column;
                const isSelected = selectedId === item.event.id;
                const top = ((item.startMinutes - DAY_START_HOUR * 60) / 60) * COMPACT_HOUR_HEIGHT;
                const height = (item.event.durationMinutes / 60) * COMPACT_HOUR_HEIGHT;
                return (
                  <button
                    key={item.event.id}
                    type="button"
                    onClick={() => onSelectEvent(item.event)}
                    className={cn(
                      "group absolute z-10 overflow-hidden rounded-md ring-1 px-1.5 py-1 text-left transition-all duration-150",
                      "hover:z-20 hover:shadow-md focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2",
                      meta.card,
                      isSelected && "ring-2",
                    )}
                    style={{
                      top: `${top + 1}px`,
                      height: `${Math.max(height - 2, 22)}px`,
                      left: `calc(${leftPercent}% + 0.25rem)`,
                      width: `calc(${widthPercent}% - 0.5rem)`,
                    }}
                  >
                    <span
                      className={cn(
                        "absolute inset-y-1 left-1 w-[2px] rounded-full",
                        meta.bar,
                      )}
                    />
                    <div className="ml-2 flex h-full flex-col gap-0.5 overflow-hidden">
                      <span className="truncate text-[0.625rem] font-semibold tabular-nums text-foreground/80">
                        {formatTime(item.event.scheduledAt)}
                      </span>
                      <span className="truncate text-[0.625rem] font-medium text-foreground">
                        {resolvePatient
                          ? resolvePatient(item.event)
                          : item.event.patientId ?? "Unassigned"}
                      </span>
                      {height > 44 && item.event.reason ? (
                        <span className="truncate text-[0.55rem] text-muted-foreground">
                          {item.event.reason}
                        </span>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="sticky bottom-0 z-10 flex items-center justify-between border-t border-border/60 bg-card/90 px-4 py-2 text-[0.625rem] uppercase tracking-wider text-muted-foreground backdrop-blur">
        <span>
          Window {formatHourLabel(DAY_START_HOUR)} – {formatHourLabel(DAY_END_HOUR)} · 7 days
        </span>
        <span className="tabular-nums">
          {events.length} appointment{events.length === 1 ? "" : "s"} this week
        </span>
      </div>
    </div>
  );
}
