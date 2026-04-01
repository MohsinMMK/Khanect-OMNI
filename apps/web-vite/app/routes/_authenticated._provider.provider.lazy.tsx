import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { scheduleWindowQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_provider/provider")({
  component: ProviderDashboardPage,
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
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{getGreeting()}, Doctor</h1>
          <p className="text-gray-600 mt-1">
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
          <p className="text-xs text-gray-500">Shift: 8:00 AM - 4:00 PM</p>
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Today&apos;s Appointments</h2>
          <Link
            to={"/provider/schedule" as any}
            search={{} as any}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            View Full Schedule →
          </Link>
        </div>

        {events.length === 0 ? (
          <div className="p-6 bg-gray-50 rounded-lg text-center text-gray-500">
            No appointments scheduled for today
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {events.slice(0, 6).map((event) => (
              <div key={event.id} className="p-4 bg-white rounded-lg shadow border border-gray-200">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-900">
                      {event.patientId
                        ? `Patient ${event.patientId.slice(0, 8)}`
                        : "Unknown Patient"}
                    </p>
                    <p className="text-sm text-gray-500">
                      {event.reason ?? "General Consultation"}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      event.status === "confirmed"
                        ? "bg-green-100 text-green-800"
                        : event.status === "scheduled"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {event.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-gray-600">
                  {event.scheduledAt
                    ? new Date(event.scheduledAt).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Time TBD"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link
          to={"/provider/patients" as any}
          search={{} as any}
          className="p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
        >
          <h3 className="font-medium text-blue-900">Patients</h3>
          <p className="text-sm text-blue-700">View and manage patient records</p>
        </Link>
        <Link
          to={"/provider/schedule" as any}
          search={{} as any}
          className="p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
        >
          <h3 className="font-medium text-green-900">Schedule</h3>
          <p className="text-sm text-green-700">Manage appointments and availability</p>
        </Link>
        <Link
          to={"/provider/settings" as any}
          search={{} as any}
          className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <h3 className="font-medium text-gray-900">Settings</h3>
          <p className="text-sm text-gray-700">Configure your preferences</p>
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
