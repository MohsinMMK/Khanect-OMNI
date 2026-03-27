import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { fulfillmentQueueQueryOptions } from '../lib/server-fns/fulfillment';
import { ClipboardText, CheckCircle, Clock, User, Plus, Funnel } from '@phosphor-icons/react';
import { useState } from 'react';
export const Route = createLazyFileRoute('/_authenticated/_fulfillment/queue')({
    component: FulfillmentQueuePage,
});
function FulfillmentQueuePage() {
    const { data: queueResult } = useSuspenseQuery(fulfillmentQueueQueryOptions);
    const [filterStatus, setFilterStatus] = useState('all');
    const filteredItems = queueResult.items.filter((item) => {
        if (filterStatus === 'all')
            return true;
        return item.status === filterStatus;
    });
    const pendingCount = queueResult.items.filter((i) => i.status === 'pending').length;
    const inProgressCount = queueResult.items.filter((i) => i.status === 'in_progress').length;
    const completedCount = queueResult.items.filter((i) => i.status === 'completed').length;
    const getTypeIcon = (type) => {
        switch (type) {
            case 'pharmacy':
                return '💊';
            case 'lab':
                return '🧪';
            case 'diagnostic':
                return '🔬';
            default:
                return '📋';
        }
    };
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "Service Queue" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Batch process pending orders and requests" })] }), _jsxs("button", { className: "inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90", children: [_jsx(Plus, { className: "h-4 w-4" }), "Add to Queue"] })] }), queueResult.warning && (_jsx("div", { className: "rounded-lg border border-warning/50 bg-warning/10 px-4 py-3 text-sm text-warning", children: queueResult.warning })), _jsxs("div", { className: "grid gap-4 md:grid-cols-4", children: [_jsx("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-muted-foreground", children: "Total" }), _jsx("p", { className: "text-2xl font-bold", children: queueResult.items.length })] }), _jsx(ClipboardText, { className: "h-8 w-8 text-muted-foreground", weight: "duotone" })] }) }), _jsx("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-muted-foreground", children: "Pending" }), _jsx("p", { className: "text-2xl font-bold", children: pendingCount })] }), _jsx(Clock, { className: "h-8 w-8 text-warning", weight: "duotone" })] }) }), _jsx("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-muted-foreground", children: "In Progress" }), _jsx("p", { className: "text-2xl font-bold", children: inProgressCount })] }), _jsx(User, { className: "h-8 w-8 text-primary", weight: "duotone" })] }) }), _jsx("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-muted-foreground", children: "Completed" }), _jsx("p", { className: "text-2xl font-bold", children: completedCount })] }), _jsx(CheckCircle, { className: "h-8 w-8 text-green-500", weight: "duotone" })] }) })] }), _jsxs("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsx("h2", { className: "text-lg font-semibold", children: "Queue Items" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Funnel, { className: "h-4 w-4 text-muted-foreground" }), _jsxs("select", { value: filterStatus, onChange: (e) => setFilterStatus(e.target.value), className: "text-sm border rounded-lg px-3 py-1.5 bg-background", children: [_jsx("option", { value: "all", children: "All Status" }), _jsx("option", { value: "pending", children: "Pending" }), _jsx("option", { value: "in_progress", children: "In Progress" }), _jsx("option", { value: "completed", children: "Completed" }), _jsx("option", { value: "cancelled", children: "Cancelled" })] })] })] }), filteredItems.length === 0 ? (_jsxs("div", { className: "text-center py-12", children: [_jsx(ClipboardText, { className: "h-12 w-12 text-muted-foreground mx-auto mb-4", weight: "duotone" }), _jsx("h3", { className: "text-lg font-semibold", children: "No items in queue" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Add items to get started" })] })) : (_jsx("div", { className: "space-y-3", children: filteredItems.map((item) => (_jsxs("div", { className: "flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsx("span", { className: "text-2xl", children: getTypeIcon(item.type) }), _jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium", children: item.patient_name }), _jsxs("p", { className: "text-xs text-muted-foreground capitalize", children: [item.type, " \u2022 ", item.description.slice(0, 50), item.description.length > 50 ? '...' : ''] })] })] }), _jsxs("div", { className: "flex items-center gap-4", children: [_jsx("span", { className: `inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${item.priority === 'stat' ? 'bg-destructive/10 text-destructive' :
                                                item.priority === 'urgent' ? 'bg-warning/10 text-warning' :
                                                    'bg-muted text-muted-foreground'}`, children: item.priority }), _jsx("span", { className: `inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${item.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                item.status === 'in_progress' ? 'bg-primary/10 text-primary' :
                                                    item.status === 'cancelled' ? 'bg-destructive/10 text-destructive' :
                                                        'bg-muted text-muted-foreground'}`, children: item.status.replace('_', ' ') }), _jsx("span", { className: "text-xs text-muted-foreground", children: new Date(item.created_at).toLocaleDateString() })] })] }, item.id))) }))] })] }));
}
