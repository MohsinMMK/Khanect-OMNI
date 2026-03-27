import { jsx as _jsx } from "react/jsx-runtime";
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { getTenantSessionServerFn } from '../lib/server-fns/tenant';
import { AuthenticatedSkeleton } from '../components/shell/skeletons';
import { AuthErrorComponent } from '../components/shell/error-components';
export const Route = createFileRoute('/_authenticated')({
    beforeLoad: async () => {
        // Resolve the authenticated tenant session on the server.
        // getTenantSessionServerFn throws a redirect to /login when the user
        // is not authenticated — no mock auth remains here.
        const session = await getTenantSessionServerFn();
        return { session };
    },
    pendingComponent: AuthenticatedSkeleton,
    pendingMs: 200,
    errorComponent: AuthErrorComponent,
    component: AuthenticatedLayout,
});
function AuthenticatedLayout() {
    // Just render Outlet — chrome is handled by role layouts
    return _jsx(Outlet, {});
}
