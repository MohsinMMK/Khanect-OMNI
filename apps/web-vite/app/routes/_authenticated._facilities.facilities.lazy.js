import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { facilitiesJobsQueryOptions } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
import { ClipboardText, WarningCircle } from '@phosphor-icons/react';
const webRuntime = createWebRuntime();
export const Route = createLazyFileRoute('/_authenticated/_facilities/facilities')({
    component: FacilitiesJobsPage,
});
function FacilitiesJobsPage() {
    const { data } = useSuspenseQuery(facilitiesJobsQueryOptions(webRuntime));
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "My Jobs" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Manage your housekeeping, maintenance, and security tasks" })] }), data.warning && (_jsxs("div", { className: "rounded-lg border border-yellow-200 bg-yellow-50 p-4 flex items-center gap-3", children: [_jsx(WarningCircle, { className: "h-5 w-5 text-yellow-600" }), _jsx("p", { className: "text-sm text-yellow-800", children: data.warning })] })), data.jobs.length === 0 ? (_jsxs("div", { className: "rounded-xl border bg-card p-12 text-center", children: [_jsx(ClipboardText, { className: "h-12 w-12 text-muted-foreground mx-auto mb-4" }), _jsx("h3", { className: "text-lg font-medium", children: "No jobs assigned" }), _jsx("p", { className: "text-muted-foreground mt-2", children: "You don't have any active jobs at the moment." })] })) : (_jsx("div", { className: "space-y-4", children: data.jobs.map((job) => (_jsxs("div", { className: "rounded-xl border bg-card p-6 shadow-sm hover:shadow-md transition-shadow", children: [_jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "font-semibold text-lg", children: job.title }), job.description && (_jsx("p", { className: "text-muted-foreground mt-1", children: job.description }))] }), _jsx("span", { className: `px-3 py-1 rounded-full text-xs font-medium ${job.priority === 'urgent'
                                        ? 'bg-red-100 text-red-800'
                                        : job.priority === 'high'
                                            ? 'bg-orange-100 text-orange-800'
                                            : job.priority === 'low'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-blue-100 text-blue-800'}`, children: job.priority })] }), _jsxs("div", { className: "mt-4 flex items-center gap-4 text-sm text-muted-foreground", children: [_jsx("span", { className: `px-2 py-0.5 rounded ${job.status === 'completed'
                                        ? 'bg-green-50 text-green-700'
                                        : job.status === 'in_progress'
                                            ? 'bg-blue-50 text-blue-700'
                                            : job.status === 'overdue'
                                                ? 'bg-red-50 text-red-700'
                                                : 'bg-gray-50 text-gray-700'}`, children: job.status.replace('_', ' ') }), job.due_at && (_jsxs("span", { children: ["Due: ", new Date(job.due_at).toLocaleDateString()] }))] })] }, job.id))) }))] }));
}
