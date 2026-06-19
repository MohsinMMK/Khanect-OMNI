import { createFileRoute } from "@tanstack/react-router";
import { prefetchAdminStatistics } from "../lib/admin-route-prefetch";

export const Route = createFileRoute("/_authenticated/_admin/statistics")({
  ssr: "data-only",
  loader: async ({ context }) => {
    await prefetchAdminStatistics(context.queryClient);
  },
});
