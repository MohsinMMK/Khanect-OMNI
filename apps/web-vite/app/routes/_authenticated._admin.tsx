import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "../components/shell/AppShell";
import { ROLE_ALLOWED } from "../components/shell/route-labels";
import { requireAuthorization } from "../lib/auth/route-guards";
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
    // OpenFGA ReBAC route guard — shadow mode allows but logs; enforce mode blocks
    await requireAuthorization({
      userId: session.userId,
      tenantId: session.tenantId,
      action: "patient.read",
      resource: { type: "tenant", id: session.tenantId },
    });
    return { persona: "admin" as const };
  },
  component: AdminLayout,
});

function AdminLayout() {
  return <AppShell persona="admin" />;
}
