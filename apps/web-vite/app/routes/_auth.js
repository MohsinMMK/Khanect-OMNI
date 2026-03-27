import { jsx as _jsx } from "react/jsx-runtime";
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { AuthSkeleton } from '../components/shell/skeletons';
export const Route = createFileRoute('/_auth')({
    component: AuthLayout,
    pendingComponent: AuthSkeleton,
    pendingMs: 200,
});
function AuthLayout() {
    return (_jsx("div", { className: "bg-background min-h-svh flex items-center justify-center p-4", children: _jsx("div", { className: "max-w-sm w-full rounded-3xl border border-border bg-card shadow-soft", children: _jsx(Outlet, {}) }) }));
}
