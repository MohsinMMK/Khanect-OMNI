import * as React from "react";
import type { ScheduleEvent } from "@khanect/data-layer";
import { cn } from "@khanect/ui";
import {
  STATUS_META,
  eventsForDay,
  formatTime,
  getMonthGridDays,
  isSameDay,
  isSameMonth,
} from "./schedule-utils";

interface MonthTimelineViewProps {
  events: ReadonlyArray<ScheduleEvent>;
  anchor: Date;
  onSelectEvent: (event: ScheduleEvent) => void;
  onSelectDay?: (date: Date) => void;
  selectedId?: string | null;
  resolvePatient?: (event: ScheduleEvent) => string;
}

const WEEK_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function MonthTimelineView({
  events,
  anchor,
  onSelectEvent,
  onSelectDay,
  selectedId,
  resolvePatient,
}: MonthTimelineViewProps) {
  const days = React.useMemo(() => getMonthGridDays(anchor), [anchor]);
  const today = new Date();

  return (
    <div className="rounded-3xl border border-border/70 bg-card shadow-sm">
      {/* Day headers */}
      <div className="grid grid-cols-7 border-b border-border/60">
        {WEEK_LABELS.map((label, idx) => (
          <div
            key={label}
            className={cn(
              "px-3 py-2 text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground",
              idx > 0 && "border-l border-border/60",
              (idx === 0 || idx === 6) && "text-foreground/60",
            )}
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7" style={{ gridAutoRows: "minmax(7.5rem, 1fr)" }}>
        {days.map((day, idx) => {
          const inMonth = isSameMonth(day, anchor);
          const isToday = isSameDay(day, today);
          const dayEvents = eventsForDay(events, day);
          const visible = dayEvents.slice(0, 3);
          const remaining = dayEvents.length - visible.length;
          const isWeekend = day.getDay() === 0 || day.getDay() === 6;

          return (
            <div
              key={day.toISOString()}
              className={cn(
                "group relative flex flex-col gap-1 border-l border-t border-border/50 p-2 transition-colors",
                idx % 7 === 0 && "border-l-0",
                idx < 7 && "border-t-0",
                inMonth ? "bg-card" : "bg-muted/15",
                isWeekend && inMonth && "bg-muted/[0.08]",
                "hover:bg-muted/30",
              )}
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onSelectDay?.(day)}
                  className={cn(
                    "inline-flex size-7 items-center justify-center rounded-full font-heading text-xs font-semibold tabular-nums transition-all",
                    !inMonth && "text-muted-foreground/60",
                    inMonth && !isToday && "text-foreground hover:bg-muted",
                    isToday &&
                      "bg-primary text-primary-foreground shadow-md shadow-primary/30",
                  )}
                >
                  {day.getDate()}
                </button>
                {dayEvents.length > 0 ? (
                  <span className="text-[0.55rem] font-semibold uppercase tracking-wider text-muted-foreground tabular-nums">
                    {dayEvents.length}
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col gap-1">
                {visible.map((event) => {
                  const meta = STATUS_META[event.status];
                  const isSelected = selectedId === event.id;
                  return (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => onSelectEvent(event)}
                      className={cn(
                        "group/event flex items-center gap-1.5 overflow-hidden rounded-md px-1.5 py-1 text-left ring-1 transition-all",
                        meta.card,
                        isSelected && "ring-2",
                      )}
                    >
                      <span className={cn("size-1.5 shrink-0 rounded-full", meta.bar)} />
                      <span className="shrink-0 text-[0.55rem] font-semibold tabular-nums text-foreground/70">
                        {formatTime(event.scheduledAt)}
                      </span>
                      <span className="truncate text-[0.625rem] font-medium text-foreground">
                        {resolvePatient ? resolvePatient(event) : event.patientId ?? "Unassigned"}
                      </span>
                    </button>
                  );
                })}
                {remaining > 0 ? (
                  <button
                    type="button"
                    onClick={() => onSelectDay?.(day)}
                    className="self-start rounded-md px-1.5 py-0.5 text-[0.55rem] font-semibold uppercase tracking-wider text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    +{remaining} more
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between border-t border-border/60 bg-card/90 px-4 py-2 text-[0.625rem] uppercase tracking-wider text-muted-foreground">
        <span>
          {anchor.toLocaleDateString([], { month: "long", year: "numeric" })}
        </span>
        <span className="tabular-nums">
          {events.length} total appointment{events.length === 1 ? "" : "s"}
        </span>
      </div>
    </div>
  );
}
