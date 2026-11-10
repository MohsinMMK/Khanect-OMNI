import { Button, Group, GroupSeparator, cn } from "@khanect/ui";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { type ScheduleViewMode, formatRangeForView, istToday, stepDate } from "./schedule-utils";

interface CalendarNavProps {
  /** What one step moves: a day, a week or a month. Names the buttons ("Previous week"). */
  unit: ScheduleViewMode;
  date: Date;
  onDateChange: (next: Date) => void;
  /** The range shown beside the controls; defaults to the unit's range around `date`. */
  title?: string;
  className?: string;
}

/**
 * Previous / Today / Next and the range title, shared by every schedule surface (kloq has no toolbar).
 * "Today" is today's IST date, as an anchor (see schedule-utils).
 */
export function CalendarNav({ unit, date, onDateChange, title, className }: CalendarNavProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <Group aria-label="Calendar navigation">
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={`Previous ${unit}`}
          onClick={() => onDateChange(stepDate(unit, date, -1))}
        >
          <ChevronLeftIcon />
        </Button>
        <GroupSeparator />
        <Button variant="outline" size="sm" onClick={() => onDateChange(istToday())}>
          Today
        </Button>
        <GroupSeparator />
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={`Next ${unit}`}
          onClick={() => onDateChange(stepDate(unit, date, 1))}
        >
          <ChevronRightIcon />
        </Button>
      </Group>
      <p aria-live="polite" className="font-heading text-lg font-semibold text-foreground">
        {title ?? formatRangeForView(unit, date)}
      </p>
    </div>
  );
}
