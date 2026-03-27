import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { facilitiesAlertsQueryOptions } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
import { Warning, WarningCircle, CheckCircle, Info } from '@phosphor-icons/react';
const webRuntime = createWebRuntime();
export const Route = createLazyFileRoute('/_authenticated/_facilities/facilities/alerts')({
    component: FacilitiesAlertsPage,
});
function FacilitiesAlertsPage() {
    const { data } = useSuspenseQuery(facilitiesAlertsQueryOptions(webRuntime));
    const severityIcon = (severity) => {
        switch (severity) {
            case 'critical':
                return _jsx(Warning, { className: "h-5 w-5 text-red-600", weight: "fill" });
            case 'warning':
                return _jsx(WarningCircle, { className: "h-5 w-5 text-orange-600", weight: "fill" });
            default:
                return _jsx(Info, { className: "h-5 w-5 text-blue-600", weight: "fill" });
        }
    };
    const severityClass = (severity) => {
        switch (severity) {
            case 'critical':
                return 'border-red-200 bg-red-50';
            case 'warning':
                return 'border-orange-200 bg-orange-50';
            default:
                return 'border-blue-200 bg-blue-50';
        }
    };
    const unresolvedAlerts = data.alerts.filter((a) => !a.resolved);
    const resolvedAlerts = data.alerts.filter((a) => a.resolved);
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "Alerts" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Priority notifications and warnings for facilities staff" })] }), data.warning && (_jsxs("div", { className: "rounded-lg border border-yellow-200 bg-yellow-50 p-4 flex items-center gap-3", children: [_jsx(WarningCircle, { className: "h-5 w-5 text-yellow-600" }), _jsx("p", { className: "text-sm text-yellow-800", children: data.warning })] })), unresolvedAlerts.length > 0 && (_jsxs("div", { className: "space-y-4", children: [_jsxs("h2", { className: "text-lg font-medium flex items-center gap-2", children: [_jsx(Warning, { className: "h-5 w-5 text-red-600" }), "Active Alerts (", unresolvedAlerts.length, ")"] }), unresolvedAlerts.map((alert) => (_jsx("div", { className: `rounded-xl border p-6 shadow-sm ${severityClass(alert.severity)}`, children: _jsxs("div", { className: "flex items-start gap-4", children: [severityIcon(alert.severity), _jsxs("div", { className: "flex-1", children: [_jsx("h3", { className: "font-semibold", children: alert.title }), _jsxs("p", { className: "text-sm text-muted-foreground mt-1", children: ["Created: ", new Date(alert.created_at).toLocaleString()] })] }), _jsx("span", { className: `px-3 py-1 rounded-full text-xs font-medium ${alert.severity === 'critical'
                                        ? 'bg-red-100 text-red-800'
                                        : alert.severity === 'warning'
                                            ? 'bg-orange-100 text-orange-800'
                                            : 'bg-blue-100 text-blue-800'}`, children: alert.severity })] }) }, alert.id)))] })), resolvedAlerts.length > 0 && (_jsxs("div", { className: "space-y-4", children: [_jsxs("h2", { className: "text-lg font-medium flex items-center gap-2", children: [_jsx(CheckCircle, { className: "h-5 w-5 text-green-600" }), "Resolved (", resolvedAlerts.length, ")"] }), resolvedAlerts.map((alert) => (_jsx("div", { className: "rounded-xl border bg-muted/30 p-6 opacity-75", children: _jsxs("div", { className: "flex items-center gap-4", children: [_jsx(CheckCircle, { className: "h-5 w-5 text-green-600" }), _jsxs("div", { className: "flex-1", children: [_jsx("h3", { className: "font-medium", children: alert.title }), _jsxs("p", { className: "text-sm text-muted-foreground", children: ["Created: ", new Date(alert.created_at).toLocaleString()] })] }), _jsx("span", { className: "px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800", children: "Resolved" })] }) }, alert.id)))] })), data.alerts.length === 0 && (_jsxs("div", { className: "rounded-xl border bg-card p-12 text-center", children: [_jsx(CheckCircle, { className: "h-12 w-12 text-green-600 mx-auto mb-4" }), _jsx("h3", { className: "text-lg font-medium", children: "All Clear" }), _jsx("p", { className: "text-muted-foreground mt-2", children: "No active alerts at the moment." })] }))] }));
}
