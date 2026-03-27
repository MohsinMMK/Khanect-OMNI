import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { scheduleWindowQueryOptions } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
import { Calendar, Clock, WarningCircle, User } from '@phosphor-icons/react';
import { useMemo } from 'react';
const webRuntime = createWebRuntime();
export const Route = createLazyFileRoute('/_authenticated/_facilities/facilities/schedule')({
    component: FacilitiesSchedulePage,
});
function FacilitiesSchedulePage() {
    const now = new Date();
    const weekStart = useMemo(() => {
        const d = new Date(now);
        d.setDate(now.getDate() - now.getDay());
        d.setHours(0, 0, 0, 0);
        return d;
    }, [now]);
    const weekEnd = useMemo(() => {
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + 7);
        return d;
    }, [weekStart]);
    const { data } = useSuspenseQuery(scheduleWindowQueryOptions(webRuntime, {
        from: weekStart.toISOString(),
        to: weekEnd.toISOString(),
    }));
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    // Group events by day
    const eventsByDay = useMemo(() => {
        const grouped = {
            0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [],
        };
        for (const event of data.events) {
            // Use dayIndex from the event if available, otherwise calculate
            const date = new Date(event.scheduledAt);
            const dayIndex = date.getDay();
            if (!grouped[dayIndex])
                grouped[dayIndex] = [];
            grouped[dayIndex].push(event);
        }
        // Sort events within each day by time
        for (const day of Object.keys(grouped)) {
            grouped[Number(day)].sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
        }
        return grouped;
    }, [data.events]);
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "Schedule" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Weekly schedule and shift assignments" })] }), data.warning && (_jsxs("div", { className: "rounded-lg border border-yellow-200 bg-yellow-50 p-4 flex items-center gap-3", children: [_jsx(WarningCircle, { className: "h-5 w-5 text-yellow-600" }), _jsx("p", { className: "text-sm text-yellow-800", children: data.warning })] })), _jsxs("div", { className: "rounded-xl border bg-card p-6", children: [_jsxs("div", { className: "flex items-center justify-between mb-6", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Calendar, { className: "h-5 w-5 text-muted-foreground" }), _jsxs("span", { className: "font-medium", children: [weekStart.toLocaleDateString(), " - ", weekEnd.toLocaleDateString()] })] }), _jsxs("span", { className: "text-sm text-muted-foreground", children: [data.events.length, " events"] })] }), _jsx("div", { className: "grid grid-cols-7 gap-4", children: dayNames.map((day, index) => (_jsxs("div", { className: "text-center", children: [_jsx("div", { className: "font-medium text-sm text-muted-foreground mb-3", children: day }), _jsxs("div", { className: "space-y-2 min-h-[100px]", children: [eventsByDay[index]?.map((event) => (_jsxs("div", { className: `rounded-lg p-3 text-left text-xs ${event.status === 'completed'
                                                ? 'bg-green-50 border border-green-200'
                                                : event.status === 'cancelled'
                                                    ? 'bg-red-50 border border-red-200'
                                                    : 'bg-blue-50 border border-blue-200'}`, children: [_jsx("div", { className: "font-medium truncate", children: event.reason || 'Appointment' }), _jsxs("div", { className: "flex items-center gap-1 mt-1 text-muted-foreground", children: [_jsx(Clock, { className: "h-3 w-3" }), new Date(event.scheduledAt).toLocaleTimeString([], {
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                        })] }), event.patientId && (_jsxs("div", { className: "flex items-center gap-1 mt-1 text-muted-foreground", children: [_jsx(User, { className: "h-3 w-3" }), "Patient"] }))] }, event.id))), eventsByDay[index]?.length === 0 && (_jsx("div", { className: "text-xs text-muted-foreground py-4", children: "No events" }))] })] }, day))) })] })] }));
}
