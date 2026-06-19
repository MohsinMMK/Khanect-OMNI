import { createFileRoute } from "@tanstack/react-router";
import { prefetchAdminAiInsights } from "../lib/admin-route-prefetch";

export const Route = createFileRoute("/_authenticated/_admin/ai-insights")({
  ssr: "data-only",
  loader: async ({ context }) => {
    await prefetchAdminAiInsights(context.queryClient);
  },
});