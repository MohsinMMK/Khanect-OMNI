import { createFileRoute } from '@tanstack/react-router';
import { complianceListQueryOptions } from '../lib/server-fns/compliance';
export const Route = createFileRoute('/_authenticated/_admin/compliance')({
    loader: async ({ context }) => {
        await context.queryClient.ensureQueryData(complianceListQueryOptions);
    },
    component: () => null,
});
