import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { scheduleWindowQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { Calendar, Clock } from "@/components/icons/phosphor";
import { useMemo } from "react";
import { Alert, AlertDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/fulfillment/schedule")({
  component: FulfillmentSchedulePage,
  pendingComponent: ContentSkeleton,
});

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function FulfillmentSchedulePage() {
  const todayWindow = useMemo(() => {
    const now = new Date();
    const dayStart = new Date(now);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(now);
    dayEnd.setHours(23, 59, 59, 999);
    return { from: dayStart.toISOString(), to: dayEnd.toISOString() };
  }, []);

  const { data: scheduleResult } = useSuspenseQuery(
    scheduleWindowQueryOptions(webRuntime, todayWindow),
  );

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Fulfillment Schedule</h1>
        <p className="text-muted-foreground mt-1">
          Daily schedule for pharmacy, lab, and service appointments
        </p>
      </div>

      {scheduleResult?.warning && (
        <Alert>
          <AlertDescription>{scheduleResult.warning}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardContent className="p-6">
          <div className="mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-lg font-semibold">Today&apos;s Schedule</h2>
          </div>

          {scheduleResult?.events.length === 0 ? (
            <p className="text-sm text-muted-foreground">No scheduled events for today</p>
          ) : (
            <div className="space-y-3">
              {scheduleResult?.events.map((event) => (
                <div key={event.id} className="flex items-start gap-4 border-b py-3 last:border-0">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground min-w-[100px]">
                    <Clock className="h-4 w-4" />
                    {formatTime(event.scheduledAt)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      Patient ID: {event.patientId ? event.patientId.slice(0, 8) : "Unknown"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {event.reason || "No reason provided"}
                    </p>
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
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
