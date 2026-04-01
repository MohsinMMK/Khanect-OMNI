import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "../components/shell/AppShell";
import { RoleLayoutSkeleton } from "../components/shell/skeletons";
import { ROLE_ALLOWED } from "../components/shell/route-labels";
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
    return { persona: "provider" as const };
  },
  pendingComponent: () => <RoleLayoutSkeleton persona="provider" />,
  pendingMs: 200,
  component: ProviderLayout,
});

function ProviderLayout() {
  return <AppShell persona="provider" />;
}
