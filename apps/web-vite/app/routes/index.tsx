import { createFileRoute, redirect } from "@tanstack/react-router";
import { getBrowserTenantSession } from "../lib/auth/browser-session";

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    try {
      const session = await getBrowserTenantSession();
      if (!session) {
        throw redirect({ to: "/login" as any, search: {} as any } as any);
      }
      // Authenticated — route to role-appropriate home
      if (session.profile.isSuperAdmin) {
        throw redirect({ to: "/platform" as any, search: {} as any } as any);
      }
      // All operational roles go to /dashboard (admin layout handles role check)
      throw redirect({ to: "/dashboard" as any, search: {} as any } as any);
    } catch (error) {
      // If the error is already a redirect, re-throw it
      if (error instanceof Response || (error && typeof error === "object" && "to" in error)) {
        throw error;
      }
      // Not authenticated — go to login
      throw redirect({ to: "/login" as any, search: {} as any } as any);
    }
  },
  component: () => null, // Never renders — always redirects
});
