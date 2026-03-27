import { createFileRoute } from '@tanstack/react-router';
import { facilitiesAlertsQueryOptions } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
const webRuntime = createWebRuntime();
export const Route = createFileRoute('/_authenticated/_facilities/facilities/alerts')({
    loader: async ({ context }) => {
        await context.queryClient.ensureQueryData(facilitiesAlertsQueryOptions(webRuntime));
    },
    component: () => null,
});
