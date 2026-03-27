import { jsx as _jsx } from "react/jsx-runtime";
import { createFileRoute, redirect } from '@tanstack/react-router';
import { AppShell } from '../components/shell/AppShell';
import { RoleLayoutSkeleton } from '../components/shell/skeletons';
import { ROLE_ALLOWED } from '../components/shell/route-labels';
export const Route = createFileRoute('/_authenticated/_provider')({
    beforeLoad: async ({ context }) => {
        const { session } = context;
        const role = session.profile.role;
        // Provider layout accessible by: provider, admin
        if (!ROLE_ALLOWED.provider.includes(role)) {
            throw redirect({ to: '/login' });
        }
        return { persona: 'provider' };
    },
    pendingComponent: () => _jsx(RoleLayoutSkeleton, { persona: "provider" }),
    pendingMs: 200,
    component: ProviderLayout,
});
function ProviderLayout() {
    return _jsx(AppShell, { persona: "provider" });
}
