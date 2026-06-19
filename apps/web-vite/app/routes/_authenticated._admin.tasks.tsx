import { createFileRoute } from "@tanstack/react-router";
import { prefetchAdminTasks } from "../lib/admin-route-prefetch";

export const Route = createFileRoute("/_authenticated/_admin/tasks")({
  ssr: "data-only",
  loader: async ({ context }) => {
    await prefetchAdminTasks(context.queryClient);
  },
});
