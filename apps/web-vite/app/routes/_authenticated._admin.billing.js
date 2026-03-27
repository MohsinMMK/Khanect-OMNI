import { createFileRoute } from '@tanstack/react-router';
import { billingListQueryOptions } from '../lib/server-fns/billing';
export const Route = createFileRoute('/_authenticated/_admin/billing')({
    loader: async ({ context }) => {
        await context.queryClient.ensureQueryData(billingListQueryOptions);
    },
    component: () => null,
});
