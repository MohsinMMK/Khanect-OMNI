import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createFileRoute } from '@tanstack/react-router';
import { useMemo } from 'react';
import { useTenantSessionQuery, useScheduleWindowQuery } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
// Singleton runtime: created once, shared across hook calls in this module.
const webRuntime = createWebRuntime();
export const Route = createFileRoute('/_authenticated/_admin/dashboard')({
    component: DashboardComponent,
});
function DashboardComponent() {
    const { data: session, isLoading: sessionLoading } = useTenantSessionQuery(webRuntime);
    const todayWindow = useMemo(() => {
        const now = new Date();
        const dayStart = new Date(now);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(now);
        dayEnd.setHours(23, 59, 59, 999);
        return { from: dayStart.toISOString(), to: dayEnd.toISOString() };
    }, []);
    const { data: scheduleResult, isLoading: scheduleLoading } = useScheduleWindowQuery(webRuntime, todayWindow);
    if (sessionLoading || scheduleLoading) {
        return (_jsxs("div", { children: [_jsx("h3", { children: "Dashboard" }), _jsx("p", { children: "Loading\u2026" })] }));
    }
    return (_jsxs("div", { children: [_jsx("h3", { children: "Dashboard" }), session && (_jsxs("p", { children: ["Tenant: ", _jsx("strong", { children: session.tenant.name }), " \u2014 Role: ", session.profile.role] })), scheduleResult?.warning && (_jsx("p", { style: { color: 'orange' }, children: scheduleResult.warning })), _jsxs("p", { children: ["Schedule events today: ", scheduleResult?.events.length ?? 0] })] }));
}
