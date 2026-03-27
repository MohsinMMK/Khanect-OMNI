import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { fulfillmentBoardQueryOptions } from '../lib/server-fns/fulfillment';
import { ClipboardText, Warning, CheckCircle, Plus } from '@phosphor-icons/react';
export const Route = createLazyFileRoute('/_authenticated/_fulfillment/fulfillment')({
    component: FulfillmentBoardPage,
});
function FulfillmentBoardPage() {
    const { data: board } = useSuspenseQuery(fulfillmentBoardQueryOptions);
    const statCards = [
        {
            title: 'Pending Queue',
            value: board.stats.queue_count,
            icon: ClipboardText,
            description: 'Items awaiting processing',
            href: '/queue',
        },
        {
            title: 'Active Alerts',
            value: board.stats.alert_count,
            icon: Warning,
            description: 'Requires attention',
            href: '/alerts',
        },
        {
            title: 'Completed Today',
            value: board.stats.completed_today,
            icon: CheckCircle,
            description: 'Items processed',
            href: '/fulfillment/schedule',
        },
    ];
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "Fulfillment Center" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Audit-first Kanban for pharmacy, lab, and supply operations" })] }), _jsxs("button", { className: "inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90", children: [_jsx(Plus, { className: "h-4 w-4" }), "New Order"] })] }), board.warning && (_jsx("div", { className: "rounded-lg border border-warning/50 bg-warning/10 px-4 py-3 text-sm text-warning", children: board.warning })), _jsx("div", { className: "grid gap-4 md:grid-cols-3", children: statCards.map((stat) => (_jsxs(Link, { to: stat.href, className: "rounded-xl border bg-card p-6 shadow-sm hover:shadow-md transition-shadow", children: [_jsxs("div", { className: "flex flex-row items-center justify-between space-y-0 pb-2", children: [_jsx("p", { className: "text-sm font-medium", children: stat.title }), _jsx(stat.icon, { className: "h-4 w-4 text-muted-foreground", weight: "duotone" })] }), _jsx("div", { className: "text-2xl font-bold", children: stat.value }), _jsx("p", { className: "text-xs text-muted-foreground", children: stat.description })] }, stat.title))) }), _jsxs("div", { className: "grid gap-4 md:grid-cols-2", children: [_jsxs("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: [_jsx("h3", { className: "text-base font-semibold mb-4", children: "Recent Queue Items" }), board.recent_queue.length === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "No recent queue items" })) : (_jsx("div", { className: "space-y-3", children: board.recent_queue.map((item) => (_jsxs("div", { className: "flex items-center justify-between py-2 border-b last:border-0", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium", children: item.patient_name }), _jsx("p", { className: "text-xs text-muted-foreground", children: item.description })] }), _jsx("span", { className: `inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${item.priority === 'stat' ? 'bg-destructive/10 text-destructive' :
                                                item.priority === 'urgent' ? 'bg-warning/10 text-warning' :
                                                    'bg-muted text-muted-foreground'}`, children: item.priority })] }, item.id))) })), _jsx(Link, { to: "/queue", className: "text-sm text-primary hover:underline mt-4 inline-block", children: "View all queue \u2192" })] }), _jsxs("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: [_jsx("h3", { className: "text-base font-semibold mb-4", children: "Active Alerts" }), board.recent_alerts.length === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "No active alerts" })) : (_jsx("div", { className: "space-y-3", children: board.recent_alerts.map((alert) => (_jsxs("div", { className: "flex items-center justify-between py-2 border-b last:border-0", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium", children: alert.title }), _jsx("p", { className: "text-xs text-muted-foreground capitalize", children: alert.type.replace('_', ' ') })] }), _jsx("span", { className: `inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${alert.type === 'low_stock' ? 'bg-warning/10 text-warning' :
                                                alert.type === 'urgent_order' ? 'bg-destructive/10 text-destructive' :
                                                    'bg-muted text-muted-foreground'}`, children: alert.type.replace('_', ' ') })] }, alert.id))) })), _jsx(Link, { to: "/alerts", className: "text-sm text-primary hover:underline mt-4 inline-block", children: "View all alerts \u2192" })] })] })] }));
}
