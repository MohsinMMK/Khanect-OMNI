import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { complianceListQueryOptions } from '../lib/server-fns/compliance';
export const Route = createLazyFileRoute('/_authenticated/_admin/compliance')({
    component: CompliancePage,
});
function CompliancePage() {
    const { data } = useSuspenseQuery(complianceListQueryOptions);
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "Compliance" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Monitor DPDP and ABDM compliance" })] }), data.warning && (_jsx("div", { className: "rounded-lg bg-yellow-50 p-4 text-yellow-800", children: data.warning })), data.items.length === 0 ? (_jsx("div", { className: "rounded-xl border bg-card p-12 shadow-sm", children: _jsxs("div", { className: "flex flex-col items-center justify-center text-center", children: [_jsx("h3", { className: "text-lg font-semibold", children: "No compliance items" }), _jsx("p", { className: "text-sm text-muted-foreground mt-1", children: "Compliance items will appear here." })] }) })) : (_jsx("div", { className: "rounded-xl border bg-card shadow-sm", children: _jsx("div", { className: "divide-y", children: data.items.map((item) => (_jsxs("div", { className: "p-4", children: [_jsxs("div", { className: "flex items-center justify-between mb-1", children: [_jsx("h3", { className: "font-medium", children: item.title }), _jsx("span", { className: `inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${item.status === 'compliant'
                                            ? 'bg-green-100 text-green-800'
                                            : item.status === 'non_compliant'
                                                ? 'bg-red-100 text-red-800'
                                                : 'bg-yellow-100 text-yellow-800'}`, children: item.status.replace('_', ' ') })] }), _jsx("p", { className: "text-sm text-muted-foreground mb-2", children: item.category }), _jsxs("div", { className: "flex items-center gap-4 text-xs text-muted-foreground", children: [_jsxs("span", { children: ["Last checked: ", new Date(item.lastChecked).toLocaleDateString()] }), _jsxs("span", { children: ["Due: ", item.dueDate] })] })] }, item.id))) }) }))] }));
}
