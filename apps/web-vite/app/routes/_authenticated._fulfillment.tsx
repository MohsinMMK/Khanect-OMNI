import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "../components/shell/AppShell";
import { ROLE_ALLOWED } from "../components/shell/route-labels";
import { requireAuthorization } from "../lib/auth/route-guards";
import type { TenantSession } from "@khanect/data-layer";

interface RouteContext {
  session: TenantSession;
}

export const Route = createFileRoute("/_authenticated/_fulfillment")({
  beforeLoad: async ({ context }) => {
    const { session } = context as RouteContext;
    const role = session.profile.role;
    // Fulfillment layout accessible by: staff, admin, provider
    if (!ROLE_ALLOWED.fulfillment.includes(role)) {
      throw redirect({ to: "/login" as any, search: {} as any } as any);
    }
    // OpenFGA ReBAC route guard — shadow mode allows but logs; enforce mode blocks
    await requireAuthorization({
      userId: session.userId,
      tenantId: session.tenantId,
      action: "fulfillment.read",
      resource: { type: "tenant", id: session.tenantId },
    });
    return { persona: "fulfillment" as const };
  },
  component: FulfillmentLayout,
});

function FulfillmentLayout() {
  return <AppShell persona="fulfillment" />;
}
