import { createFileRoute, redirect } from "@tanstack/react-router";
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
      throw redirect({ to: "/login" });
    }
    // OpenFGA ReBAC route guard — identity from JWT middleware; enforce mode blocks
    await requireAuthorization({
      action: "facilities.read",
      resource: { type: "tenant", id: session.tenantId },
    });
    return { persona: "facilities" as const };
  },
});
