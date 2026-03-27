import { createFileRoute } from '@tanstack/react-router';
import { fulfillmentInventoryQueryOptions } from '../lib/server-fns/fulfillment';
export const Route = createFileRoute('/_authenticated/_fulfillment/inventory')({
    loader: async ({ context }) => {
        await context.queryClient.ensureQueryData(fulfillmentInventoryQueryOptions);
    },
    component: () => null,
});
