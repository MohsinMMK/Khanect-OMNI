import { createFileRoute } from '@tanstack/react-router';
import { fulfillmentAlertsQueryOptions } from '../lib/server-fns/fulfillment';
export const Route = createFileRoute('/_authenticated/_fulfillment/alerts')({
    loader: async ({ context }) => {
        await context.queryClient.ensureQueryData(fulfillmentAlertsQueryOptions);
    },
    component: () => null,
});
