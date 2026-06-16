import { createFileRoute, isRedirect, redirect } from "@tanstack/react-router";
import { NotFoundComponent } from "../components/shell/error-components";

function PlatformAuthLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        <p className="text-sm text-muted-foreground">Checking platform access...</p>
      </div>
    </div>
  );
}

function platformDevLog(message: string, data?: unknown) {
  if (import.meta.env.DEV) console.log(`[auth] _platform ${message}`, data ?? "");
}

export const Route = createFileRoute("/_platform")({
  beforeLoad: async () => {
    platformDevLog("beforeLoad starting...");

    try {
      const { getBrowserTenantSession } = await import("../lib/auth/browser-session");
      const session = await getBrowserTenantSession();
      platformDevLog("session result:", {
        hasSession: !!session,
        isSuperAdmin: session?.profile?.isSuperAdmin,
      });

      if (!session) {
        platformDevLog("No session, redirecting to login");
        throw redirect({ to: "/login" });
      }

      if (!session.profile.isSuperAdmin) {
        platformDevLog("User is not super admin, redirecting to login");
        throw redirect({ to: "/login" });
      }

      platformDevLog("Access granted");
      return { session };
    } catch (error) {
      // Re-throw intentional redirects; treat anything else as a session-
      // resolution failure and bounce to /login.
      if (isRedirect(error)) throw error;

      console.error("[auth] _platform Error during auth check:", error);
      throw redirect({ to: "/login" });
    }
  },
  pendingComponent: PlatformAuthLoading,
  notFoundComponent: NotFoundComponent,
});
