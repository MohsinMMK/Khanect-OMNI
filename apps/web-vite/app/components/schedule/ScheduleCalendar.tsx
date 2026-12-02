import * as React from "react";
import { ClientOnly } from "@tanstack/react-router";
import { Skeleton } from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";
import { useTheme } from "@/lib/theme/theme-provider";
import { WEEK_STARTS_ON } from "./schedule-utils";
import { Kloq, type CalEvent, type EventPanelProps, type KloqView, type TimelineWindowConfig } from "../kloq";

/**
 * The one door to kloq (vendored in components/kloq, MIT). kloq has no viewer mode, so this wrapper
 * owns every viewer rule (plan, Stage 6):
 * - controlled events, always an array, every one `readOnly`, and no change callbacks;
 * - no storage, design mode, ⌘K, create key or shortcuts sheet; IST and en-IN;
 * - kloq's editor panel is replaced by a hand-off to `onOpenItem`, from every view;
 * - capture-phase guards stop drag-create, quick-create, the context menu and the edit and copy
 *   keys (⌘C would put patient details on the clipboard);
 * - client-only, because kloq lays out from the browser's measurements.
 */

export type ScheduleCalendarView = "day" | "week" | "month" | "timeline";

export interface ScheduleCalendarItem {
  id: string;
  title: string;
  /** ISO 8601 / RFC 3339 instants with an offset. */
  start: string;
  end: string;
  /** Red marks what is red elsewhere in the app (a cancelled appointment); nothing else is coloured. */
  red?: boolean;
  /** Timeline row, matched against `lanes[].id`. */
  laneId?: string;
}

export interface ScheduleCalendarLane {
  id: string;
  label: string;
  sublabel?: string;
}

export interface ScheduleCalendarProps {
  items: readonly ScheduleCalendarItem[];
  view: ScheduleCalendarView;
  date: Date;
  /** Opens the host's own detail sheet for the chosen item. */
  onOpenItem: (id: string) => void;
  /** kloq's own day/week/month keys (d, w, m) and day-header clicks ask for these. */
  onViewChange?: (view: ScheduleCalendarView) => void;
  onDateChange?: (date: Date) => void;
  lanes?: readonly ScheduleCalendarLane[];
  timelineWindow?: TimelineWindowConfig;
  className?: string;
}

type KloqEvent = CalEvent & { resourceId?: string };

/** Map host items onto kloq events. Every one is read-only; only `red` items are coloured red. */
export function toKloqEvents(items: readonly ScheduleCalendarItem[]): KloqEvent[] {
  return items.map((item) => ({
    id: item.id,
    title: item.title,
    start: item.start,
    end: item.end,
    readOnly: true,
    color: item.red ? "rose" : "blue",
    ...(item.laneId ? { resourceId: item.laneId } : {}),
  }));
}

const EMPTY: CalEvent[] = [];
const VIEWS: ReadonlySet<KloqView> = new Set(["day", "week", "month", "timeline"]);
/** kloq keys that create events, open its shortcuts sheet or switch to views this app does not offer. */
const KEYMAP = { create: null, shortcuts: null, "view-3days": null, "view-year": null, "view-agenda": null } as const;

const OpenItemContext = React.createContext<(id: string) => void>(() => {});

/** Replaces kloq's editor panel: hand the chosen event to the host and close kloq's selection. */
function OpenInHostSheet({ event, onClose }: EventPanelProps) {
  const openItem = React.useContext(OpenItemContext);
  const id = event.source.id;
  React.useEffect(() => {
    openItem(id);
    onClose();
    // Re-run only when another event is chosen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return null;
}

/** Module-level so kloq's slot memo keeps its identity. */
const SLOTS = { EventPanel: OpenInHostSheet };

/** Empty grid surfaces, where pointer-down would start a drag-create. */
const GRID = '[data-cal-canvas], [data-cal-lane], [data-slot="timeline-canvas"]';
/** What a pointer may still reach on the grid. */
const INTERACTIVE = '[data-cal-event], [data-cal-more], button, a, [role="button"], [role="menuitem"]';
const EDIT_KEYS = new Set(["c", "x", "v", "d", "z", "y"]);

function onGridPointer(event: React.SyntheticEvent) {
  const target = event.target as Element;
  if (target.closest(INTERACTIVE)) return;
  if (target.closest(GRID)) event.stopPropagation();
}

function onGridDoubleClick(event: React.SyntheticEvent) {
  const target = event.target as Element;
  if (target.closest(GRID) && !target.closest("[data-cal-event]")) event.stopPropagation();
}

function onContextMenu(event: React.SyntheticEvent) {
  event.preventDefault();
  event.stopPropagation();
}

function isEditKey(event: KeyboardEvent) {
  const key = event.key.toLowerCase();
  const editChord = (event.metaKey || event.ctrlKey) && EDIT_KEYS.has(key);
  const removal = event.key === "Delete" || event.key === "Backspace";
  const altMove = event.altKey && event.key.startsWith("Arrow");
  const designMode = event.altKey && event.code === "KeyD";
  return editChord || removal || altMove || designMode;
}

/**
 * kloq's key layers listen on `document` and also act when focus has fallen back to <body> after a
 * press inside the calendar (lib/keyboard-scope.ts). A `window` capture listener runs before all of
 * them, so the edit and copy keys are stopped with the same scope rule.
 */
function useEditKeyGuard(rootRef: React.RefObject<HTMLDivElement | null>) {
  React.useEffect(() => {
    let lastPressInside = false;
    const onPointerDown = (event: PointerEvent) => {
      lastPressInside = Boolean(rootRef.current?.contains(event.target as Node));
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const root = rootRef.current;
      if (!root || !isEditKey(event)) return;
      const active = document.activeElement;
      const scoped =
        root.contains(event.target as Node) ||
        (active !== null && root.contains(active)) ||
        ((active === null || active === document.body) && lastPressInside);
      if (!scoped) return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [rootRef]);
}

export function ScheduleCalendar({
  items,
  view,
  date,
  onOpenItem,
  onViewChange,
  onDateChange,
  lanes,
  timelineWindow,
  className,
}: ScheduleCalendarProps) {
  const { isDark } = useTheme();
  const rootRef = React.useRef<HTMLDivElement>(null);
  useEditKeyGuard(rootRef);
  const events = React.useMemo(() => toKloqEvents(items), [items]);
  const handleViewChange = React.useCallback(
    (next: KloqView) => {
      if (VIEWS.has(next)) onViewChange?.(next as ScheduleCalendarView);
    },
    [onViewChange],
  );

  return (
    <div
      ref={rootRef}
      data-slot="schedule-calendar"
      className={cn("h-full min-h-0", className)}
      onPointerDownCapture={onGridPointer}
      onDoubleClickCapture={onGridDoubleClick}
      onContextMenuCapture={onContextMenu}
    >
      <ClientOnly fallback={<Skeleton className="h-full min-h-96 w-full" />}>
        <OpenItemContext.Provider value={onOpenItem}>
          <Kloq
            events={events}
            defaultEvents={EMPTY}
            storage={false}
            designMode={false}
            commandPalette={false}
            keymap={KEYMAP}
            displayTimeZone="Asia/Kolkata"
            locale="en-IN"
            scheme={isDark ? "dark" : "light"}
            view={view}
            onViewChange={handleViewChange}
            weekStartsOn={WEEK_STARTS_ON}
            date={date}
            onDateChange={onDateChange}
            components={SLOTS}
            lanes={lanes}
            timelineWindow={timelineWindow}
          />
        </OpenItemContext.Provider>
      </ClientOnly>
    </div>
  );
}
