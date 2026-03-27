import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { statisticsOverviewQueryOptions } from '../lib/server-fns/statistics';
export const Route = createLazyFileRoute('/_authenticated/_admin/statistics')({
    component: StatisticsPage,
});
function StatisticsPage() {
    const { data } = useSuspenseQuery(statisticsOverviewQueryOptions);
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "Statistics" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Hospital operational statistics and KPIs" })] }), data.warning && (_jsx("div", { className: "rounded-lg bg-yellow-50 p-4 text-yellow-800", children: data.warning })), _jsxs("div", { className: "grid gap-4 md:grid-cols-2 lg:grid-cols-4", children: [_jsx(StatCard, { title: "Total Patients", value: data.patientCount, trend: "+12%", trendUp: true }), _jsx(StatCard, { title: "Today's Appointments", value: data.appointmentsTodayCount, trend: "+5%", trendUp: true }), _jsx(StatCard, { title: "Staff on Duty", value: data.staffCount, trend: "0%", trendUp: null }), _jsx(StatCard, { title: "Monthly Revenue", value: data.revenueThisMonth ? `₹${(data.revenueThisMonth / 1000).toFixed(1)}k` : 'N/A', trend: "-3%", trendUp: false })] }), _jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [_jsxs("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: [_jsx("h3", { className: "font-semibold mb-4", children: "Department Overview" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Department statistics will be displayed here." })] }), _jsxs("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: [_jsx("h3", { className: "font-semibold mb-4", children: "Recent Activity" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Recent hospital activity will be displayed here." })] })] })] }));
}
function StatCard({ title, value, trend, trendUp, }) {
    return (_jsxs("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: [_jsx("p", { className: "text-sm text-muted-foreground", children: title }), _jsxs("div", { className: "flex items-baseline gap-2 mt-2", children: [_jsx("p", { className: "text-3xl font-bold", children: value }), _jsx("span", { className: `text-xs font-medium ${trendUp === true
                            ? 'text-green-600'
                            : trendUp === false
                                ? 'text-red-600'
                                : 'text-muted-foreground'}`, children: trend })] })] }));
}
