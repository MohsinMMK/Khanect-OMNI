import { createFileRoute } from '@tanstack/react-router';
import { facilitiesHistoryQueryOptions } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
const webRuntime = createWebRuntime();
export const Route = createFileRoute('/_authenticated/_facilities/facilities/history')({
    loader: async ({ context }) => {
        await context.queryClient.ensureQueryData(facilitiesHistoryQueryOptions(webRuntime));
    },
    component: () => null,
});
