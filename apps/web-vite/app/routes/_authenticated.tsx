import { createFileRoute, isRedirect, Outlet, redirect } from "@tanstack/react-router";
import { AuthErrorComponent, NotFoundComponent } from "../components/shell/error-components";
import type { TenantSession } from "@khanect/data-layer";

interface AuthenticatedRouteContext {
  session: TenantSession;
}

const BLOCKED_ACCOUNT_STATUSES = ["revoked", "suspended", "inactive"] as const;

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

function authDevLog(message: string, data?: unknown) {
  if (import.meta.env.DEV) console.log(`[auth] _authenticated ${message}`, data ?? "");
}

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async (): Promise<AuthenticatedRouteContext> => {
    authDevLog("beforeLoad starting...");

    let session: TenantSession | null;

    try {
      const { getBrowserTenantSession } = await import("../lib/auth/browser-session");
      session = await getBrowserTenantSession();
      authDevLog("session result:", {
        hasSession: !!session,
        userId: session?.userId,
        tenantId: session?.tenantId,
      });
    } catch (error) {
      if (isRedirect(error)) throw error;
      console.error("[auth] _authenticated Session fetch failed:", error);
      throw redirect({ to: "/login" });
    }

    if (!session?.userId || !session.tenantId) {
      authDevLog("No valid session, redirecting to login");
      throw redirect({ to: "/login" });
    }

    const profileStatus = session.profile?.status;
    if (profileStatus && (BLOCKED_ACCOUNT_STATUSES as readonly string[]).includes(profileStatus)) {
      authDevLog("Account inactive, redirecting:", profileStatus);
      throw redirect({ to: "/account-inactive", search: { reason: profileStatus } });
    }

    authDevLog("Session valid, allowing access");
    return { session };
  },
  pendingComponent: AuthLoading,
  errorComponent: AuthErrorComponent,
  notFoundComponent: NotFoundComponent,
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  // Just render Outlet — chrome is handled by role layouts
  return <Outlet />;
}

// Re-export TenantSession type for use in other routes
export type { TenantSession };
