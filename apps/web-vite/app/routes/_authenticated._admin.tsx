import { createFileRoute, redirect } from "@tanstack/react-router";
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
      throw redirect({ to: "/login" });
    }
    // OpenFGA ReBAC route guard — identity from JWT middleware; enforce mode blocks
    await requireAuthorization({
      action: "patient.read",
      resource: { type: "tenant", id: session.tenantId },
    });
    return { persona: "admin" as const };
  },
});
