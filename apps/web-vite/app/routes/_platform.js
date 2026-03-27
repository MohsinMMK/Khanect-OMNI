import { jsx as _jsx } from "react/jsx-runtime";
import { createFileRoute, redirect } from '@tanstack/react-router';
import { getTenantSessionServerFn } from '../lib/server-fns/tenant';
import { PlatformSkeleton } from '../components/shell/skeletons';
import { PlatformShell } from '../components/shell/PlatformShell';
export const Route = createFileRoute('/_platform')({
    beforeLoad: async () => {
        try {
            const session = await getTenantSessionServerFn();
            if (!session.profile.isSuperAdmin) {
                throw redirect({ to: '/login' });
            }
            return { session };
        }
        catch (error) {
            if (error && typeof error === 'object' && 'to' in error) {
                throw error;
            }
            throw redirect({ to: '/login' });
        }
    },
    pendingComponent: PlatformSkeleton,
    pendingMs: 200,
    component: PlatformLayout,
});
function PlatformLayout() {
    return _jsx(PlatformShell, {});
}
