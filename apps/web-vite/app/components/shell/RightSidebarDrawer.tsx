import {
  Activity,
  Suspense,
  createContext,
  lazy,
  useContext,
  useState,
  useMemo,
  type ReactNode,
} from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { scheduleWindowQueryOptions, type ScheduleEvent } from "@khanect/data-layer";
import { CalendarDaysIcon } from "lucide-react";
import {
  Badge,
  cn,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Skeleton,
  ToggleGroup,
  ToggleGroupItem,
} from "@khanect/ui";
import { Calendar } from "@khanect/ui";
import { Card, CardPanel, CardHeader, CardTitle } from "@khanect/ui";
import { ScrollArea } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { format } from "date-fns";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import { AIChatPanel } from "../ai";
import {
  STATUS_META,
  dayKeyOf,
  eventsForDay,
  formatIstTime,
  istDayKey,
  istToday,
  scheduleItems,
  scheduleWindow,
} from "../schedule/schedule-utils";

/**
 * The sidebar is part of the app shell, so the kloq-backed calendar (~147 KB gzipped) loads only
 * when the Time view is first shown, never with the shell bundle.
 */
const ScheduleCalendar = lazy(() =>
  import("../schedule/ScheduleCalendar").then((m) => ({ default: m.ScheduleCalendar })),
);

// Module-level singleton runtime for the sidebar — reuses the same transport as the rest of the app.
const sidebarRuntime = createWebRuntime();

export type RightSidebarPanel = "calendar" | "assistant";

interface RightSidebarDrawerState {
  isOpen: boolean;
  panel: RightSidebarPanel;
}

interface RightSidebarDrawerContextValue {
  state: RightSidebarDrawerState;
  openCalendar: () => void;
  openAssistant: () => void;
  toggleCalendar: () => void;
  toggleAssistant: () => void;
  closeDrawer: () => void;
}

const RightSidebarDrawerContext = createContext<RightSidebarDrawerContextValue | null>(null);

export function RightSidebarDrawerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RightSidebarDrawerState>({
    isOpen: false,
    panel: "calendar",
  });

  const openCalendar = () => {
    setState({ isOpen: true, panel: "calendar" });
  };

  const openAssistant = () => {
    setState({ isOpen: true, panel: "assistant" });
  };

  const togglePanel = (panel: RightSidebarPanel) => () =>
    setState((s) => ({ ...s, isOpen: !s.isOpen || s.panel !== panel, panel }));
  const toggleCalendar = togglePanel("calendar");
  const toggleAssistant = togglePanel("assistant");

  const closeDrawer = () => {
    setState((current) => ({ ...current, isOpen: false }));
  };

  return (
    <RightSidebarDrawerContext.Provider
      value={{
        state,
        openCalendar,
        openAssistant,
        toggleCalendar,
        toggleAssistant,
        closeDrawer,
      }}
    >
      {children}
    </RightSidebarDrawerContext.Provider>
  );
}

export function useRightSidebarDrawer() {
  const context = useContext(RightSidebarDrawerContext);
  if (!context) {
    throw new Error("useRightSidebarDrawer must be used within RightSidebarDrawerProvider");
  }
  return context;
}

export function RightSidebarDrawer() {
  const { state, closeDrawer } = useRightSidebarDrawer();

  return (
    <>
      {/* Layout gap for the open drawer panel — mirrors left sidebar gap+fixed pattern */}
      {state.isOpen && <div className="w-[480px] mr-2 shrink-0" aria-hidden="true" />}

      {/*
        Tool panel floats over the inset canvas as a coss Card (border, card fill, radius and
        shadow come from coss); this file adds positioning and the open/close transition only.
      */}
      <Card
        data-slot="right-sidebar-panel"
        className={cn(
          "fixed top-[calc(var(--header-height)+0.5rem)] bottom-4 right-4 z-40",
          "w-[480px] overflow-hidden",
          "transition-[opacity,transform,visibility] duration-200 ease-out will-change-transform",
          state.isOpen
            ? "visible translate-x-0 opacity-100"
            : "invisible translate-x-2 opacity-0",
        )}
      >
        <div className="h-full w-full p-0">
          <Activity mode={state.panel === "calendar" ? "visible" : "hidden"}>
            {/* The shell renders this on every admin/provider page: fetch only while it is shown. */}
            <CalendarPanel active={state.isOpen && state.panel === "calendar"} />
          </Activity>
          <Activity mode={state.panel === "assistant" ? "visible" : "hidden"}>
            <AIChatPanel compact onClose={closeDrawer} />
          </Activity>
        </div>
      </Card>
    </>
  );
}

/** The IST days that hold an event, matched against the date picker's days (anchors). */
function useEventDateKeys(monthData: { events: Array<{ scheduledAt: string }> } | undefined) {
  return useMemo<Set<string>>(
    () => new Set((monthData?.events ?? []).map((event) => istDayKey(new Date(event.scheduledAt)))),
    [monthData],
  );
}

/**
 * Event-day marker: a dot in the day button's top-end corner (the day cell's child).
 * The coss Calendar already draws its "today" dot under the day number via `*:after`,
 * so the event marker uses `*:before` on a different edge to stay distinguishable.
 */
const HAS_EVENTS_DAY_CLASS =
  "*:before:pointer-events-none *:before:absolute *:before:top-1 *:before:end-1 *:before:size-1 *:before:rounded-full *:before:bg-primary [&[data-selected]>*]:before:bg-primary-foreground";

type CalendarDrawerView = "agenda" | "time";

/** The 1st of an anchor's month: the month the date picker shows. */
function firstOfMonth(anchor: Date): Date {
  return new Date(anchor.getFullYear(), anchor.getMonth(), 1);
}

interface CalendarPanelProps {
  /** True while the panel is on screen. Its queries run only then. */
  active: boolean;
}

/**
 * Dates here follow schedule-utils: the picker's days are anchors for IST days, "today" is the IST
 * date, and events land on (and deep-link to) their IST day.
 */
function CalendarPanel({ active }: CalendarPanelProps) {
  const navigate = useNavigate();
  const [today] = useState(istToday);
  const [date, setDate] = useState<Date | undefined>(today);
  // The month the picker shows. Paging months moves it without changing the selected day, and the
  // event dots follow it, so every month paged to shows its own events.
  const [month, setMonth] = useState<Date>(() => firstOfMonth(today));
  const [view, setView] = useState<CalendarDrawerView>("agenda");

  const anchor = date ?? today;
  const selectedDateKey = dayKeyOf(anchor);

  const selectDate = (next: Date | undefined) => {
    setDate(next);
    if (next) setMonth(firstOfMonth(next));
  };

  const openScheduleEvent = (event: ScheduleEvent) => {
    navigate({
      to: "/schedule",
      search: {
        date: istDayKey(new Date(event.scheduledAt)),
        view: "day",
        eventId: event.id,
      } as never,
    });
  };

  const { data: dayData, isLoading: dayLoading } = useQuery({
    ...scheduleWindowQueryOptions(sidebarRuntime, {
      ...scheduleWindow("day", anchor),
      sortBy: "scheduledAt",
      sortDirection: "asc",
      limit: 200,
      offset: 0,
    }),
    enabled: active,
  });

  const { data: monthData } = useQuery({
    // Six weeks from the Sunday on or before the visible month's 1st: every day the picker shows.
    ...scheduleWindowQueryOptions(sidebarRuntime, {
      ...scheduleWindow("month", month),
      sortBy: "scheduledAt",
      sortDirection: "asc",
      limit: 500,
      offset: 0,
    }),
    enabled: active,
  });

  const eventDateKeys = useEventDateKeys(monthData);
  const dayEvents = useMemo(() => eventsForDay(dayData?.events ?? [], anchor), [dayData, anchor]);

  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <Card className="shrink-0 shadow-xs">
        <CardHeader className="px-4 pb-0">
          <CardTitle className="flex items-center justify-between gap-3 text-sm">
            <span className="font-semibold">{format(month, "MMMM yyyy")}</span>
            <Badge variant="secondary" className="shrink-0 tabular-nums">
              {dayEvents.length} {dayEvents.length === 1 ? "event" : "events"}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardPanel className="px-4">
          <Calendar
            mode="single"
            captionLayout="label"
            selected={date}
            onSelect={selectDate}
            month={month}
            onMonthChange={setMonth}
            today={today}
            className="w-full bg-transparent p-0 [--cell-size:2.65rem]"
            classNames={{
              today: "text-foreground data-[selected=true]:bg-transparent",
            }}
            modifiers={{ hasEvents: (day: Date) => eventDateKeys.has(dayKeyOf(day)) }}
            modifiersClassNames={{ hasEvents: HAS_EVENTS_DAY_CLASS }}
          />
        </CardPanel>
      </Card>

      <Card className="flex min-h-0 flex-1 flex-col gap-3 border-0 bg-transparent py-4 shadow-none ring-0">
        <CardHeader className="px-4 pb-0">
          <CardTitle className="flex items-center justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">{format(anchor, "EEEE, MMMM d")}</span>
            <ToggleGroup
              value={[view]}
              onValueChange={(value) => {
                // Single-select group: re-pressing the active item yields [] — keep the current view.
                const next = value[0];
                if (next === "agenda" || next === "time") setView(next);
              }}
              variant="outline"
              size="sm"
              className="shrink-0"
              aria-label="Calendar drawer view"
            >
              <ToggleGroupItem value="agenda">Agenda</ToggleGroupItem>
              <ToggleGroupItem value="time">Time</ToggleGroupItem>
            </ToggleGroup>
          </CardTitle>
        </CardHeader>
        <CardPanel className="min-h-0 flex-1 px-4">
          {view === "agenda" ? (
            <ScheduleAgenda
              events={dayEvents}
              isLoading={dayLoading}
              dateKey={selectedDateKey}
              onSelectEvent={openScheduleEvent}
            />
          ) : (
            <ScheduleDayCalendar
              events={dayEvents}
              isLoading={dayLoading}
              selectedDate={anchor}
              onSelectEvent={openScheduleEvent}
            />
          )}
        </CardPanel>
      </Card>
    </div>
  );
}

interface SchedulePreviewProps {
  events: ReadonlyArray<ScheduleEvent>;
  isLoading: boolean;
  onSelectEvent: (event: ScheduleEvent) => void;
}

interface ScheduleAgendaProps extends SchedulePreviewProps {
  dateKey: string;
}

/** The one label for an event, shared by the agenda rows and the calendar items. */
function eventTitle(event: ScheduleEvent): string {
  return event.patientId ? `Patient ${event.patientId.slice(0, 8)}` : "Unassigned";
}

function ScheduleAgenda({ events, isLoading, dateKey, onSelectEvent }: ScheduleAgendaProps) {
  if (isLoading) {
    return <SchedulePreviewSkeleton />;
  }

  if (events.length === 0) {
    return <ScheduleEmptyState label={dateKey} />;
  }

  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col gap-2 pr-2">
        {events.map((event) => {
          const meta = STATUS_META[event.status];
          return (
            <Button
              key={event.id}
              type="button"
              variant="outline"
              className="h-auto w-full flex-col items-stretch justify-start gap-1 px-3 py-3 text-left sm:h-auto"
              onClick={() => onSelectEvent(event)}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="truncate font-heading text-sm font-semibold">
                  {eventTitle(event)}
                </span>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                  {formatIstTime(new Date(event.scheduledAt))}
                </span>
              </span>
              <span className="truncate text-xs font-normal text-muted-foreground">
                {event.reason ?? "No reason recorded"}
              </span>
              <span className="flex items-center justify-between gap-2">
                <Badge variant={meta.badge}>{meta.label}</Badge>
                <span className="text-xs font-normal text-muted-foreground">
                  {event.durationMinutes} min
                </span>
              </span>
            </Button>
          );
        })}
      </div>
    </ScrollArea>
  );
}

/**
 * The selected day on the shared, read-only ScheduleCalendar (kloq). The calendar needs a definite
 * height, so it fills an absolutely positioned box inside a container with a minimum height.
 */
function ScheduleDayCalendar({
  events,
  isLoading,
  selectedDate,
  onSelectEvent,
}: SchedulePreviewProps & { selectedDate: Date }) {
  const items = useMemo(() => scheduleItems(events, eventTitle), [events]);

  if (isLoading) {
    return <SchedulePreviewSkeleton />;
  }

  // kloq hands back only an id: open it only if it is one of the day's loaded events.
  const openItem = (id: string) => {
    const event = events.find((candidate) => candidate.id === id);
    if (event) onSelectEvent(event);
  };

  return (
    <div className="relative h-full min-h-72">
      <div className="absolute inset-0">
        <Suspense fallback={<Skeleton className="h-full w-full" />}>
          <ScheduleCalendar
            view="day"
            date={selectedDate}
            items={items}
            onOpenItem={openItem}
            className="h-full"
          />
        </Suspense>
      </div>
    </div>
  );
}

function SchedulePreviewSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-16" />
      ))}
    </div>
  );
}

function ScheduleEmptyState({ label }: { label: string }) {
  return (
    <Empty className="h-full min-h-60 rounded-xl border border-dashed p-6">
      <EmptyMedia variant="icon">
        <CalendarDaysIcon />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle>No appointments</EmptyTitle>
        <EmptyDescription>No scheduled appointments for {label}.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
