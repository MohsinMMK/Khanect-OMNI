import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { scheduleWindowQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { Calendar, Clock, WarningCircle, User } from "@/components/icons/hugeicons";
import { useMemo } from "react";
import { Alert, AlertDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities/schedule")({
  component: FacilitiesSchedulePage,
  pendingComponent: ContentSkeleton,
});

function FacilitiesSchedulePage() {
  const now = new Date();
  const weekStart = useMemo(() => {
    const d = new Date(now);
    d.setDate(now.getDate() - now.getDay());
    d.setHours(0, 0, 0, 0);
    return d;
  }, [now]);

  const weekEnd = useMemo(() => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + 7);
    return d;
  }, [weekStart]);

  const { data } = useSuspenseQuery(
    scheduleWindowQueryOptions(webRuntime, {
      from: weekStart.toISOString(),
      to: weekEnd.toISOString(),
    }),
  );

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Group events by day
  const eventsByDay = useMemo(() => {
    const grouped: Record<number, typeof data.events> = {
      0: [],
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
      6: [],
    };
    for (const event of data.events) {
      // Use dayIndex from the event if available, otherwise calculate
      const date = new Date(event.scheduledAt);
      const dayIndex = date.getDay();
      if (!grouped[dayIndex]) grouped[dayIndex] = [];
      grouped[dayIndex].push(event);
    }
    // Sort events within each day by time
    for (const day of Object.keys(grouped)) {
      grouped[Number(day)].sort(
        (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
      );
    }
    return grouped;
  }, [data.events]);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Schedule</h1>
        <p className="text-muted-foreground mt-1">Weekly schedule and shift assignments</p>
      </div>

      {data.warning && (
        <Alert>
          <WarningCircle className="h-5 w-5 text-warning" />
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardContent className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <span className="font-medium">
                {weekStart.toLocaleDateString()} - {weekEnd.toLocaleDateString()}
              </span>
            </div>
            <span className="text-sm text-muted-foreground">{data.events.length} events</span>
          </div>

          <div className="grid grid-cols-7 gap-4">
            {dayNames.map((day, index) => (
              <div key={day} className="text-center">
                <div className="font-medium text-sm text-muted-foreground mb-3">{day}</div>
                <div className="gap-y-2 min-h-[100px]">
                  {eventsByDay[index]?.map((event) => (
                    <div
                      key={event.id}
                      className={`rounded-2xl p-3 text-left text-xs ${
                        event.status === "completed"
                          ? "border border-border bg-muted/40"
                          : event.status === "cancelled"
                            ? "border border-destructive/20 bg-destructive/5"
                            : "border border-primary/20 bg-primary/5"
                      }`}
                    >
                      <div className="font-medium truncate">{event.reason || "Appointment"}</div>
                      <div className="flex items-center gap-1 mt-1 text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {new Date(event.scheduledAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                      {event.patientId && (
                        <div className="flex items-center gap-1 mt-1 text-muted-foreground">
                          <User className="h-3 w-3" />
                          Patient
                        </div>
                      )}
                      <div className="mt-2">
                        <Badge
                          variant={
                            event.status === "completed"
                              ? "secondary"
                              : event.status === "cancelled"
                                ? "destructive"
                                : "outline"
                          }
                        >
                          {event.status.replace("_", " ")}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {eventsByDay[index]?.length === 0 && (
                    <div className="text-xs text-muted-foreground py-4">No events</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
