import * as React from "react";
import type { ScheduleEvent, ScheduleOption } from "@khanect/data-layer";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle, cn } from "@khanect/ui";
import { CalendarDots } from "../icons/phosphor";
import {
  DAY_END_HOUR,
  DAY_HOURS,
  DAY_START_HOUR,
  HOUR_HEIGHT,
  STATUS_META,
  eventsForDay,
  formatHourLabel,
  formatTime,
  getCurrentTimeOffset,
  isSameDay,
  layoutDayEvents,
} from "./schedule-utils";
import { CurrentTimeIndicator } from "./CurrentTimeIndicator";

interface DayTimelineViewProps {
  events: ReadonlyArray<ScheduleEvent>;
  date: Date;
  onSelectEvent: (event: ScheduleEvent) => void;
  selectedId?: string | null;
  resolvePatient?: (event: ScheduleEvent) => string;
  resolveProvider?: (providerId: string) => string;
  patientOptions?: ReadonlyArray<ScheduleOption>;
  providerOptions?: ReadonlyArray<ScheduleOption>;
}

const HOURS = Array.from({ length: DAY_HOURS + 1 }, (_, i) => DAY_START_HOUR + i);

export function DayTimelineView({
  events,
  date,
  onSelectEvent,
  selectedId,
  resolvePatient,
  resolveProvider,
}: DayTimelineViewProps) {
  const dayEvents = React.useMemo(() => eventsForDay(events, date), [events, date]);
  const positioned = React.useMemo(() => layoutDayEvents(dayEvents), [dayEvents]);
  const isToday = isSameDay(date, new Date());

  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    if (!isToday || !scrollRef.current) return;
    const offset = getCurrentTimeOffset();
    if (offset > 0) {
      scrollRef.current.scrollTop = Math.max(offset - 160, 0);
    }
  }, [isToday]);

  if (dayEvents.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border/70 bg-card/50 p-10">
        <Empty>
          <EmptyHeader>
            <span className="mb-3 inline-flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CalendarDots size={22} weight="duotone" />
            </span>
            <EmptyTitle>No appointments today</EmptyTitle>
            <EmptyDescription>
              The schedule is clear. Walk-ins, ABDM bookings, and provider blocks will appear here as
              they are created.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    );
  }

  return (
    <div
      ref={scrollRef}
      className="relative max-h-[calc(100vh-22rem)] min-h-[34rem] overflow-y-auto rounded-3xl border border-border/70 bg-card shadow-sm"
    >
      <div
        className="relative grid"
        style={{ gridTemplateColumns: "4.5rem 1fr", height: `${HOUR_HEIGHT * DAY_HOURS}px` }}
      >
        {/* Hour gutter */}
        <div className="relative border-r border-border/60 bg-muted/30">
          {HOURS.slice(0, -1).map((hour, idx) => (
            <div
              key={hour}
              className="absolute right-2 text-[0.625rem] font-semibold uppercase tracking-wider text-muted-foreground"
              style={{ top: `${idx * HOUR_HEIGHT - 6}px` }}
            >
              {formatHourLabel(hour)}
            </div>
          ))}
        </div>

        {/* Event canvas */}
        <div className="relative">
          {/* Hour grid lines + alternating zebra band */}
          {HOURS.slice(0, -1).map((hour, idx) => (
            <div
              key={hour}
              className={cn(
                "absolute inset-x-0 border-t border-dashed border-border/40",
                idx % 2 === 0 && "bg-muted/10",
              )}
              style={{ top: `${idx * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
            />
          ))}
          {/* Half-hour ticks */}
          {HOURS.slice(0, -1).map((hour, idx) => (
            <div
              key={`tick-${hour}`}
              className="absolute inset-x-4 border-t border-dotted border-border/25"
              style={{ top: `${idx * HOUR_HEIGHT + HOUR_HEIGHT / 2}px` }}
            />
          ))}

          {isToday ? <CurrentTimeIndicator showLabel /> : null}

          {/* Events */}
          <div className="relative h-full">
            {positioned.map((item) => {
              const meta = STATUS_META[item.event.status];
              const widthPercent = 100 / item.columnCount;
              const leftPercent = widthPercent * item.column;
              const isSelected = selectedId === item.event.id;
              const compact = item.height < 56;
              return (
                <button
                  key={item.event.id}
                  type="button"
                  onClick={() => onSelectEvent(item.event)}
                  className={cn(
                    "group absolute z-10 overflow-hidden rounded-xl ring-1 px-3 py-2 text-left transition-all duration-200",
                    "hover:z-20 hover:shadow-lg hover:-translate-y-px focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2",
                    meta.card,
                    isSelected && "ring-2 ring-offset-2 ring-offset-background",
                  )}
                  style={{
                    top: `${item.top + 2}px`,
                    height: `${Math.max(item.height - 4, 28)}px`,
                    left: `calc(${leftPercent}% + 0.5rem)`,
                    width: `calc(${widthPercent}% - 1rem)`,
                  }}
                >
                  <span
                    className={cn(
                      "absolute inset-y-2 left-1.5 w-[3px] rounded-full",
                      meta.bar,
                    )}
                  />
                  <div className="ml-3 flex h-full flex-col justify-between gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <p className="truncate font-heading text-xs font-semibold text-foreground">
                          {resolvePatient ? resolvePatient(item.event) : item.event.patientId ?? "Unassigned"}
                        </p>
                        {!compact ? (
                          <p className="truncate text-[0.625rem] text-muted-foreground">
                            {item.event.reason ?? "No reason recorded"}
                          </p>
                        ) : null}
                      </div>
                      <span className="shrink-0 rounded-md bg-background/60 px-1.5 py-0.5 text-[0.625rem] font-semibold tabular-nums text-foreground/80 ring-1 ring-border/40">
                        {formatTime(item.event.scheduledAt)}
                      </span>
                    </div>
                    {!compact ? (
                      <div className="flex items-center justify-between gap-2 text-[0.625rem] text-muted-foreground">
                        <span className="truncate">
                          {resolveProvider
                            ? resolveProvider(item.event.providerId)
                            : item.event.providerId}
                        </span>
                        <span className="shrink-0 tabular-nums">
                          {item.event.durationMinutes}m
                        </span>
                      </div>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Off-window indicator at top */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-card to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-card to-transparent"
      />
      {/* End-of-day footer */}
      <div className="sticky bottom-0 z-10 flex items-center justify-between border-t border-border/60 bg-card/90 px-4 py-2 text-[0.625rem] uppercase tracking-wider text-muted-foreground backdrop-blur">
        <span>
          Window {formatHourLabel(DAY_START_HOUR)} – {formatHourLabel(DAY_END_HOUR)}
        </span>
        <span className="tabular-nums">{dayEvents.length} appointment{dayEvents.length === 1 ? "" : "s"}</span>
      </div>
    </div>
  );
}
