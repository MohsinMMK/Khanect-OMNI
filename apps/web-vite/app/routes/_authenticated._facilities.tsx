import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "../components/shell/AppShell";
import { ROLE_ALLOWED } from "../components/shell/route-labels";
import { requireAuthorization } from "../lib/auth/route-guards";
import type { TenantSession } from "@khanect/data-layer";

interface RouteContext {
  session: TenantSession;
}

export const Route = createFileRoute("/_authenticated/_facilities")({
  beforeLoad: async ({ context }) => {
    const { session } = context as RouteContext;
    const role = session.profile.role;
    // Facilities layout accessible by: staff, admin
    if (!ROLE_ALLOWED.facilities.includes(role)) {
      throw redirect({ to: "/login" as any, search: {} as any } as any);
    }
    // OpenFGA ReBAC route guard — shadow mode allows but logs; enforce mode blocks
    await requireAuthorization({
      userId: session.userId,
      tenantId: session.tenantId,
      action: "facilities.read",
      resource: { type: "tenant", id: session.tenantId },
    });
    return { persona: "facilities" as const };
  },
  component: FacilitiesLayout,
});

function FacilitiesLayout() {
  return <AppShell persona="facilities" />;
}
