import * as React from "react";
import { cn } from "@khanect/ui";
import {
  DAY_END_HOUR,
  DAY_START_HOUR,
  HOUR_HEIGHT,
  formatTime,
  getCurrentTimeOffset,
} from "./schedule-utils";

interface CurrentTimeIndicatorProps {
  /** When true, the current-time line is shown only if `now` is inside the daily window. */
  visibleHoursOnly?: boolean;
  /** Show a leading time pill on the gutter side. Used in the day view but not the week grid. */
  showLabel?: boolean;
  /** Override the indicator label color/style. */
  className?: string;
}

const TICK_INTERVAL_MS = 60_000;

export function CurrentTimeIndicator({
  visibleHoursOnly = true,
  showLabel = true,
  className,
}: CurrentTimeIndicatorProps) {
  const [now, setNow] = React.useState(() => new Date());

  React.useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), TICK_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, []);

  const currentHour = now.getHours();
  if (visibleHoursOnly && (currentHour < DAY_START_HOUR || currentHour >= DAY_END_HOUR)) {
    return null;
  }

  const top = getCurrentTimeOffset(HOUR_HEIGHT, DAY_START_HOUR);

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-0 z-30 flex items-center",
        className,
      )}
      style={{ top: `${top}px`, transform: "translateY(-50%)" }}
    >
      {showLabel ? (
        <span className="-ml-[3.25rem] mr-2 inline-flex items-center rounded-md bg-destructive px-1.5 py-0.5 text-[0.625rem] font-semibold tabular-nums text-destructive-foreground shadow-lg shadow-destructive/30">
          {formatTime(now)}
        </span>
      ) : null}
      <span className="relative size-2.5 shrink-0 rounded-full bg-destructive shadow-[0_0_0_4px_color-mix(in_oklab,var(--destructive)_18%,transparent)]">
        <span className="absolute inset-0 animate-ping rounded-full bg-destructive/60" />
      </span>
      <span className="h-[1.5px] flex-1 rounded-full bg-gradient-to-r from-destructive via-destructive/60 to-destructive/0" />
    </div>
  );
}
