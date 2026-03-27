import { jsx as _jsx } from "react/jsx-runtime";
import { createFileRoute, redirect } from '@tanstack/react-router';
import { AppShell } from '../components/shell/AppShell';
import { RoleLayoutSkeleton } from '../components/shell/skeletons';
import { ROLE_ALLOWED } from '../components/shell/route-labels';
export const Route = createFileRoute('/_authenticated/_facilities')({
    beforeLoad: async ({ context }) => {
        const { session } = context;
        const role = session.profile.role;
        // Facilities layout accessible by: staff, admin
        if (!ROLE_ALLOWED.facilities.includes(role)) {
            throw redirect({ to: '/login' });
        }
        return { persona: 'facilities' };
    },
    pendingComponent: () => _jsx(RoleLayoutSkeleton, { persona: "facilities" }),
    pendingMs: 200,
    component: FacilitiesLayout,
});
function FacilitiesLayout() {
    return _jsx(AppShell, { persona: "facilities" });
}
