import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "../components/shell/AppShell";
import { RoleLayoutSkeleton } from "../components/shell/skeletons";
import { ROLE_ALLOWED } from "../components/shell/route-labels";
import type { TenantSession } from "@khanect/data-layer";

interface RouteContext {
  session: TenantSession;
}

export const Route = createFileRoute("/_authenticated/_admin")({
  beforeLoad: async ({ context }) => {
    const { session } = context as RouteContext;
    const role = session.profile.role;
    // Admin layout accessible by: admin, provider, staff (same as Next.js /dashboard role map)
    if (!ROLE_ALLOWED.admin.includes(role)) {
      throw redirect({ to: "/login" as any, search: {} as any } as any);
    }
    return { persona: "admin" as const };
  },
  pendingComponent: () => <RoleLayoutSkeleton persona="admin" />,
  pendingMs: 200,
  component: AdminLayout,
});

function AdminLayout() {
  return <AppShell persona="admin" />;
}
