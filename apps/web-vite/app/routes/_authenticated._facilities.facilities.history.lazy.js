import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { facilitiesHistoryQueryOptions } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
import { Clock, WarningCircle, CheckCircle } from '@phosphor-icons/react';
const webRuntime = createWebRuntime();
export const Route = createLazyFileRoute('/_authenticated/_facilities/facilities/history')({
    component: FacilitiesHistoryPage,
});
function FacilitiesHistoryPage() {
    const { data } = useSuspenseQuery(facilitiesHistoryQueryOptions(webRuntime));
    // Group items by date
    const groupedByDate = data.items.reduce((acc, item) => {
        const date = new Date(item.created_at).toLocaleDateString();
        if (!acc[date])
            acc[date] = [];
        acc[date].push(item);
        return acc;
    }, {});
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "History" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Completed jobs and tasks history" })] }), data.warning && (_jsxs("div", { className: "rounded-lg border border-yellow-200 bg-yellow-50 p-4 flex items-center gap-3", children: [_jsx(WarningCircle, { className: "h-5 w-5 text-yellow-600" }), _jsx("p", { className: "text-sm text-yellow-800", children: data.warning })] })), data.items.length === 0 ? (_jsxs("div", { className: "rounded-xl border bg-card p-12 text-center", children: [_jsx(Clock, { className: "h-12 w-12 text-muted-foreground mx-auto mb-4" }), _jsx("h3", { className: "text-lg font-medium", children: "No history yet" }), _jsx("p", { className: "text-muted-foreground mt-2", children: "Completed jobs will appear here." })] })) : (_jsx("div", { className: "space-y-8", children: Object.entries(groupedByDate).map(([date, items]) => (_jsxs("div", { className: "space-y-4", children: [_jsx("h2", { className: "text-sm font-medium text-muted-foreground uppercase tracking-wide", children: date }), _jsx("div", { className: "space-y-3", children: items.map((item) => (_jsx("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: _jsxs("div", { className: "flex items-start gap-4", children: [_jsx("div", { className: "mt-1", children: _jsx(CheckCircle, { className: "h-5 w-5 text-green-600", weight: "fill" }) }), _jsxs("div", { className: "flex-1", children: [_jsx("h3", { className: "font-semibold", children: item.title }), item.description && (_jsx("p", { className: "text-muted-foreground mt-1", children: item.description })), _jsxs("div", { className: "mt-3 flex items-center gap-4 text-sm text-muted-foreground", children: [_jsx("span", { className: "px-2 py-0.5 rounded bg-green-50 text-green-700", children: "completed" }), item.priority && (_jsx("span", { className: `px-2 py-0.5 rounded ${item.priority === 'urgent'
                                                                ? 'bg-red-100 text-red-800'
                                                                : item.priority === 'high'
                                                                    ? 'bg-orange-100 text-orange-800'
                                                                    : item.priority === 'low'
                                                                        ? 'bg-green-100 text-green-800'
                                                                        : 'bg-blue-100 text-blue-800'}`, children: item.priority })), item.due_at && (_jsxs("span", { children: ["Due: ", new Date(item.due_at).toLocaleDateString()] }))] })] })] }) }, item.id))) })] }, date))) }))] }));
}
