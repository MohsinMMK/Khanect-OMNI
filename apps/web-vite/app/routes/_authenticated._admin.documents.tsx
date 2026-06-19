import { createFileRoute } from "@tanstack/react-router";
import { prefetchAdminDocuments } from "../lib/admin-route-prefetch";

export const Route = createFileRoute("/_authenticated/_admin/documents")({
  ssr: "data-only",
  loader: async ({ context }) => {
    await prefetchAdminDocuments(context.queryClient);
  },
});
