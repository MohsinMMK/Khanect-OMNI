import * as React from "react";
import type { ScheduleEvent, ScheduleEventStatus } from "@khanect/data-layer";
import { cn } from "@khanect/ui";
import {
  CalendarDots,
  CheckCircle,
  Clock,
  WarningCircle,
  XCircle,
  type PhosphorCompatibilityIcon,
} from "../icons/phosphor";

interface ScheduleStatsProps {
  events: ReadonlyArray<ScheduleEvent>;
  /** When provided, the "today" stat compares to this date instead of today. */
  anchor?: Date;
  className?: string;
}

interface StatTile {
  label: string;
  value: number;
  helper: string;
  iconClass: string;
  Icon: PhosphorCompatibilityIcon;
  trend?: number[];
}

function buildSparkline(values: number[]): string {
  if (values.length < 2) return "";
  const max = Math.max(...values, 1);
  const step = 100 / (values.length - 1);
  return values
    .map((value, index) => {
      const x = index * step;
      const y = 32 - (value / max) * 28 - 2;
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export function ScheduleStats({ events, className }: ScheduleStatsProps) {
  const counts = React.useMemo(() => {
    const result: Record<ScheduleEventStatus, number> = {
      scheduled: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
      no_show: 0,
    };
    for (const event of events) {
      result[event.status] = (result[event.status] ?? 0) + 1;
    }
    return result;
  }, [events]);

  const totalSlots = events.reduce((acc, event) => acc + event.durationMinutes, 0);
  const totalHours = Math.round((totalSlots / 60) * 10) / 10;
  const checkedIn = counts.confirmed + counts.completed;

  // Lightweight per-hour bucket sparkline used for visual rhythm. Empty events render an idle pulse.
  const sparkBuckets = React.useMemo(() => {
    const buckets: number[] = Array.from({ length: 12 }, () => 0);
    if (events.length === 0) return buckets;
    for (const event of events) {
      const date = new Date(event.scheduledAt);
      const hour = date.getHours();
      // 7am .. 6pm => indices 0..11
      const idx = Math.min(11, Math.max(0, hour - 7));
      buckets[idx] += 1;
    }
    return buckets;
  }, [events]);

  const tiles: StatTile[] = [
    {
      label: "Total in window",
      value: events.length,
      helper: `${totalHours} clinical hour${totalHours === 1 ? "" : "s"} booked`,
      iconClass: "bg-primary/12 text-primary ring-1 ring-primary/25",
      Icon: CalendarDots,
      trend: sparkBuckets,
    },
    {
      label: "Confirmed & checked-in",
      value: checkedIn,
      helper: `${counts.confirmed} confirmed · ${counts.completed} completed`,
      iconClass: "bg-success/15 text-success ring-1 ring-success/25",
      Icon: CheckCircle,
    },
    {
      label: "Awaiting confirmation",
      value: counts.scheduled,
      helper: counts.scheduled
        ? "Send a reminder via the inbox"
        : "All clear — no pending confirmations",
      iconClass: "bg-info/15 text-info ring-1 ring-info/25",
      Icon: Clock,
    },
    {
      label: "No-shows & cancellations",
      value: counts.no_show + counts.cancelled,
      helper: `${counts.cancelled} cancelled · ${counts.no_show} no-show`,
      iconClass:
        counts.no_show + counts.cancelled > 0
          ? "bg-warning/15 text-warning ring-1 ring-warning/25"
          : "bg-muted text-muted-foreground ring-1 ring-border/60",
      Icon: counts.no_show + counts.cancelled > 0 ? WarningCircle : XCircle,
    },
  ];

  return (
    <section
      aria-label="Schedule statistics"
      className={cn("grid gap-3 sm:grid-cols-2 xl:grid-cols-4", className)}
    >
      {tiles.map((tile) => {
        const path = tile.trend ? buildSparkline(tile.trend) : "";
        return (
          <article
            key={tile.label}
            className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-border hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {tile.label}
                </p>
                <p className="font-heading text-3xl font-semibold tabular-nums tracking-tight text-foreground">
                  {tile.value.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">{tile.helper}</p>
              </div>
              <span
                className={cn(
                  "inline-flex size-9 shrink-0 items-center justify-center rounded-xl",
                  tile.iconClass,
                )}
              >
                <tile.Icon size={18} weight="duotone" />
              </span>
            </div>

            {path ? (
              <svg
                aria-hidden
                viewBox="0 0 100 32"
                preserveAspectRatio="none"
                className="mt-3 h-8 w-full text-primary/60"
              >
                <defs>
                  <linearGradient id="schedule-spark" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="currentColor" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d={`${path} L100,32 L0,32 Z`}
                  fill="url(#schedule-spark)"
                  stroke="none"
                />
                <path d={path} fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            ) : (
              <div className="mt-3 flex h-8 items-end gap-[3px]">
                {Array.from({ length: 12 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="flex-1 rounded-sm bg-muted-foreground/15"
                    style={{ height: `${20 + ((idx * 13) % 60)}%` }}
                  />
                ))}
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}
