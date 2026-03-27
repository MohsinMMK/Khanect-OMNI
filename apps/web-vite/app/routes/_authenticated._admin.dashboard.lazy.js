import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { patientsListQueryOptions, staffListQueryOptions, } from '@khanect/data-layer';
import { createWebRuntime } from '../lib/data-layer/runtime';
const webRuntime = createWebRuntime();
export const Route = createLazyFileRoute('/_authenticated/_admin/dashboard')({
    component: DashboardPage,
});
function DashboardPage() {
    const { data: patientsResult } = useSuspenseQuery(patientsListQueryOptions(webRuntime));
    const { data: staffResult } = useSuspenseQuery(staffListQueryOptions(webRuntime));
    return (_jsxs("div", { className: "p-4 space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold", children: "Admin Dashboard" }), _jsx("p", { className: "text-gray-600", children: "Real-time hospital operations at a glance." })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsxs(Link, { to: "/patients", className: "block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow", children: [_jsx("h2", { className: "text-lg font-medium text-gray-900", children: "Patients" }), _jsx("p", { className: "text-3xl font-bold text-blue-600 mt-2", children: patientsResult?.patients.length ?? 0 }), _jsx("p", { className: "text-sm text-gray-500 mt-1", children: "Total registered patients" })] }), _jsxs(Link, { to: "/staff", className: "block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow", children: [_jsx("h2", { className: "text-lg font-medium text-gray-900", children: "Staff" }), _jsx("p", { className: "text-3xl font-bold text-green-600 mt-2", children: staffResult?.staff.length ?? 0 }), _jsx("p", { className: "text-sm text-gray-500 mt-1", children: "Active staff members" })] }), _jsxs(Link, { to: "/schedule", className: "block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow", children: [_jsx("h2", { className: "text-lg font-medium text-gray-900", children: "Schedule" }), _jsx("p", { className: "text-3xl font-bold text-purple-600 mt-2", children: "View" }), _jsx("p", { className: "text-sm text-gray-500 mt-1", children: "Manage appointments" })] })] })] }));
}
