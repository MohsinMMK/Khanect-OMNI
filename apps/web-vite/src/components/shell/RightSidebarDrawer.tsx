import { createContext, useContext, useState, useRef, useEffect, useMemo, lazy, Suspense, type ReactNode } from "react";
import { Calendar as CalendarIcon, Robot, Bell, Stethoscope, CheckCircle, Users } from "@/components/icons/phosphor";
import { cn } from "@khanect/ui";
import { Calendar } from "@khanect/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { ScrollArea } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@khanect/ui";
import { format } from "date-fns";
import type { PersonaType } from "./sidebar-config";

// Lazy load AssistantSidebar to break circular dependency
const AssistantSidebar = lazy(() =>
  import("../ai/AssistantSidebar").then((m) => ({ default: m.AssistantSidebar }))
);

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

      {/* Drawer panel */}
      <div
        className={cn(
          "fixed top-4 bottom-4 z-40",
          "w-[480px] overflow-hidden rounded-xl border bg-background shadow-2xl",
          "transition-all duration-200 ease-in-out",
          state.isOpen ? "right-14 visible opacity-100" : "right-12 invisible opacity-0",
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

  // Sample events for demonstration
  const events: TimelineEvent[] = useMemo(() => [
    {
      id: "1",
      title: "Patient Consultation",
      startTime: "09:00",
      duration: 60,
      type: "appointment",
      status: "scheduled",
      patientName: "John Doe",
      description: "Follow-up for blood pressure medication",
    },
    {
      id: "2",
      title: "Lab Results Review",
      startTime: "11:30",
      duration: 30,
      type: "task",
      status: "scheduled",
      description: "Review pending lab results",
    },
    {
      id: "3",
      title: "Staff Meeting",
      startTime: "14:00",
      duration: 60,
      type: "meeting",
      status: "scheduled",
      description: "Weekly team sync",
    },
    {
      id: "4",
      title: "Patient Follow-up",
      startTime: "16:30",
      duration: 30,
      type: "appointment",
      status: "scheduled",
      patientName: "Jane Smith",
      description: "Post-surgery checkup",
    },
  ], []);

  const handleEventClick = (event: TimelineEvent) => {
    setSelectedEvent(event);
    // eslint-disable-next-line no-console
    console.log("Event clicked:", event);
  };

  return (
    <div className="flex flex-col h-full p-4 gap-4">
      {/* Calendar Card - fixed height */}
      <Card className="shrink-0">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Calendar</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-lg w-full [--cell-size:3.5rem]"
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
            events={events}
            onEventClick={handleEventClick}
          />
        </CardContent>
      </Card>
    </div>
  );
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
}

function EventCard({ event, onClick }: EventCardProps) {
  return (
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
  onEventClick?: (event: TimelineEvent) => void;
}

function DailyTimeline({ selectedDate, events = [], onEventClick }: DailyTimelineProps) {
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

  // Group events by their start time slot
  const eventsBySlot = useMemo(() => {
    const map = new Map<number, TimelineEvent[]>();
    events.forEach((event) => {
      const [hour, minute] = event.startTime.split(":").map(Number);
      const slotIndex = hour * 2 + Math.floor(minute / 30);
      if (!map.has(slotIndex)) map.set(slotIndex, []);
      map.get(slotIndex)!.push(event);
    });
    return map;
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

  return (
    <ScrollArea className="h-full" ref={scrollRef}>
      <div className="relative">
        {/* Current time indicator */}
        {selectedDate && isSameDay(selectedDate, now) && (
          <div
            className="absolute left-14 right-2 z-10 flex items-center pointer-events-none"
            style={{ top: `${currentTimeOffset}px` }}
          >
            <div className="size-2 rounded-full bg-primary shrink-0" />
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
              {/* Render events for this slot */}
              {eventsBySlot.get(index)?.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onClick={onEventClick || (() => {})}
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
