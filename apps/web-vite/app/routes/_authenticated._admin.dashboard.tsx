import { createFileRoute } from "@tanstack/react-router";
import { prefetchAdminDashboardStats } from "../lib/admin-route-prefetch";

export const Route = createFileRoute("/_authenticated/_admin/dashboard")({
  ssr: "data-only",
  loader: async ({ context }) => {
    await prefetchAdminDashboardStats(context.queryClient);
  },
});
