import { createFileRoute } from '@tanstack/react-router';
import { scheduleWindowQueryOptions } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
const webRuntime = createWebRuntime();
export const Route = createFileRoute('/_authenticated/_facilities/facilities/schedule')({
    loader: async ({ context }) => {
        // Default to current week for facilities schedule view
        const now = new Date();
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        weekStart.setHours(0, 0, 0, 0);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 7);
        await context.queryClient.ensureQueryData(scheduleWindowQueryOptions(webRuntime, {
            from: weekStart.toISOString(),
            to: weekEnd.toISOString(),
        }));
    },
    component: () => null,
});
