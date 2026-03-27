import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRouter } from '@tanstack/react-router';
import { WarningCircle, LockSimple, XCircle } from '@phosphor-icons/react';
import { cn } from "@khanect/ui/lib/utils";
/**
 * Error boundary components for TanStack Router.
 *
 * RootErrorComponent: Full-page fallback for unrecoverable errors.
 * AuthErrorComponent: Session resolution failures.
 * RouteErrorCard: In-page error within shell chrome.
 */
// Generate a correlation ID for error tracking
function generateCorrelationId() {
    return `err_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}
// Global fallback for __root.tsx - catches unrecoverable errors
export function RootErrorComponent(_props) {
    const correlationId = generateCorrelationId();
    return (_jsx("div", { className: "min-h-svh flex items-center justify-center bg-background p-4", children: _jsxs("div", { className: "max-w-md w-full text-center", children: [_jsx(WarningCircle, { className: "size-12 text-destructive mx-auto mb-4" }), _jsx("h1", { className: "text-xl font-semibold", children: "Something went wrong" }), _jsx("p", { className: "text-sm text-muted-foreground mt-2", children: "An unexpected error occurred. Reload the page or contact support." }), _jsxs("p", { className: "font-mono text-xs text-muted-foreground mt-1", children: ["ID: ", correlationId] }), _jsx("button", { type: "button", onClick: () => window.location.reload(), className: cn("mt-4 inline-flex items-center justify-center rounded-md px-4 py-2", "bg-primary text-primary-foreground text-sm font-medium", "hover:bg-primary/90 transition-colors"), children: "Reload page" })] }) }));
}
// Auth error component for _authenticated.tsx
export function AuthErrorComponent() {
    const router = useRouter();
    return (_jsx("div", { className: "min-h-svh flex items-center justify-center bg-background p-4", children: _jsxs("div", { className: "max-w-sm w-full text-center", children: [_jsx(LockSimple, { className: "size-10 text-destructive mx-auto mb-3" }), _jsx("h1", { className: "text-lg font-semibold", children: "Session could not be loaded" }), _jsx("p", { className: "text-sm text-muted-foreground mt-2", children: "Check your connection and try again." }), _jsx("button", { type: "button", onClick: () => router.invalidate(), className: cn("mt-4 inline-flex items-center justify-center rounded-md px-4 py-2", "bg-primary text-primary-foreground text-sm font-medium", "hover:bg-primary/90 transition-colors"), children: "Try again" })] }) }));
}
// Not found component for 404s
export function NotFoundComponent() {
    const router = useRouter();
    return (_jsx("div", { className: "min-h-svh flex items-center justify-center bg-background p-4", children: _jsxs("div", { className: "max-w-sm w-full text-center", children: [_jsx("h1", { className: "text-xl font-semibold", children: "Page not found" }), _jsx("p", { className: "text-sm text-muted-foreground mt-2", children: "The page you're looking for doesn't exist." }), _jsx("button", { type: "button", onClick: () => router.navigate({ to: '/dashboard' }), className: cn("mt-4 inline-flex items-center justify-center rounded-md px-4 py-2", "bg-primary text-primary-foreground text-sm font-medium", "hover:bg-primary/90 transition-colors"), children: "Go to dashboard" })] }) }));
}
// In-page error card for route-specific errors
export function RouteErrorCard({ error, title = "Error loading content" }) {
    const router = useRouter();
    return (_jsxs("div", { className: "rounded-2xl border border-destructive/20 bg-destructive/5 p-6", children: [_jsx(XCircle, { className: "size-8 text-destructive mb-2" }), _jsx("h2", { className: "text-base font-semibold text-destructive", children: title }), _jsx("p", { className: "text-sm text-muted-foreground mt-1", children: error.message || "An unexpected error occurred." }), _jsx("button", { type: "button", onClick: () => router.history.back(), className: "text-sm text-primary hover:underline mt-3", children: "Go back" })] }));
}
