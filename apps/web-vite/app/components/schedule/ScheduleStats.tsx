import * as React from "react";
import type { ScheduleEvent, ScheduleEventStatus } from "@khanect/data-layer";
import { StatCard, StatCardGrid } from "../shell/page-kit";

interface ScheduleStatsProps {
  events: ReadonlyArray<ScheduleEvent>;
  className?: string;
}

/** The window's headline counts on the page-kit stat cards. */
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

  const totalMinutes = events.reduce((acc, event) => acc + event.durationMinutes, 0);
  const totalHours = Math.round((totalMinutes / 60) * 10) / 10;

  const tiles = [
    {
      title: "Total in window",
      value: events.length,
      helper: `${totalHours} clinical hour${totalHours === 1 ? "" : "s"} booked`,
    },
    {
      title: "Confirmed & checked-in",
      value: counts.confirmed + counts.completed,
      helper: `${counts.confirmed} confirmed · ${counts.completed} completed`,
    },
    {
      title: "Awaiting confirmation",
      value: counts.scheduled,
      helper: counts.scheduled
        ? "Send a reminder via the inbox"
        : "All clear — no pending confirmations",
    },
    {
      title: "No-shows & cancellations",
      value: counts.no_show + counts.cancelled,
      helper: `${counts.cancelled} cancelled · ${counts.no_show} no-show`,
    },
  ];

  return (
    <StatCardGrid role="region" aria-label="Schedule statistics" className={className}>
      {tiles.map((tile) => (
        <StatCard
          key={tile.title}
          title={tile.title}
          value={tile.value.toLocaleString()}
          trendTone="neutral"
          footerPrimary={tile.helper}
        />
      ))}
    </StatCardGrid>
  );
}
