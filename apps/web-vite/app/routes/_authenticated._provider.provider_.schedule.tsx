import { createFileRoute } from "@tanstack/react-router";
import { scheduleWindowQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";

// Singleton runtime for route loaders
const webRuntime = createWebRuntime();

// Helper to get this week's window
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

export const Route = createFileRoute("/_authenticated/_provider/provider_/schedule")({
  loader: async ({ context }) => {
    // Per D-08: prefetch via queryClient.ensureQueryData
    const window = getWeekWindow();
    await context.queryClient.ensureQueryData(scheduleWindowQueryOptions(webRuntime, window));
  },
});
