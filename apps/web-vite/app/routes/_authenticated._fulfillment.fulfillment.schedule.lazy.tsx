import { createLazyFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { scheduleWindowQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { Calendar, Clock } from "@phosphor-icons/react";
import { useMemo } from "react";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/fulfillment/schedule")({
  component: FulfillmentSchedulePage,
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
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Fulfillment Schedule</h1>
        <p className="text-muted-foreground mt-1">
          Daily schedule for pharmacy, lab, and service appointments
        </p>
      </div>

      {scheduleResult?.warning && (
        <div className="rounded-lg border border-warning/50 bg-warning/10 px-4 py-3 text-sm text-warning">
          {scheduleResult.warning}
        </div>
      )}

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold">Today&apos;s Schedule</h2>
        </div>

        {scheduleResult?.events.length === 0 ? (
          <p className="text-sm text-muted-foreground">No scheduled events for today</p>
        ) : (
          <div className="space-y-3">
            {scheduleResult?.events.map((event) => (
              <div key={event.id} className="flex items-start gap-4 py-3 border-b last:border-0">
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
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    event.status === "completed"
                      ? "bg-green-100 text-green-700"
                      : event.status === "cancelled"
                        ? "bg-destructive/10 text-destructive"
                        : event.status === "confirmed"
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                  }`}
                >
                  {event.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
