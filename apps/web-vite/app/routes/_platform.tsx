import { createFileRoute, redirect } from "@tanstack/react-router";
import { getBrowserTenantSession } from "../lib/auth/browser-session";
import { PlatformSkeleton } from "../components/shell/skeletons";
import { PlatformShell } from "../components/shell/PlatformShell";

export const Route = createFileRoute("/_platform")({
  beforeLoad: async () => {
    try {
      const session = await getBrowserTenantSession();
      if (!session) {
        throw redirect({ to: "/login" as any, search: {} as any } as any);
      }
      if (!session.profile.isSuperAdmin) {
        throw redirect({ to: "/login" as any, search: {} as any } as any);
      }
      return { session };
    } catch (error) {
      if (error && typeof error === "object" && "to" in error) {
        throw error;
      }
      throw redirect({ to: "/login" as any, search: {} as any } as any);
    }
  },
  pendingComponent: PlatformSkeleton,
  pendingMs: 200,
  component: PlatformLayout,
});

function PlatformLayout() {
  return <PlatformShell />;
}
