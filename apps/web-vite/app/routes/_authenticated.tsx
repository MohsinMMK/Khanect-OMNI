import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getBrowserTenantSession } from "../lib/auth/browser-session";
import { AuthenticatedSkeleton } from "../components/shell/skeletons";
import { AuthErrorComponent } from "../components/shell/error-components";
import type { TenantSession } from "@khanect/data-layer";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => {
    try {
      const session = await getBrowserTenantSession();
      if (!session) {
        throw redirect({ to: "/login" as any, search: {} as any } as any);
      }
      return { session };
    } catch (error) {
      // If it's already a redirect, re-throw it
      if (error && typeof error === "object" && "_type" in error && error._type === "redirect") {
        throw error;
      }
      
      // Log the error for debugging
      console.error("[_authenticated] beforeLoad error:", error);
      
      // Re-throw other errors to show the error component
      throw error;
    }
  },
  pendingComponent: AuthenticatedSkeleton,
  pendingMs: 200,
  errorComponent: AuthErrorComponent,
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  // Just render Outlet — chrome is handled by role layouts
  return <Outlet />;
}

// Re-export TenantSession type for use in other routes
export type { TenantSession };
