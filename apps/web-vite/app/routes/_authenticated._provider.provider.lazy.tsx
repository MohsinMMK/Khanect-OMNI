import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { scheduleWindowQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { Badge } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";
import { buttonVariants } from "@khanect/ui";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_provider/provider")({
  component: ProviderDashboardPage,
  pendingComponent: ContentSkeleton,
});

function ProviderDashboardPage() {
  const { data: scheduleResult } = useSuspenseQuery(
    scheduleWindowQueryOptions(webRuntime, getTodayWindow()),
  );
  const events = scheduleResult?.events ?? [];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{getGreeting()}, Doctor</h1>
          <p className="mt-1 text-muted-foreground">
            Clinical worklist, pending tasks, and smart alerts for your shift.
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>
          <p className="text-xs text-muted-foreground">Shift: 8:00 AM - 4:00 PM</p>
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Today&apos;s Appointments</h2>
          <Link
            to={"/provider/schedule" as any}
            search={{} as any}
            className={buttonVariants({ variant: "link" })}
          >
            View Full Schedule →
          </Link>
        </div>

        {events.length === 0 ? (
          <div className="rounded-lg bg-muted p-6 text-center text-muted-foreground">
            No appointments scheduled for today
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {events.slice(0, 6).map((event) => (
              <Card key={event.id}>
                <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">
                      {event.patientId
                        ? `Patient ${event.patientId.slice(0, 8)}`
                        : "Unknown Patient"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {event.reason ?? "General Consultation"}
                    </p>
                  </div>
                  <Badge
                    variant={
                      event.status === "confirmed"
                        ? "secondary"
                        : event.status === "scheduled"
                          ? "default"
                          : "outline"
                    }
                  >
                    {event.status}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {event.scheduledAt
                    ? new Date(event.scheduledAt).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Time TBD"}
                </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link
          to={"/provider/patients" as any}
          search={{} as any}
          className="rounded-lg border bg-card p-4 transition-colors hover:bg-muted"
        >
          <h3 className="font-medium">Patients</h3>
          <p className="text-sm text-muted-foreground">View and manage patient records</p>
        </Link>
        <Link
          to={"/provider/schedule" as any}
          search={{} as any}
          className="rounded-lg border bg-card p-4 transition-colors hover:bg-muted"
        >
          <h3 className="font-medium">Schedule</h3>
          <p className="text-sm text-muted-foreground">Manage appointments and availability</p>
        </Link>
        <Link
          to={"/provider/settings" as any}
          search={{} as any}
          className="rounded-lg border bg-card p-4 transition-colors hover:bg-muted"
        >
          <h3 className="font-medium">Settings</h3>
          <p className="text-sm text-muted-foreground">Configure your preferences</p>
        </Link>
      </div>
    </div>
  );
}

function getTodayWindow() {
  const now = new Date();
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(now);
  dayEnd.setHours(23, 59, 59, 999);
  return { from: dayStart.toISOString(), to: dayEnd.toISOString() };
}
