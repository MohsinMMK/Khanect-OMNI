import { createFileRoute } from '@tanstack/react-router';
import { scheduleWindowQueryOptions } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
// Singleton runtime for route loaders
const webRuntime = createWebRuntime();
// Helper to get today's window
function getTodayWindow() {
    const now = new Date();
    const dayStart = new Date(now);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(now);
    dayEnd.setHours(23, 59, 59, 999);
    return { from: dayStart.toISOString(), to: dayEnd.toISOString() };
}
export const Route = createFileRoute('/_authenticated/_admin/schedule')({
    loader: async ({ context }) => {
        // Per D-08: prefetch via queryClient.ensureQueryData
        const window = getTodayWindow();
        await context.queryClient.ensureQueryData(scheduleWindowQueryOptions(webRuntime, window));
    },
});
