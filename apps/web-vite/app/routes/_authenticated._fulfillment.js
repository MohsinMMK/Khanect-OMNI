import { jsx as _jsx } from "react/jsx-runtime";
import { createFileRoute, redirect } from '@tanstack/react-router';
import { AppShell } from '../components/shell/AppShell';
import { RoleLayoutSkeleton } from '../components/shell/skeletons';
import { ROLE_ALLOWED } from '../components/shell/route-labels';
export const Route = createFileRoute('/_authenticated/_fulfillment')({
    beforeLoad: async ({ context }) => {
        const { session } = context;
        const role = session.profile.role;
        // Fulfillment layout accessible by: staff, admin, provider
        if (!ROLE_ALLOWED.fulfillment.includes(role)) {
            throw redirect({ to: '/login' });
        }
        return { persona: 'fulfillment' };
    },
    pendingComponent: () => _jsx(RoleLayoutSkeleton, { persona: "fulfillment" }),
    pendingMs: 200,
    component: FulfillmentLayout,
});
function FulfillmentLayout() {
    return _jsx(AppShell, { persona: "fulfillment" });
}
