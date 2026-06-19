import { createFileRoute } from "@tanstack/react-router";
import { prefetchAdminSchedule } from "../lib/admin-route-prefetch";

export const Route = createFileRoute("/_authenticated/_admin/schedule")({
  ssr: "data-only",
  loader: async ({ context }) => {
    await prefetchAdminSchedule(context.queryClient);
  },
});
