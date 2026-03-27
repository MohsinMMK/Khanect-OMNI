import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { billingListQueryOptions } from '../lib/server-fns/billing';
export const Route = createLazyFileRoute('/_authenticated/_admin/billing')({
    component: BillingPage,
});
function BillingPage() {
    const { data } = useSuspenseQuery(billingListQueryOptions);
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "Billing" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Manage invoices and payments" })] }), data.warning && (_jsx("div", { className: "rounded-lg bg-yellow-50 p-4 text-yellow-800", children: data.warning })), data.records.length === 0 ? (_jsx("div", { className: "rounded-xl border bg-card p-12 shadow-sm", children: _jsxs("div", { className: "flex flex-col items-center justify-center text-center", children: [_jsx("h3", { className: "text-lg font-semibold", children: "No billing records" }), _jsx("p", { className: "text-sm text-muted-foreground mt-1", children: "Billing records will appear here." })] }) })) : (_jsx("div", { className: "rounded-xl border bg-card shadow-sm", children: _jsx("div", { className: "divide-y", children: data.records.map((record) => (_jsxs("div", { className: "p-4 flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "font-medium", children: record.patientName }), _jsx("p", { className: "text-sm text-muted-foreground", children: record.description ?? 'No description' })] }), _jsxs("div", { className: "text-right", children: [_jsxs("p", { className: "font-medium", children: ["\u20B9", record.amount.toFixed(2)] }), _jsx("span", { className: `inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${record.status === 'paid'
                                            ? 'bg-green-100 text-green-800'
                                            : record.status === 'overdue'
                                                ? 'bg-red-100 text-red-800'
                                                : 'bg-yellow-100 text-yellow-800'}`, children: record.status })] })] }, record.id))) }) }))] }));
}
