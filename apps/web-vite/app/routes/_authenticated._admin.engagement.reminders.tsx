import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/_admin/engagement/reminders")({
  // Note: Data fetching moved to lazy route (client-only) to avoid SSR auth issues
  loader: async () => {
    return null;
  },
});
