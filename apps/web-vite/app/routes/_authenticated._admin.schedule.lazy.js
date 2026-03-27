import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { scheduleWindowQueryOptions } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
import { useMemo } from 'react';
const webRuntime = createWebRuntime();
export const Route = createLazyFileRoute('/_authenticated/_admin/schedule')({
    component: SchedulePage,
});
function SchedulePage() {
    const todayWindow = useMemo(() => {
        const now = new Date();
        const dayStart = new Date(now);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(now);
        dayEnd.setHours(23, 59, 59, 999);
        return { from: dayStart.toISOString(), to: dayEnd.toISOString() };
    }, []);
    const { data: scheduleResult } = useSuspenseQuery(scheduleWindowQueryOptions(webRuntime, todayWindow));
    return (_jsxs("div", { className: "p-4 space-y-4", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold", children: "Schedule" }), _jsx("p", { className: "text-gray-600", children: "Manage appointments and tasks" })] }), scheduleResult?.warning && (_jsx("div", { className: "p-3 bg-yellow-50 text-yellow-800 rounded", children: scheduleResult.warning })), _jsx("div", { className: "bg-white rounded-lg shadow overflow-hidden", children: _jsxs("table", { className: "min-w-full divide-y divide-gray-200", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider", children: "Time" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider", children: "Patient" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider", children: "Reason" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider", children: "Status" })] }) }), _jsxs("tbody", { className: "bg-white divide-y divide-gray-200", children: [scheduleResult?.events.map((event) => (_jsxs("tr", { className: "hover:bg-gray-50", children: [_jsx("td", { className: "px-6 py-4 whitespace-nowrap text-sm text-gray-900", children: new Date(event.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }), _jsx("td", { className: "px-6 py-4 whitespace-nowrap text-sm text-gray-900", children: event.patientId ?? 'N/A' }), _jsx("td", { className: "px-6 py-4 whitespace-nowrap text-sm text-gray-500", children: event.reason ?? '-' }), _jsx("td", { className: "px-6 py-4 whitespace-nowrap", children: _jsx("span", { className: `px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${event.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                                    event.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                                                        event.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                                                            event.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                                'bg-yellow-100 text-yellow-800'}`, children: event.status }) })] }, event.id))), (scheduleResult?.events.length ?? 0) === 0 && (_jsx("tr", { children: _jsx("td", { colSpan: 4, className: "px-6 py-8 text-center text-gray-500", children: "No events scheduled for today" }) }))] })] }) })] }));
}
