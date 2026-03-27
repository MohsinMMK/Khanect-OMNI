import { jsx as _jsx } from "react/jsx-runtime";
import { createFileRoute, redirect } from '@tanstack/react-router';
import { AppShell } from '../components/shell/AppShell';
import { RoleLayoutSkeleton } from '../components/shell/skeletons';
import { ROLE_ALLOWED } from '../components/shell/route-labels';
export const Route = createFileRoute('/_authenticated/_admin')({
    beforeLoad: async ({ context }) => {
        const { session } = context;
        const role = session.profile.role;
        // Admin layout accessible by: admin, provider, staff (same as Next.js /dashboard role map)
        if (!ROLE_ALLOWED.admin.includes(role)) {
            throw redirect({ to: '/login' });
        }
        return { persona: 'admin' };
    },
    pendingComponent: () => _jsx(RoleLayoutSkeleton, { persona: "admin" }),
    pendingMs: 200,
    component: AdminLayout,
});
function AdminLayout() {
    return _jsx(AppShell, { persona: "admin" });
}
