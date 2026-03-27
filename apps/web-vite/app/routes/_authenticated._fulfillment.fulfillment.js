import { createFileRoute } from '@tanstack/react-router';
import { fulfillmentBoardQueryOptions } from '../lib/server-fns/fulfillment';
export const Route = createFileRoute('/_authenticated/_fulfillment/fulfillment')({
    loader: async ({ context }) => {
        await context.queryClient.ensureQueryData(fulfillmentBoardQueryOptions);
    },
    component: () => null,
});
