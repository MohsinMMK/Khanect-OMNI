import { createFileRoute } from "@tanstack/react-router";
import { prefetchAdminBilling } from "../lib/admin-route-prefetch";

export const Route = createFileRoute("/_authenticated/_admin/billing")({
  ssr: "data-only",
  loader: async ({ context }) => {
    await prefetchAdminBilling(context.queryClient);
  },
});
