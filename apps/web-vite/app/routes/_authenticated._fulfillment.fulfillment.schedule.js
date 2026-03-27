import { createFileRoute } from '@tanstack/react-router';
import { scheduleWindowQueryOptions } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
const webRuntime = createWebRuntime();
export const Route = createFileRoute('/_authenticated/_fulfillment/fulfillment/schedule')({
    loader: async ({ context }) => {
        const now = new Date();
        const dayStart = new Date(now);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(now);
        dayEnd.setHours(23, 59, 59, 999);
        await context.queryClient.ensureQueryData(scheduleWindowQueryOptions(webRuntime, {
            from: dayStart.toISOString(),
            to: dayEnd.toISOString(),
        }));
    },
    component: () => null,
});
