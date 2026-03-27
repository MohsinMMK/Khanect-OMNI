import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { platformOverviewQueryOptions } from '../lib/server-fns/platform';
import { Buildings, Users, Building, TrendUp } from '@phosphor-icons/react';
export const Route = createLazyFileRoute('/_platform/')({
    component: PlatformOverviewPage,
});
function PlatformOverviewPage() {
    const { data: stats } = useSuspenseQuery(platformOverviewQueryOptions);
    const statCards = [
        {
            title: 'Total Hospitals',
            value: stats.totalHospitals,
            icon: Buildings,
            description: 'Across all tenants',
        },
        {
            title: 'Active Hospitals',
            value: stats.activeHospitals,
            icon: Building,
            description: 'Currently operational',
        },
        {
            title: 'Total Users',
            value: stats.totalUsers,
            icon: Users,
            description: 'Non-admin users',
        },
        {
            title: 'New This Month',
            value: stats.newThisMonth,
            icon: TrendUp,
            description: 'Hospitals added',
        },
    ];
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "Platform Overview" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Cross-tenant statistics and system health" })] }), _jsx("div", { className: "grid gap-4 md:grid-cols-2 lg:grid-cols-4", children: statCards.map((stat) => (_jsxs("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: [_jsxs("div", { className: "flex flex-row items-center justify-between space-y-0 pb-2", children: [_jsx("p", { className: "text-sm font-medium", children: stat.title }), _jsx(stat.icon, { className: "h-4 w-4 text-muted-foreground", weight: "duotone" })] }), _jsx("div", { className: "text-2xl font-bold", children: stat.value }), _jsx("p", { className: "text-xs text-muted-foreground", children: stat.description })] }, stat.title))) }), _jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [_jsxs("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: [_jsx("h3", { className: "text-base font-semibold mb-4", children: "Quick Actions" }), _jsx("p", { className: "text-sm text-muted-foreground mb-4", children: "Manage hospitals and users across the platform" }), _jsxs("div", { className: "flex gap-4", children: [_jsx("a", { href: "/platform/hospitals", className: "text-sm text-primary hover:underline", children: "View Hospitals \u2192" }), _jsx("a", { href: "/platform/users", className: "text-sm text-primary hover:underline", children: "View Users \u2192" })] })] }), _jsxs("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: [_jsx("h3", { className: "text-base font-semibold mb-4", children: "System Status" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "h-2 w-2 rounded-full bg-green-500" }), _jsx("span", { className: "text-sm", children: "All systems operational" })] }), _jsx("p", { className: "text-xs text-muted-foreground mt-2", children: "Platform running normally across all regions" })] })] })] }));
}
