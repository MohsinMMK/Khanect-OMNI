import { createFileRoute } from '@tanstack/react-router';
import { statisticsOverviewQueryOptions } from '../lib/server-fns/statistics';
export const Route = createFileRoute('/_authenticated/_admin/statistics')({
    loader: async ({ context }) => {
        await context.queryClient.ensureQueryData(statisticsOverviewQueryOptions);
    },
    component: () => null,
});
