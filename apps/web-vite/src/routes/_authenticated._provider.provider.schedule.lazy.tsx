import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { scheduleWindowQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { Badge } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_provider/provider/schedule")({
  component: ProviderSchedulePage,
  pendingComponent: ContentSkeleton,
});

function ProviderSchedulePage() {
  const { data: scheduleResult } = useSuspenseQuery(
    scheduleWindowQueryOptions(webRuntime, getWeekWindow()),
  );
  const events = scheduleResult?.events ?? [];

  // Group events by day
  const eventsByDay = events.reduce<Record<string, typeof events>>((acc, event) => {
    const date = event.scheduledAt
      ? new Date(event.scheduledAt).toLocaleDateString("en-IN")
      : "No Date";
    if (!acc[date]) acc[date] = [];
    acc[date].push(event);
    return acc;
  }, {});

  const sortedDates = Object.keys(eventsByDay).sort((a, b) => {
    if (a === "No Date") return 1;
    if (b === "No Date") return -1;
    return new Date(a).getTime() - new Date(b).getTime();
  });

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Schedule</h1>
          <p className="text-muted-foreground">Manage your appointments and availability</p>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="rounded-lg bg-muted p-8 text-center text-muted-foreground">
          <p className="text-lg font-medium">No appointments this week</p>
          <p className="mt-1">Your schedule is clear for the coming days.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {sortedDates.map((date) => (
            <div key={date} className="flex flex-col gap-3">
              <h2 className="text-lg font-semibold">{date}</h2>
              <div className="grid gap-3">
                {eventsByDay[date]
                  .sort((a, b) => {
                    if (!a.scheduledAt) return 1;
                    if (!b.scheduledAt) return -1;
                    return new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime();
                  })
                  .map((event) => (
                    <Card
                      key={event.id}
                      className="flex items-center justify-between"
                    >
                      <CardContent className="flex w-full items-center justify-between p-4">
                        <div className="flex items-center gap-4">
                          <div className="w-20 text-sm font-medium text-muted-foreground">
                          {event.scheduledAt
                            ? new Date(event.scheduledAt).toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "TBD"}
                        </div>
                        <div>
                          <p className="font-medium">
                            Patient ID: {event.patientId ? event.patientId.slice(0, 8) : "Unknown"}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {event.reason ?? "General Consultation"}
                          </p>
                        </div>
                        </div>
                        <Badge
                          variant={
                            event.status === "completed"
                              ? "secondary"
                              : event.status === "cancelled"
                                ? "destructive"
                                : event.status === "confirmed"
                                  ? "default"
                                  : "outline"
                          }
                        >
                        {event.status}
                        </Badge>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function getWeekWindow() {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);
  return { from: weekStart.toISOString(), to: weekEnd.toISOString() };
}
