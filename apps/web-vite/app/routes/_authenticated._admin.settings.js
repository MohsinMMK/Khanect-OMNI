import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createFileRoute } from '@tanstack/react-router';
// Minimal loader - just session from context
export const Route = createFileRoute('/_authenticated/_admin/settings')({
    component: SettingsPage,
});
function SettingsPage() {
    return (_jsxs("div", { className: "p-4 space-y-4", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold", children: "Settings" }), _jsx("p", { className: "text-gray-600", children: "Manage your account and preferences" })] }), _jsxs("div", { className: "bg-white rounded-lg shadow p-6", children: [_jsx("h2", { className: "text-lg font-medium mb-4", children: "Account Settings" }), _jsx("p", { className: "text-gray-600", children: "Settings form will be implemented here." })] })] }));
}
