import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createFileRoute } from '@tanstack/react-router';
import * as v from 'valibot';
import { platformHospitalDetailQueryOptions } from '../../lib/server-fns/platform';
// UUID validation schema for $id param
const HospitalParamsSchema = v.object({
    id: v.pipe(v.string(), v.uuid()),
});
export const Route = createFileRoute('/_platform/hospitals/$id')({
    params: {
        parse: (params) => v.parse(HospitalParamsSchema, params),
    },
    loader: async ({ context, params }) => {
        await context.queryClient.ensureQueryData(platformHospitalDetailQueryOptions(params.id));
    },
    errorComponent: ({ error }) => (_jsx("div", { className: "p-6", children: _jsxs("div", { className: "rounded-2xl border border-destructive/20 bg-destructive/5 p-6", children: [_jsx("h2", { className: "text-base font-semibold text-destructive mb-2", children: "Failed to load hospital" }), _jsx("p", { className: "text-sm text-muted-foreground", children: error.message || 'An unexpected error occurred' })] }) })),
    component: () => null,
});
