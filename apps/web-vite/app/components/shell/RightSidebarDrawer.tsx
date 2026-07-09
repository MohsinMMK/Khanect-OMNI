import {
  Activity,
  createContext,
  useContext,
  useState,
  useMemo,
  type ReactNode,
} from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { scheduleWindowQueryOptions, type ScheduleEvent } from "@khanect/data-layer";
import { CalendarDots } from "@/components/icons/hugeicons";
import {
  Badge,
  CalendarDayButton,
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
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { ScrollArea } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { format } from "date-fns";
import { DayButton } from "react-day-picker";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import { AIChatPanel } from "../ai";
import {
  DAY_HOURS,
  DAY_START_HOUR,
  STATUS_META,
  endOfDay,
  endOfMonth,
  eventsForDay,
  formatHourLabel,
  formatTime,
  isSameDay,
  layoutDayEvents,
  startOfDay,
  startOfMonth,
  startOfWeek,
  endOfWeek,
} from "../schedule/schedule-utils";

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
        Tool panel sits on the inset canvas (bg-background), not the outer sidebar chrome.
        Using bg-sidebar here made a second "sidebar-colored" island inside pure white content.
        Official surface language: same as SidebarInset — background + soft shadow + 2xl radius.
      */}
      <div
        className={cn(
          "fixed top-[calc(var(--header-height)+0.5rem)] bottom-4 right-4 z-40",
          "w-[480px] overflow-hidden rounded-2xl border bg-background shadow-sm",
          "transition-[opacity,transform,visibility] duration-200 ease-out will-change-transform",
          state.isOpen
            ? "right-4 visible opacity-100 translate-x-0"
            : "right-4 invisible opacity-0 translate-x-2",
        )}
      >
        <div className="h-full w-full p-0">
          <Activity mode={state.panel === "calendar" ? "visible" : "hidden"}>
            <CalendarPanel />
          </Activity>
          <Activity mode={state.panel === "assistant" ? "visible" : "hidden"}>
            <AIChatPanel compact onClose={closeDrawer} />
          </Activity>
        </div>
      </div>
    </>
  );
}

function useEventCountByDate(monthData: { events: Array<{ scheduledAt: string }> } | undefined) {
  return useMemo<Map<string, number>>(() => {
    const map = new Map<string, number>();
    for (const event of monthData?.events ?? []) {
      const key = format(new Date(event.scheduledAt), "yyyy-MM-dd");
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [monthData]);
}

interface CalendarDayButtonWrapperProps {
  eventCountByDate: Map<string, number>;
  props: React.ComponentProps<typeof DayButton>;
}

function CalendarDayButtonWrapper({ eventCountByDate, props }: CalendarDayButtonWrapperProps) {
  const dateKey = format(props.day.date, "yyyy-MM-dd");
  const count = eventCountByDate.get(dateKey) ?? 0;
  return (
    <CalendarDayButton {...props}>
      {props.children}
      {count > 0 && (
        <span className="pointer-events-none absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-primary" />
      )}
    </CalendarDayButton>
  );
}

type CalendarDrawerView = "agenda" | "time";

function CalendarPanel() {
  const navigate = useNavigate();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [view, setView] = useState<CalendarDrawerView>("agenda");

  const anchor = date ?? new Date();
  const selectedDateKey = format(anchor, "yyyy-MM-dd");

  const openScheduleEvent = (event: ScheduleEvent) => {
    navigate({
      to: "/schedule",
      search: {
        date: format(new Date(event.scheduledAt), "yyyy-MM-dd"),
        view: "day",
        eventId: event.id,
      } as never,
    });
  };

  const { data: dayData, isLoading: dayLoading } = useQuery(
    scheduleWindowQueryOptions(sidebarRuntime, {
      from: startOfDay(anchor).toISOString(),
      to: endOfDay(anchor).toISOString(),
      sortBy: "scheduledAt",
      sortDirection: "asc",
      limit: 200,
      offset: 0,
    }),
  );

  const { data: monthData } = useQuery(
    scheduleWindowQueryOptions(sidebarRuntime, {
      from: startOfWeek(startOfMonth(anchor)).toISOString(),
      to: endOfWeek(endOfMonth(anchor)).toISOString(),
      sortBy: "scheduledAt",
      sortDirection: "asc",
      limit: 500,
      offset: 0,
    }),
  );

  const eventCountByDate = useEventCountByDate(monthData);
  const dayEvents = useMemo(() => eventsForDay(dayData?.events ?? [], anchor), [dayData, anchor]);

  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <Card size="sm" className="shrink-0 shadow-xs">
        <CardHeader className="px-4 pb-0">
          <CardTitle className="flex items-center justify-between gap-3 text-sm">
            <span className="font-semibold">{format(anchor, "MMMM yyyy")}</span>
            <Badge variant="secondary" className="shrink-0 tabular-nums">
              {dayEvents.length} {dayEvents.length === 1 ? "event" : "events"}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4">
          <Calendar
            mode="single"
            captionLayout="label"
            selected={date}
            onSelect={setDate}
            className="w-full bg-transparent p-0 [--cell-size:2.65rem]"
            classNames={{
              today: "text-foreground data-[selected=true]:bg-transparent",
            }}
            components={{
              DayButton: (props) => (
                <CalendarDayButtonWrapper eventCountByDate={eventCountByDate} props={props} />
              ),
            }}
          />
        </CardContent>
      </Card>

      <Card className="flex min-h-0 flex-1 flex-col gap-3 border-0 bg-transparent py-4 shadow-none ring-0">
        <CardHeader className="px-4 pb-0">
          <CardTitle className="flex items-center justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">{format(anchor, "EEEE, MMMM d")}</span>
            <ToggleGroup
              value={[view]}
              onValueChange={(value) => {
                const next = Array.isArray(value) ? value.at(-1) : value;
                if (next === "agenda" || next === "time") setView(next);
              }}
              variant="outline"
              size="sm"
              spacing={1}
              className="shrink-0"
              aria-label="Calendar drawer view"
            >
              <ToggleGroupItem value="agenda">Agenda</ToggleGroupItem>
              <ToggleGroupItem value="time">Time</ToggleGroupItem>
            </ToggleGroup>
          </CardTitle>
        </CardHeader>
        <CardContent className="min-h-0 flex-1 px-4">
          {view === "agenda" ? (
            <ScheduleAgenda
              events={dayEvents}
              isLoading={dayLoading}
              dateKey={selectedDateKey}
              onSelectEvent={openScheduleEvent}
            />
          ) : (
            <ScheduleMiniTimeGrid
              events={dayEvents}
              isLoading={dayLoading}
              selectedDate={anchor}
              onSelectEvent={openScheduleEvent}
            />
          )}
        </CardContent>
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
              variant="ghost"
              className={cn(
                "h-auto w-full justify-start rounded-3xl px-3 py-3 text-left ring-1",
                meta.card,
              )}
              onClick={() => onSelectEvent(event)}
            >
              <div className="flex w-full min-w-0 items-start gap-3">
                <span className={cn("mt-1 size-2 shrink-0 rounded-full", meta.bar)} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-heading text-sm font-semibold">
                      {event.patientId ? `Patient ${event.patientId.slice(0, 8)}` : "Unassigned"}
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {formatTime(event.scheduledAt)}
                    </span>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {event.reason ?? "No reason recorded"}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <Badge className={cn("shrink-0", meta.badge)}>{meta.label}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {event.durationMinutes} min
                    </span>
                  </div>
                </div>
              </div>
            </Button>
          );
        })}
      </div>
    </ScrollArea>
  );
}

const DRAWER_HOUR_HEIGHT = 44;
const DRAWER_HOURS = Array.from({ length: DAY_HOURS + 1 }, (_, i) => DAY_START_HOUR + i);

function ScheduleMiniTimeGrid({
  events,
  isLoading,
  selectedDate,
  onSelectEvent,
}: SchedulePreviewProps & { selectedDate: Date }) {
  if (isLoading) {
    return <SchedulePreviewSkeleton />;
  }

  if (events.length === 0) {
    return <ScheduleEmptyState label={format(selectedDate, "yyyy-MM-dd")} />;
  }

  const positioned = layoutDayEvents(events, {
    hourHeight: DRAWER_HOUR_HEIGHT,
    startHour: DAY_START_HOUR,
  });
  const today = new Date();
  const showToday = isSameDay(selectedDate, today);

  return (
    <ScrollArea className="h-full">
      <div
        className="relative grid rounded-3xl bg-transparent"
        style={{
          gridTemplateColumns: "3.25rem 1fr",
          height: `${DRAWER_HOUR_HEIGHT * DAY_HOURS}px`,
        }}
      >
        <div className="relative border-r bg-muted/20">
          {DRAWER_HOURS.slice(0, -1).map((hour, idx) => (
            <div
              key={hour}
              className="absolute right-2 text-[0.625rem] font-semibold text-muted-foreground"
              style={{ top: `${idx * DRAWER_HOUR_HEIGHT - 6}px` }}
            >
              {formatHourLabel(hour)}
            </div>
          ))}
        </div>

        <div className="relative">
          {DRAWER_HOURS.slice(0, -1).map((hour, idx) => (
            <div
              key={hour}
              className={cn(
                "absolute inset-x-0 border-t border-dashed border-border/40",
                idx % 2 === 0 && "bg-muted/10",
              )}
              style={{ top: `${idx * DRAWER_HOUR_HEIGHT}px`, height: `${DRAWER_HOUR_HEIGHT}px` }}
            />
          ))}

          {showToday ? <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-primary" /> : null}

          <div className="relative h-full">
            {positioned.map((item) => {
              const meta = STATUS_META[item.event.status];
              const widthPercent = 100 / item.columnCount;
              const leftPercent = widthPercent * item.column;
              return (
                <button
                  key={item.event.id}
                  type="button"
                  onClick={() => onSelectEvent(item.event)}
                  className={cn(
                    "absolute z-10 overflow-hidden rounded-2xl px-2 py-1 text-left ring-1 transition-all hover:z-20",
                    meta.card,
                  )}
                  style={{
                    top: `${item.top + 2}px`,
                    height: `${Math.max(item.height - 4, 28)}px`,
                    left: `calc(${leftPercent}% + 0.35rem)`,
                    width: `calc(${widthPercent}% - 0.7rem)`,
                  }}
                >
                  <span className="block truncate text-[0.625rem] font-semibold">
                    {item.event.patientId
                      ? `Patient ${item.event.patientId.slice(0, 6)}`
                      : "Unassigned"}
                  </span>
                  <span className="block truncate text-[0.55rem] text-muted-foreground">
                    {formatTime(item.event.scheduledAt)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}

function SchedulePreviewSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-16 rounded-3xl" />
      ))}
    </div>
  );
}

function ScheduleEmptyState({ label }: { label: string }) {
  return (
    <Empty className="h-full min-h-60 border border-dashed border-border/80 bg-transparent p-6 shadow-none">
      <EmptyMedia variant="icon">
        <CalendarDots />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle>No appointments</EmptyTitle>
        <EmptyDescription>No scheduled appointments for {label}.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
