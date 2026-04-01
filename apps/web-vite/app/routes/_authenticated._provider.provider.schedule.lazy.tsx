import { createLazyFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { scheduleWindowQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_provider/provider/schedule")({
  component: ProviderSchedulePage,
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
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Schedule</h1>
          <p className="text-gray-600">Manage your appointments and availability</p>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="p-8 bg-gray-50 rounded-lg text-center text-gray-500">
          <p className="text-lg font-medium">No appointments this week</p>
          <p className="mt-1">Your schedule is clear for the coming days.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedDates.map((date) => (
            <div key={date} className="space-y-3">
              <h2 className="text-lg font-semibold text-gray-800">{date}</h2>
              <div className="grid gap-3">
                {eventsByDay[date]
                  .sort((a, b) => {
                    if (!a.scheduledAt) return 1;
                    if (!b.scheduledAt) return -1;
                    return new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime();
                  })
                  .map((event) => (
                    <div
                      key={event.id}
                      className="p-4 bg-white rounded-lg shadow border border-gray-200 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-sm font-medium text-gray-600 w-20">
                          {event.scheduledAt
                            ? new Date(event.scheduledAt).toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "TBD"}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            Patient ID: {event.patientId ? event.patientId.slice(0, 8) : "Unknown"}
                          </p>
                          <p className="text-sm text-gray-500">
                            {event.reason ?? "General Consultation"}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 text-sm rounded-full ${
                          event.status === "completed"
                            ? "bg-green-100 text-green-700"
                            : event.status === "cancelled"
                              ? "bg-red-100 text-red-700"
                              : event.status === "confirmed"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {event.status}
                      </span>
                    </div>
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
