import * as React from "react";
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
import { CalendarNav } from "../components/schedule/CalendarNav";
import {
  ScheduleCalendar,
  type ScheduleCalendarItem,
  type ScheduleCalendarLane,
  type ScheduleCalendarProps,
} from "../components/schedule/ScheduleCalendar";
import { istDateAt, istDayKey } from "../components/schedule/schedule-utils";

export const Route = createLazyFileRoute("/_authenticated/_provider/ot/schedule")({
  component: OTSchedulePage,
});

type OTStatus = "scheduled" | "in_progress" | "completed";

interface OTSchedule {
  id: string;
  room_name: string;
  /** IST wall-clock times, HH:MM. */
  start_time: string;
  end_time: string;
  status: OTStatus;
}

const STATUS_LABEL: Record<OTStatus, string> = {
  scheduled: "Scheduled",
  in_progress: "In progress",
  completed: "Completed",
};

/** The theatre day the timeline shows, in IST. */
const DAY_START_HOUR = 8;
const DAY_END_HOUR = 20;
const SLOT_MINUTES = 30;

const IST_DAY_TITLE = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

// TODO: wire to server function. Placeholder bookings, the same for every day.
const PLACEHOLDER_SCHEDULES: readonly OTSchedule[] = [
  { id: "1", room_name: "OT-1", start_time: "08:00", end_time: "10:00", status: "scheduled" },
  { id: "2", room_name: "OT-2", start_time: "10:00", end_time: "12:00", status: "in_progress" },
  { id: "3", room_name: "OT-1", start_time: "14:00", end_time: "16:00", status: "scheduled" },
];

function istInstant(dayKey: string, hhmm: string): Date {
  const [hours, minutes] = hhmm.split(":").map(Number);
  return istDateAt(dayKey, hours, minutes);
}

/** One lane per theatre, in name order (OT-1, OT-2, …). */
function theatreLanes(schedules: readonly OTSchedule[]): ScheduleCalendarLane[] {
  const rooms = [...new Set(schedules.map((schedule) => schedule.room_name))];
  rooms.sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  return rooms.map((room) => ({ id: room, label: room }));
}

/** Bookings on the timeline: red only while a theatre is in use, as the badge was before. */
function theatreItems(schedules: readonly OTSchedule[], dayKey: string): ScheduleCalendarItem[] {
  return schedules.map((schedule) => ({
    id: schedule.id,
    title: STATUS_LABEL[schedule.status],
    start: istInstant(dayKey, schedule.start_time).toISOString(),
    end: istInstant(dayKey, schedule.end_time).toISOString(),
    red: schedule.status === "in_progress",
    laneId: schedule.room_name,
  }));
}

function noop() {}

function OTSchedulePage() {
  const [date, setDate] = React.useState(() => new Date());
  const dayKey = istDayKey(date);
  const schedules = PLACEHOLDER_SCHEDULES;

  const lanes = React.useMemo(() => theatreLanes(schedules), [schedules]);
  const items = React.useMemo(() => theatreItems(schedules, dayKey), [schedules, dayKey]);
  const timelineWindow = React.useMemo<NonNullable<ScheduleCalendarProps["timelineWindow"]>>(
    () => ({
      start: istDateAt(dayKey, DAY_START_HOUR),
      end: istDateAt(dayKey, DAY_END_HOUR),
      slotMinutes: SLOT_MINUTES,
    }),
    [dayKey],
  );

  return (
    <PageSurface>
      <PageHeader title="OT Schedule" description="Operating theatre daily schedule" />

      <CalendarNav unit="day" date={date} onDateChange={setDate} title={IST_DAY_TITLE.format(date)} />

      <div className="h-96">
        {/* Bookings have no detail view yet, so choosing one opens nothing. */}
        <ScheduleCalendar
          items={items}
          view="timeline"
          date={date}
          lanes={lanes}
          timelineWindow={timelineWindow}
          onOpenItem={noop}
          onDateChange={setDate}
        />
      </div>
    </PageSurface>
  );
}
