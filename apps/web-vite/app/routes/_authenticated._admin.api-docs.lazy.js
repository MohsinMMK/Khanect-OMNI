import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
export const Route = createLazyFileRoute('/_authenticated/_admin/api-docs')({
    component: APIDocsPage,
});
function APIDocsPage() {
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "API Documentation" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Reference documentation for the Khanect API" })] }), _jsx("div", { className: "rounded-xl border bg-card p-8 shadow-sm", children: _jsxs("div", { className: "space-y-6", children: [_jsxs("section", { children: [_jsx("h2", { className: "text-lg font-semibold mb-3", children: "Authentication" }), _jsx("p", { className: "text-sm text-muted-foreground mb-3", children: "All API requests require authentication via JWT bearer token in the Authorization header." }), _jsxs("code", { className: "block bg-muted rounded-lg p-3 text-sm", children: ["Authorization: Bearer ", '<your-jwt-token>'] })] }), _jsxs("section", { children: [_jsx("h2", { className: "text-lg font-semibold mb-3", children: "Base URL" }), _jsx("code", { className: "block bg-muted rounded-lg p-3 text-sm", children: "https://api.khanect.com/v1" })] }), _jsxs("section", { children: [_jsx("h2", { className: "text-lg font-semibold mb-3", children: "Endpoints" }), _jsxs("div", { className: "space-y-3", children: [_jsx(Endpoint, { method: "GET", path: "/patients", description: "List all patients" }), _jsx(Endpoint, { method: "POST", path: "/patients", description: "Create a new patient" }), _jsx(Endpoint, { method: "GET", path: "/appointments", description: "List appointments" }), _jsx(Endpoint, { method: "POST", path: "/appointments", description: "Create appointment" }), _jsx(Endpoint, { method: "GET", path: "/billing/invoices", description: "List invoices" }), _jsx(Endpoint, { method: "GET", path: "/compliance/items", description: "List compliance items" })] })] }), _jsxs("section", { children: [_jsx("h2", { className: "text-lg font-semibold mb-3", children: "Coming Soon" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Interactive API explorer with OpenAPI/Swagger documentation will be available in a future release." })] })] }) })] }));
}
function Endpoint({ method, path, description, }) {
    const methodColors = {
        GET: 'bg-blue-100 text-blue-800',
        POST: 'bg-green-100 text-green-800',
        PUT: 'bg-yellow-100 text-yellow-800',
        DELETE: 'bg-red-100 text-red-800',
        PATCH: 'bg-purple-100 text-purple-800',
    };
    return (_jsxs("div", { className: "flex items-center gap-3 p-3 bg-muted rounded-lg", children: [_jsx("span", { className: `px-2 py-0.5 rounded text-xs font-medium ${methodColors[method] ?? 'bg-gray-100'}`, children: method }), _jsx("code", { className: "text-sm font-mono", children: path }), _jsx("span", { className: "text-sm text-muted-foreground ml-auto", children: description })] }));
}
