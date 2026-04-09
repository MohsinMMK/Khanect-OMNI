import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/_admin/statistics")({
  // Note: Data fetching moved to lazy route (client-only) to avoid SSR auth issues
  loader: async () => {
    return null;
  },
});
