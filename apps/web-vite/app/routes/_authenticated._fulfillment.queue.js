import { createFileRoute } from '@tanstack/react-router';
import { fulfillmentQueueQueryOptions } from '../lib/server-fns/fulfillment';
export const Route = createFileRoute('/_authenticated/_fulfillment/queue')({
    loader: async ({ context }) => {
        await context.queryClient.ensureQueryData(fulfillmentQueueQueryOptions);
    },
    component: () => null,
});
