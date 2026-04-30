import { createFileRoute, redirect } from "@tanstack/react-router";
import { getBrowserTenantSession } from "../lib/auth/browser-session";
import { PlatformShell } from "../components/shell/PlatformShell";

// Loading component shown while checking authentication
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

export const Route = createFileRoute("/_platform")({
  beforeLoad: async () => {
    if (import.meta.env.DEV) console.log("[auth] _platform beforeLoad starting...");

    try {
      const session = await getBrowserTenantSession();
      if (import.meta.env.DEV)
        console.log("[auth] _platform session result:", {
          hasSession: !!session,
          isSuperAdmin: session?.profile?.isSuperAdmin,
        });

      if (!session) {
        if (import.meta.env.DEV)
          console.log("[auth] _platform No session, redirecting to login");
        throw redirect({ to: "/login" });
      }

      if (!session.profile.isSuperAdmin) {
        if (import.meta.env.DEV)
          console.log("[auth] _platform User is not super admin, redirecting to login");
        throw redirect({ to: "/login" });
      }

      if (import.meta.env.DEV) console.log("[auth] _platform Access granted");
      return { session };
    } catch (error) {
      // If it's already a redirect, re-throw it
      if (error && typeof error === "object" && ("_type" in error || "to" in error)) {
        throw error;
      }

      console.error("[auth] _platform Error during auth check:", error);
      throw redirect({ to: "/login" });
    }
  },
  pendingComponent: PlatformAuthLoading,
  component: PlatformLayout,
});

function PlatformLayout() {
  return <PlatformShell />;
}
