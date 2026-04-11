import { createContext, useContext, useState, useRef, useEffect, useMemo, lazy, Suspense, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { scheduleWindowQueryOptions, type ScheduleEvent } from "@khanect/data-layer";
import { Calendar as CalendarIcon, Robot, Bell, Stethoscope, CheckCircle, Users } from "@/components/icons/phosphor";
import { Badge, CalendarDayButton, cn, Skeleton } from "@khanect/ui";
import { Calendar } from "@khanect/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { ScrollArea } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@khanect/ui";
import { format, startOfDay, endOfDay, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from "date-fns";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import type { PersonaType } from "./sidebar-config";

// Lazy load AssistantSidebar to break circular dependency
const AssistantSidebar = lazy(() =>
  import("../ai/AssistantSidebar").then((m) => ({ default: m.AssistantSidebar }))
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

  const toggleCalendar = () => {
    setState((current) => ({
      ...current,
      isOpen: !current.isOpen || current.panel !== "calendar",
      panel: "calendar",
    }));
  };

  const toggleAssistant = () => {
    setState((current) => ({
      ...current,
      isOpen: !current.isOpen || current.panel !== "assistant",
      panel: "assistant",
    }));
  };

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

interface RightSidebarDrawerProps {
  persona: PersonaType;
}

export function RightSidebarDrawer({ persona: _persona }: RightSidebarDrawerProps) {
  const { state, toggleCalendar, toggleAssistant } = useRightSidebarDrawer();
  const isCalendarActive = state.isOpen && state.panel === "calendar";
  const isAssistantActive = state.isOpen && state.panel === "assistant";

  return (
    <>
      {/* Right sidebar trigger buttons */}
      <div
        className={cn(
          "fixed right-0 top-0 bottom-0 z-50",
          "w-12",
          "bg-sidebar",
          "border-l border-border/50",
          "flex flex-col items-center gap-3 pt-4 pb-4",
        )}
      >
        <button
          type="button"
          onClick={toggleAssistant}
          aria-pressed={isAssistantActive}
          className={cn(
            "flex items-center justify-center",
            "h-8 w-8 rounded-md",
            "transition-colors",
            isAssistantActive
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          title={isAssistantActive ? "Close assistant" : "Open assistant"}
        >
          <Robot className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={toggleCalendar}
          aria-pressed={isCalendarActive}
          className={cn(
            "flex items-center justify-center",
            "h-8 w-8 rounded-md",
            "transition-colors",
            isCalendarActive
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          title={isCalendarActive ? "Close calendar" : "Open calendar"}
        >
          <CalendarIcon className="h-4 w-4" />
        </button>

        {/* Spacer to push notification to bottom */}
        <div className="flex-1" />

        {/* Notification bell */}
        <button
          type="button"
          className={cn(
            "relative flex items-center justify-center",
            "h-8 w-8 rounded-md",
            "transition-colors",
            "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          title="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 bg-destructive rounded-full" />
        </button>
      </div>

      {/* Drawer panel — slide-in from right with opacity fade */}
      <div
        className={cn(
          "fixed top-4 bottom-4 z-40",
          "w-[480px] overflow-hidden rounded-xl border bg-background shadow-2xl",
          "transition-[opacity,transform,visibility] duration-200 ease-out will-change-transform",
          state.isOpen
            ? "right-14 visible opacity-100 translate-x-0"
            : "right-12 invisible opacity-0 translate-x-2",
        )}
      >
        <div className="h-full w-full p-0">
          {state.panel === "calendar" && <CalendarPanel />}
          {state.panel === "assistant" && (
              <Suspense fallback={<div className="p-4 text-sm text-muted-foreground">Loading...</div>}>
                <AssistantSidebar />
              </Suspense>
            )}
        </div>
      </div>
    </>
  );
}

// Calendar panel component with timeline
function CalendarPanel() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);

  const anchor = date ?? new Date();

  // Day query — fetches real appointments for the selected date.
  const dayFrom = startOfDay(anchor).toISOString();
  const dayTo = endOfDay(anchor).toISOString();
  const { data: dayData, isLoading: dayLoading } = useQuery(
    scheduleWindowQueryOptions(sidebarRuntime, { from: dayFrom, to: dayTo }),
  );

  // Month query — fetches the full calendar grid window so we can show dot indicators.
  const monthFrom = startOfWeek(startOfMonth(anchor)).toISOString();
  const monthTo = endOfWeek(endOfMonth(anchor)).toISOString();
  const { data: monthData } = useQuery(
    scheduleWindowQueryOptions(sidebarRuntime, { from: monthFrom, to: monthTo }),
  );

  // Set of "yyyy-MM-dd" strings for days that have at least one event.
  const daysWithEvents = useMemo<Set<string>>(() => {
    const set = new Set<string>();
    for (const event of monthData?.events ?? []) {
      set.add(format(new Date(event.scheduledAt), "yyyy-MM-dd"));
    }
    return set;
  }, [monthData]);

  const dayEvents: TimelineEvent[] = useMemo(
    () => (dayData?.events ?? []).map(toTimelineEvent),
    [dayData],
  );

  const handleEventClick = (event: TimelineEvent) => {
    setSelectedEvent(event);
  };

  return (
    <div className="flex flex-col h-full p-4 gap-4">
      {/* Calendar Card - fixed height */}
      <Card className="shrink-0">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between text-sm">
            <span>{date ? format(date, "MMMM yyyy") : "Calendar"}</span>
            {!dayLoading && (
              <Badge
                variant="secondary"
                className="tabular-nums text-[0.625rem] animate-in fade-in duration-150"
              >
                {dayEvents.length} {dayEvents.length === 1 ? "event" : "events"}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-lg w-full [--cell-size:3.5rem]"
            components={{
              DayButton: (props) => {
                const dateKey = format(props.day.date, "yyyy-MM-dd");
                const hasEvent = daysWithEvents.has(dateKey);
                return (
                  <div className="relative flex flex-col items-center">
                    <CalendarDayButton {...props} />
                    {hasEvent && (
                      <span className="pointer-events-none absolute bottom-0.5 inset-x-0 flex justify-center">
                        <span className="size-1 rounded-full bg-primary" />
                      </span>
                    )}
                  </div>
                );
              },
            }}
          />
        </CardContent>
      </Card>

      {/* Timeline Card - flexible height */}
      <Card className="flex-1 min-h-0 flex flex-col">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">
            {date ? format(date, "EEEE, MMMM d") : "Schedule"}
            {selectedEvent && (
              <span className="ml-2 text-xs text-muted-foreground">
                • {selectedEvent.title}
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex-1 min-h-0">
          <DailyTimeline
            selectedDate={date}
            events={dayEvents}
            isLoading={dayLoading}
            onEventClick={handleEventClick}
          />
        </CardContent>
      </Card>
    </div>
  );
}

// Maps a data-layer ScheduleEvent to the local TimelineEvent shape.
function toTimelineEvent(e: ScheduleEvent): TimelineEvent {
  const d = new Date(e.scheduledAt);
  return {
    id: e.id,
    title: e.reason ?? "Appointment",
    startTime: `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`,
    duration: e.durationMinutes,
    type: "appointment",
    status:
      e.status === "completed"
        ? "completed"
        : e.status === "cancelled"
          ? "cancelled"
          : "scheduled",
    description: e.notes,
    patientName: e.patientId ? `Patient ${e.patientId.slice(0, 6)}` : undefined,
  };
}

// Event types and interfaces
interface TimelineEvent {
  id: string;
  title: string;
  startTime: string; // "HH:MM" format
  duration: number;  // in minutes (30, 60, 90, etc.)
  type: "appointment" | "task" | "meeting";
  status: "scheduled" | "in-progress" | "completed" | "cancelled";
  description?: string;
  patientName?: string;
}

interface EventCardProps {
  event: TimelineEvent;
  onClick: (event: TimelineEvent) => void;
  index?: number;
}

function EventCard({ event, onClick, index = 0 }: EventCardProps) {
  return (
    <div
      className="animate-in fade-in-0 slide-in-from-bottom-1 fill-mode-both duration-200"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <TooltipProvider delay={100}>
        <Tooltip>
          <TooltipTrigger>
            <Button
              variant="ghost"
              className={cn(
                "absolute left-0 right-1 rounded-md px-2 py-1 h-auto text-left",
                "flex items-center gap-2 overflow-hidden",
                "border hover:shadow-sm transition-all",
                event.type === "appointment" && "bg-primary/10 text-primary border-primary/20",
                event.type === "task" && "bg-muted text-muted-foreground border-border",
                event.type === "meeting" && "bg-secondary text-secondary-foreground border-border"
              )}
              style={{
                top: "2px",
                bottom: "2px",
              }}
              onClick={() => onClick(event)}
            >
              {event.type === "appointment" && <Stethoscope data-icon="inline-start" />}
              {event.type === "task" && <CheckCircle data-icon="inline-start" />}
              {event.type === "meeting" && <Users data-icon="inline-start" />}
              <div className="flex-1 min-w-0 flex flex-col">
                <span className="text-xs font-medium truncate leading-tight">
                  {event.title}
                </span>
                {event.patientName && (
                  <span className="text-xs opacity-80 truncate leading-tight">
                    {event.patientName}
                  </span>
                )}
              </div>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left" className="max-w-[200px]">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                {event.type === "appointment" && <Stethoscope />}
                {event.type === "task" && <CheckCircle />}
                {event.type === "meeting" && <Users />}
                <span className="font-medium">{event.title}</span>
              </div>
              <div className="text-xs text-muted-foreground">
                {event.startTime} • {event.duration} min
              </div>
              {event.patientName && (
                <div className="text-xs">Patient: {event.patientName}</div>
              )}
              {event.description && (
                <div className="text-xs text-muted-foreground mt-1">
                  {event.description}
                </div>
              )}
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}

// 24-hour daily timeline component
interface TimeSlot {
  hour: number;
  minute: number;
  label: string;
}

interface DailyTimelineProps {
  selectedDate: Date | undefined;
  events?: TimelineEvent[];
  isLoading?: boolean;
  onEventClick?: (event: TimelineEvent) => void;
}

function DailyTimeline({ selectedDate, events = [], isLoading = false, onEventClick }: DailyTimelineProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Generate 48 slots (30-min intervals)
  const timeSlots: TimeSlot[] = useMemo(() =>
    Array.from({ length: 48 }, (_, i) => {
      const hour = Math.floor(i / 2);
      const minute = (i % 2) * 30;
      const period = hour >= 12 ? "PM" : "AM";
      const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
      return {
        hour,
        minute,
        label: minute === 0 ? `${displayHour}:00 ${period}` : "",
      };
    }),
  []);

  // Group events by their start time slot; track flat index for stagger delay.
  const { eventsBySlot, eventIndexMap } = useMemo(() => {
    const map = new Map<number, TimelineEvent[]>();
    const indexMap = new Map<string, number>();
    let globalIdx = 0;
    events.forEach((event) => {
      const [hour, minute] = event.startTime.split(":").map(Number);
      const slotIndex = hour * 2 + Math.floor(minute / 30);
      if (!map.has(slotIndex)) map.set(slotIndex, []);
      map.get(slotIndex)!.push(event);
      indexMap.set(event.id, globalIdx++);
    });
    return { eventsBySlot: map, eventIndexMap: indexMap };
  }, [events]);

  // Calculate current time position
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  const currentTimeSlotIndex = currentHour * 2 + Math.floor(currentMinute / 30);
  const currentTimeOffset = (currentTimeSlotIndex * 48) + (currentMinute % 30) / 30 * 48;

  // Auto-scroll to current time on mount
  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current;
      const scrollTo = Math.max(0, currentTimeOffset - 120);
      scrollContainer.scrollTop = scrollTo;
    }
  }, [selectedDate, currentTimeOffset]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2 p-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-10 w-full rounded-md" />
        ))}
      </div>
    );
  }

  return (
    <ScrollArea className="h-full" ref={scrollRef}>
      <div className="relative">
        {/* Current time indicator with pulsing dot */}
        {selectedDate && isSameDay(selectedDate, now) && (
          <div
            className="absolute left-14 right-2 z-10 flex items-center pointer-events-none"
            style={{ top: `${currentTimeOffset}px` }}
          >
            <div className="size-2 rounded-full bg-primary shrink-0 animate-pulse" />
            <div className="flex-1 h-px bg-primary" />
          </div>
        )}

        {/* Time slots */}
        {timeSlots.map((slot, index) => (
          <div
            key={index}
            className={cn(
              "flex items-start gap-3 h-12 border-b border-border/50",
              "hover:bg-muted/30 transition-colors"
            )}
          >
            {/* Time label */}
            <div className="w-14 text-xs text-muted-foreground text-right pt-1 shrink-0">
              {slot.label}
            </div>

            {/* Slot content area */}
            <div className="flex-1 relative h-full">
              {/* Render events for this slot with staggered entry */}
              {eventsBySlot.get(index)?.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  index={eventIndexMap.get(event.id) ?? 0}
                  onClick={onEventClick ?? (() => {})}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}

// Helper function to check if two dates are the same day
function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}
