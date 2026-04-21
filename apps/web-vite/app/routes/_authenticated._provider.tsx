import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "../components/shell/AppShell";
import { ROLE_ALLOWED } from "../components/shell/route-labels";
import { requireAuthorization } from "../lib/auth/route-guards";
import type { TenantSession } from "@khanect/data-layer";

interface RouteContext {
  session: TenantSession;
}

export const Route = createFileRoute("/_authenticated/_provider")({
  beforeLoad: async ({ context }) => {
    const { session } = context as RouteContext;
    const role = session.profile.role;
    // Provider layout accessible by: provider, admin
    if (!ROLE_ALLOWED.provider.includes(role)) {
      throw redirect({ to: "/login" as any, search: {} as any } as any);
    }
    // OpenFGA ReBAC route guard — shadow mode allows but logs; enforce mode blocks
    await requireAuthorization({
      userId: session.userId,
      tenantId: session.tenantId,
      action: "patient.read",
      resource: { type: "tenant", id: session.tenantId },
    });
    return { persona: "provider" as const };
  },
  component: ProviderLayout,
});

function ProviderLayout() {
  return <AppShell persona="provider" />;
}
