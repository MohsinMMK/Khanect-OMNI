import { createFileRoute } from '@tanstack/react-router';
import { facilitiesJobsQueryOptions } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
// Singleton runtime: created once, shared across the module.
const webRuntime = createWebRuntime();
export const Route = createFileRoute('/_authenticated/_facilities/facilities')({
    loader: async ({ context }) => {
        await context.queryClient.ensureQueryData(facilitiesJobsQueryOptions(webRuntime));
    },
    component: () => null,
});
