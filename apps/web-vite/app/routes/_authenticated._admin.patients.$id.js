import { jsx as _jsx } from "react/jsx-runtime";
import { createFileRoute } from '@tanstack/react-router';
import * as v from 'valibot';
import { patientDetailQueryOptions } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
import { RouteErrorCard } from '../components/shell/error-components';
// Singleton runtime for route loaders
const webRuntime = createWebRuntime();
// Valibot schema for UUID validation
const UuidSchema = v.pipe(v.string(), v.uuid());
export const Route = createFileRoute('/_authenticated/_admin/patients/$id')({
    parseParams: (params) => {
        // Validate $id param with Valibot UUID schema
        const result = v.safeParse(UuidSchema, params.id);
        if (!result.success) {
            throw new Error('Invalid patient ID');
        }
        return { id: result.output };
    },
    loader: async ({ context, params }) => {
        // Per D-08: prefetch via queryClient.ensureQueryData
        await context.queryClient.ensureQueryData(patientDetailQueryOptions(webRuntime, params.id));
    },
    errorComponent: PatientDetailError,
});
function PatientDetailError({ error }) {
    return (_jsx(RouteErrorCard, { title: "Patient Not Found", message: error.message || 'Unable to load patient details' }));
}
