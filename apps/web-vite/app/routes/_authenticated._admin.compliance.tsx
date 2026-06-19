import { createFileRoute } from "@tanstack/react-router";
import { prefetchAdminCompliance } from "../lib/admin-route-prefetch";

export const Route = createFileRoute("/_authenticated/_admin/compliance")({
  ssr: "data-only",
  loader: async ({ context }) => {
    await prefetchAdminCompliance(context.queryClient);
  },
});
