import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { statisticsOverviewQueryOptions } from '../lib/server-fns/statistics';
export const Route = createLazyFileRoute('/_authenticated/_admin/analytics')({
    component: AnalyticsPage,
});
function AnalyticsPage() {
    const { data } = useSuspenseQuery(statisticsOverviewQueryOptions);
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "Analytics" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Hospital performance metrics and insights" })] }), data.warning && (_jsx("div", { className: "rounded-lg bg-yellow-50 p-4 text-yellow-800", children: data.warning })), _jsxs("div", { className: "grid gap-4 md:grid-cols-2 lg:grid-cols-4", children: [_jsx(StatCard, { title: "Total Patients", value: data.patientCount, description: "Registered patients" }), _jsx(StatCard, { title: "Appointments Today", value: data.appointmentsTodayCount, description: "Scheduled appointments" }), _jsx(StatCard, { title: "Staff Members", value: data.staffCount, description: "Active staff" }), _jsx(StatCard, { title: "Revenue This Month", value: data.revenueThisMonth ? `₹${data.revenueThisMonth.toFixed(2)}` : 'N/A', description: data.revenueThisMonth ? 'Total revenue' : 'No data available' })] }), _jsx("div", { className: "rounded-xl border bg-card p-8 shadow-sm", children: _jsxs("div", { className: "flex flex-col items-center justify-center text-center", children: [_jsx("h3", { className: "text-lg font-semibold mb-2", children: "Advanced Analytics" }), _jsx("p", { className: "text-sm text-muted-foreground max-w-md", children: "Detailed analytics dashboards with charts, trends, and reports will be available here." })] }) })] }));
}
function StatCard({ title, value, description }) {
    return (_jsxs("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: [_jsx("p", { className: "text-sm text-muted-foreground", children: title }), _jsx("p", { className: "text-3xl font-bold mt-2", children: value }), _jsx("p", { className: "text-xs text-muted-foreground mt-1", children: description })] }));
}
