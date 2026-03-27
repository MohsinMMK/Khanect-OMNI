import { createFileRoute } from '@tanstack/react-router';
import { patientsListQueryOptions, staffListQueryOptions, } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
// Singleton runtime for route loaders
const webRuntime = createWebRuntime();
export const Route = createFileRoute('/_authenticated/_admin/dashboard')({
    loader: async ({ context }) => {
        // Per D-08: prefetch via queryClient.ensureQueryData
        // Dashboard shows counts of patients and staff
        await Promise.all([
            context.queryClient.ensureQueryData(patientsListQueryOptions(webRuntime)),
            context.queryClient.ensureQueryData(staffListQueryOptions(webRuntime)),
        ]);
    },
});
