import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AuthErrorComponent } from "../components/shell/error-components";
import type { TenantSession } from "@khanect/data-layer";

// Route context interface for type safety
interface AuthenticatedRouteContext {
  session: TenantSession;
}

// Loading component shown while checking authentication
function AuthLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        <p className="text-sm text-muted-foreground">Checking authentication...</p>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async (): Promise<AuthenticatedRouteContext> => {
    if (import.meta.env.DEV) console.log("[auth] _authenticated beforeLoad starting...");

    let session: TenantSession | null = null;

    try {
      const { getBrowserTenantSession } = await import("../lib/auth/browser-session");
      session = await getBrowserTenantSession();
      if (import.meta.env.DEV)
        console.log("[auth] _authenticated session result:", {
          hasSession: !!session,
          userId: session?.userId,
          tenantId: session?.tenantId,
        });
    } catch (error) {
      console.error("[auth] _authenticated Session fetch failed:", error);
      throw redirect({ to: "/login" });
    }

    // Strict null check - must have valid session with all required fields
    if (!session || !session.userId || !session.tenantId) {
      if (import.meta.env.DEV)
        console.log("[auth] _authenticated No valid session, redirecting to login");
      throw redirect({ to: "/login" });
    }

    // Check for revoked/suspended/inactive accounts
    const blockedStatuses = ["revoked", "suspended", "inactive"];
    if (session.profile?.status && blockedStatuses.includes(session.profile.status)) {
      if (import.meta.env.DEV)
        console.log("[auth] _authenticated Account inactive, redirecting:", session.profile.status);
      throw redirect({ to: "/account-inactive", search: { reason: session.profile.status } });
    }

    if (import.meta.env.DEV) console.log("[auth] _authenticated Session valid, allowing access");
    return { session };
  },
  pendingComponent: AuthLoading,
  errorComponent: AuthErrorComponent,
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  // Just render Outlet — chrome is handled by role layouts
  return <Outlet />;
}

// Re-export TenantSession type for use in other routes
export type { TenantSession };
