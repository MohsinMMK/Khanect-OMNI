import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "../components/shell/AppShell";
import { RoleLayoutSkeleton } from "../components/shell/skeletons";
import { ROLE_ALLOWED } from "../components/shell/route-labels";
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
    return { persona: "fulfillment" as const };
  },
  pendingComponent: () => <RoleLayoutSkeleton persona="fulfillment" />,
  pendingMs: 200,
  component: FulfillmentLayout,
});

function FulfillmentLayout() {
  return <AppShell persona="fulfillment" />;
}
